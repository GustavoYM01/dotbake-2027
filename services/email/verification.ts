import "server-only";
import { isHttpErrorStatus } from "@/types/http-status";

function setting(value?: string) {
  return value?.trim().replace(/^(['"])(.*)\1$/, "$2").trim();
}

const reasons = new Set([
  "missing_api_key", "invalid_api_key", "restricted_api_key", "suspended_api_key",
  "invalid_permission", "validation_error", "rate_limit_exceeded", "email_above_quota",
  "daily_quota_exceeded", "monthly_quota_exceeded", "application_error", "internal_server_error",
]);

class DeliveryError extends Error {
  constructor(readonly reason: string, readonly status: number) {
    super(reason);
  }
}

export function deliveryFailure(cause: unknown) {
  const reason = cause instanceof DeliveryError ? cause.reason
    : cause instanceof Error && cause.name === "TimeoutError" ? "timeout" : "network";
  const status = cause instanceof DeliveryError ? cause.status : reason === "timeout" ? 504 : 502;
  const code = "OTP_SEND_FAILED_" + reason.toUpperCase();
  console.error(code, { status });
  return { code, status: isHttpErrorStatus(status) ? status : 502 as const, cause };
}

export async function sendVerificationCode(email: string, otp: string) {
  const RESEND_API_KEY = setting(process.env.RESEND_API_KEY);
  const EMAIL_FROM = setting(process.env.EMAIL_FROM);
  if (!RESEND_API_KEY) throw new DeliveryError("missing_api_key", 500);
  if (!EMAIL_FROM) throw new DeliveryError("missing_sender", 500);
  if (!/^re_\S+$/.test(RESEND_API_KEY)) throw new DeliveryError("key_format", 500);
  const subject = "Confirme seu e-mail no .bake";
  const notice = "O código expira em 5 minutos. Não compartilhe com ninguém. Se não solicitou este código, ignore este e-mail.";
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${RESEND_API_KEY}`, "Content-Type": "application/json" },
    signal: AbortSignal.timeout(10000),
    body: JSON.stringify({
      from: EMAIL_FROM, to: [email], subject,
      text: `Seu código de verificação: ${otp}. ${notice}`,
      html: `<div lang="pt-BR" style="padding:28px 12px;background:#ffd7b6;font:16px Arial,sans-serif;color:#542f28;text-align:center">
        <div style="max-width:440px;margin:auto;background:#fff9f3;border-radius:24px;padding:32px 16px">
          <strong style="font-size:36px;color:#b84141">.bake</strong>
          <h1 style="font-size:22px">Confirme seu e-mail</h1>
          <p>Digite este código no DotBake:</p>
          <p style="font-size:32px;letter-spacing:6px;color:#b84141;font-weight:bold">${otp}</p>
          <p style="font-size:14px;line-height:1.6">${notice}</p>
        </div></div>`,
    }),
  });
  if (!response.ok) {
    const body = await response.json().catch(() => null);
    // Não registrar a resposta bruta: pode conter dados do destinatário.
    const reason = reasons.has(body?.name) ? body.name : "http_error";
    throw new DeliveryError(reason, response.status);
  }
}
