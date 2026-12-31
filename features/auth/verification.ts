import "server-only";
import { deliveryFailure } from "@/services/email/verification";
import { randomUUID } from "node:crypto";
import { cookies, headers } from "next/headers";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { audit } from "@/lib/observability";

import { pendingCookie, readDraft } from "./pending-signup";
const lifetime = 1800;

export async function pendingUser() {
  const ticket = (await cookies()).get(pendingCookie)?.value;
  if (!ticket) return null;
  if (ticket.startsWith("signup:")) {
    const draft = await readDraft(ticket);
    return draft ? { draft, cookie: ticket, email: draft.email } : null;
  }
  const pending = await prisma.verification.findFirst({
    where: { id: `ticket:${ticket}`, expiresAt: { gt: new Date() } },
  });
  if (!pending) return null;
  return prisma.user.findFirst({
    where: { id: pending.value, emailVerified: false },
    select: { id: true, email: true },
  });
}

export async function beginVerification(email: string) {
  const user = await prisma.user.findUnique({ where: { email }, select: { id: true, emailVerified: true } });
  if (!user || user.emailVerified) return "Faça login novamente.";
  const ticket = randomUUID();
  await prisma.verification.create({ data: {
    id: `ticket:${ticket}`, identifier: `pending:${user.id}`, value: user.id,
    expiresAt: new Date(Date.now() + lifetime * 1000),
  } });
  (await cookies()).set(pendingCookie, ticket, {
    httpOnly: true, sameSite: "lax", path: "/", maxAge: lifetime,
    secure: process.env.BETTER_AUTH_URL?.startsWith("https://"),
  });
  await issueCode({ id: user.id, email });
  return { pending: true };
}

export async function issueCode(user: { id: string; email: string }) {
  const log = audit(await headers(), "/verificar-email", user.id);
  const id = `cooldown:${user.id}`;
  const now = new Date();
  // A chave única impede dois envios simultâneos em instâncias diferentes.
  await prisma.verification.deleteMany({ where: { id, expiresAt: { lte: now } } });
  const lock = await prisma.verification.createMany({
    data: [{ id, identifier: `pending:${user.id}`, value: "cooldown", expiresAt: new Date(now.getTime() + 60000) }],
    skipDuplicates: true,
  });
  if (!lock.count) return { error: "Aguarde um minuto entre os envios." };
  try {
    await auth.api.sendVerificationOTP({ body: { email: user.email, type: "email-verification" } });
    await log.access("OTP_SENT");
    return { success: true };
  } catch (cause) {
    await prisma.verification.deleteMany({ where: { identifier: `email-verification-otp-${user.email}` } });
    return log.fail({ ...deliveryFailure(cause), message: "Falha no envio. Tente reenviar em um minuto." });
  }
}
