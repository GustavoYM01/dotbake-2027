"use client";

import Link from "next/link";
import { useState, useEffect, useRef } from "react";
import { MailCheck } from "lucide-react";
import { AuthHeading, AuthDescription, SubmitButton } from "./auth-ui";
import { useAuthFeedback } from "../useHooks/use-auth-feedback";
import { confirmCode, resendCode } from "../verification-actions";
import { verificationCode } from "../validation";
import { VerificationSkeleton } from "./verification-skeleton";

function clock(seconds: number) {
  return [Math.floor(seconds / 60), seconds % 60].map(n => String(n).padStart(2, "0")).join(":");
}

interface Props { email: string; expires: number; retry: number }

export function VerificationForm({ email, expires, retry }: Props) {
  const [now, setNow] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const [code, setCode] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const { clearFeedback, showError, showSuccess } = useAuthFeedback();
  useEffect(() => {
    const tick = () => setNow(Date.now());
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, []);
  const remaining = (date: number) => now === null ? 0 : Math.max(0, Math.ceil((date - now) / 1000));
  const wait = remaining(retry);
  const left = remaining(expires);

  async function run(resend: boolean) {
    if (busy) return;
    clearFeedback();
    const parsed = verificationCode.safeParse(code);
    if (!resend && !parsed.success) return showError(parsed.error.issues[0].message);
    setBusy(true);
    try {
      const result = resend ? await resendCode() : await confirmCode(code);
      if ("error" in result) {
        showError(result.error);
        input.current?.select();
        return;
      }
      if (resend) window.location.reload();
      else {
        setConfirmed(true);
        showSuccess("E-mail confirmado!");
        window.location.replace("/receitas");
      }
    } catch {
      setConfirmed(false);
      showError("Falha na conexão. Tente novamente.");
    } finally {
      setBusy(false);
    }
  }

  if (confirmed) return <VerificationSkeleton confirmed />;

  return <>
    <MailCheck aria-hidden className="mx-auto mb-3 text-accent" size={38} />
    <AuthHeading>Verifique seu e-mail</AuthHeading>
    <AuthDescription>{expires ? "Digite o código enviado para" : "Não foi possível enviar o código para"} <strong className="wrap-anywhere">{email}</strong>.</AuthDescription>
    {expires > 0 && (
      <p className="mt-3 rounded-control bg-peach/40 px-3 py-2 text-sm text-muted">
        Não encontrou o e-mail? Confira também as pastas de <strong>spam</strong>, <strong>lixo eletrônico</strong> e <strong>lixeira</strong>.
      </p>
    )}
    <form className="mt-6 grid gap-4" onSubmit={event => { event.preventDefault(); void run(false); }}>
      <input ref={input} aria-label="Código de seis dígitos" inputMode="numeric" autoComplete="one-time-code"
        className="w-full min-w-0 rounded-control border border-field bg-white py-4 pl-[0.4em] text-center text-2xl font-black tracking-[0.4em] tabular-nums focus:outline-accent"
        placeholder="000000" value={code} readOnly={busy}
        onChange={event => { clearFeedback(); setCode(event.target.value.replace(/[^0-9]/g, "").slice(0, 6)); }} />
      <p className="text-sm text-muted tabular-nums">{now === null ? "…" : left ? "Código expira em " + clock(left) : "Solicite um novo código."}</p>
      <SubmitButton disabled={busy || !left}>{busy ? "Aguarde…" : "Verificar conta"}</SubmitButton>
      <button type="button" className="cursor-pointer font-extrabold text-accent disabled:cursor-default disabled:text-muted"
        disabled={busy || now === null || wait > 0} onClick={() => run(true)}>
        Reenviar código{wait > 0 && " em " + clock(wait)}
      </button>
      <Link href="/login" className="text-sm font-bold text-muted underline">Voltar ao login</Link>
    </form>
  </>;
}
