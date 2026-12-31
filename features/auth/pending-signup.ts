import "server-only";
import { createHmac, randomInt, randomUUID, timingSafeEqual } from "node:crypto";
import { symmetricDecrypt, symmetricEncrypt } from "better-auth/crypto";
import { cookies, headers } from "next/headers";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { audit } from "@/lib/observability";
import { sendVerificationCode } from "@/services/email/verification";

export const pendingCookie = "dotbake-verification";
const duration = 1800;
const draftSchema = z.object({
  email: z.email(), name: z.string(), hash: z.string(), ticket: z.uuid(), until: z.number(),
});
type Draft = z.infer<typeof draftSchema>;

function secret() {
  const key = process.env.BETTER_AUTH_SECRET;
  if (!key) throw new Error("BETTER_AUTH_SECRET ausente");
  return key;
}

function digest(value: string) {
  return createHmac("sha256", secret()).update("signup:" + value).digest("hex");
}

const recordId = (email: string) => "signup:" + digest(email);

export async function readDraft(cookie: string) {
  try {
    const data = await symmetricDecrypt({ key: secret(), data: cookie.slice("signup:".length) });
    const draft = draftSchema.parse(JSON.parse(data));
    return draft.until > Date.now() ? draft : null;
  } catch {
    return null;
  }
}

export async function startSignup(email: string, name: string, hash: string) {
  if (await prisma.user.findUnique({ where: { email }, select: { id: true } })) {
    return "Já existe uma conta com esse e-mail. Faça login.";
  }
  const draft = { email, name, hash, ticket: randomUUID(), until: Date.now() + duration * 1000 };
  const data = await symmetricEncrypt({ key: secret(), data: JSON.stringify(draft) });
  const result = await sendSignupCode(draft);
  if ("error" in result) return result.error;
  (await cookies()).set(pendingCookie, "signup:" + data, {
    httpOnly: true, sameSite: "lax", path: "/", maxAge: duration,
    secure: process.env.BETTER_AUTH_URL?.startsWith("https://"),
  });
  return { pending: true };
}

export async function signupTiming(draft: Draft) {
  const row = await prisma.verification.findUnique({ where: { id: recordId(draft.email) } });
  if (!row || row.identifier !== draft.ticket) return null;
  return { expires: row.expiresAt.getTime(), retry: row.createdAt.getTime() + 60000 };
}

export async function sendSignupCode(draft: Draft) {
  const log = audit(await headers(), "/verificar-email");
  const id = recordId(draft.email);
  const otp = randomInt(1000000).toString().padStart(6, "0");
  const value = digest(draft.ticket + ":" + otp) + ":0";
  const now = Date.now();
  // Uma linha por e-mail: o reenvio substitui o desafio anterior atomicamente.
  const created = await prisma.$transaction(async tx => {
    await tx.verification.deleteMany({ where: { id, createdAt: { lte: new Date(now - 60000) } } });
    return tx.verification.createMany({
      data: [{ id, identifier: draft.ticket, value, expiresAt: new Date(now + 300000) }],
      skipDuplicates: true,
    });
  });
  if (!created.count) return { error: "Aguarde um minuto entre os envios." };
  try {
    await sendVerificationCode(draft.email, otp);
    await log.access("OTP_SENT");
    return { success: true };
  } catch (cause) {
    await prisma.verification.updateMany({ where: { id, value }, data: { expiresAt: new Date() } });
    return log.fail({ code: "OTP_SEND_FAILED", status: 502, cause, message: "Falha ao enviar o código. Tente novamente em um minuto." });
  }
}

export async function completeSignup(draft: Draft, otp: string) {
  const id = recordId(draft.email);
  return prisma.$transaction(async tx => {
    const [row] = await tx.$queryRaw<{ value: string; expiresAt: Date }[]>
      `SELECT value, "expiresAt" FROM "Verification" WHERE id = ${id} AND identifier = ${draft.ticket} FOR UPDATE`;
    if (!row || row.expiresAt.getTime() <= Date.now() || draft.until <= Date.now()) return "OTP_EXPIRED";
    const [expected, count] = row.value.split(":");
    const attempts = Number(count);
    if (attempts >= 5) return "TOO_MANY_ATTEMPTS";
    const actual = digest(draft.ticket + ":" + otp);
    if (!timingSafeEqual(Buffer.from(expected), Buffer.from(actual))) {
      await tx.verification.update({ where: { id }, data: { value: expected + ":" + (attempts + 1) } });
      return attempts === 4 ? "TOO_MANY_ATTEMPTS" : "INVALID_OTP";
    }
    await tx.verification.delete({ where: { id } });
    const userId = randomUUID();
    return tx.user.create({ data: {
      id: userId, email: draft.email, name: draft.name, emailVerified: true,
      accounts: { create: { accountId: userId, providerId: "credential", password: draft.hash } },
    }, select: { id: true } });
  });
}
