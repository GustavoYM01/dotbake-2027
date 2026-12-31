"use server";

import { cookies, headers } from "next/headers";
import { APIError } from "better-auth/api";
import { auth } from "@/lib/auth";
import { audit } from "@/lib/observability";
import { prisma } from "@/lib/prisma";
import { verificationCode } from "./validation";
import { issueCode, pendingCookie, pendingUser } from "./verification";

const expired = { error: "Solicitação expirada. Volte ao login para continuar." };

export async function resendCode() {
  const user = await pendingUser();
  return user ? issueCode(user) : expired;
}

export async function confirmCode(input: string) {
  const user = await pendingUser();
  if (!user) return expired;
  const parsed = verificationCode.safeParse(input);
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const requestHeaders = await headers();
  const log = audit(requestHeaders, "/verificar-email", user.id);
  try {
    const result = await auth.api.verifyEmailOTP({
      headers: requestHeaders, body: { email: user.email, otp: parsed.data },
    });
    if (!result.token) return expired;
  } catch (cause) {
    const code = cause instanceof APIError ? cause.body?.code : undefined;
    const message = code === "TOO_MANY_ATTEMPTS" ? "Limite de tentativas atingido. Peça outro código."
      : code === "OTP_EXPIRED" ? "Código expirado. Peça outro código."
      : code === "INVALID_OTP" ? "Código inválido. Confira ou peça outro código."
      : "Não foi possível verificar o código. Tente novamente.";
    return log.fail({ code: code ?? "OTP_ERROR", status: code ? 400 : 500, cause, message });
  }
  (await cookies()).delete(pendingCookie);
  await prisma.verification.deleteMany({ where: { identifier: `pending:${user.id}` } });
  await log.access("EMAIL_VERIFIED");
  return { success: true };
}
