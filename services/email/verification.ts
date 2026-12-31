import "server-only";

export async function sendVerificationCode(email: string, otp: string) {
  const { RESEND_API_KEY, EMAIL_FROM } = process.env;
  if (!RESEND_API_KEY || !EMAIL_FROM) throw new Error("Configuração de e-mail ausente");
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
  if (!response.ok) throw new Error("Falha no envio de e-mail");
}
