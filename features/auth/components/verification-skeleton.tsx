import { MailCheck } from "lucide-react";
import { AuthHeading } from "@/features/auth/components/auth-ui";

export function VerificationSkeleton({ confirmed = false }: { confirmed?: boolean }) {
  return (
    <div role="status">
      <span className="sr-only">{confirmed ? "E-mail confirmado. Abrindo receitas…" : "Carregando verificação de e-mail…"}</span>
      <div aria-hidden="true">
        <MailCheck className="mx-auto mb-3 text-accent" size={38} />
        <AuthHeading>{confirmed ? "E-mail confirmado!" : "Verifique seu e-mail"}</AuthHeading>
        <div className="mt-3 grid justify-items-center gap-4 motion-safe:animate-pulse">
          <div className="h-4 w-4/5 rounded-full bg-peach" />
          <div className="h-4 w-1/2 rounded-full bg-peach/70" />
          <div className="h-12 w-full rounded-control bg-peach/50" />
          <div className="mt-2 h-16 w-full rounded-control border border-field bg-white" />
          <div className="h-5 w-1/2 rounded-full bg-peach" />
          <div className="mt-1.5 h-[53px] w-full rounded-control bg-brand/25" />
          <div className="h-6 w-3/5 rounded-full bg-peach" />
          <div className="h-5 w-1/3 rounded-full bg-peach/70" />
        </div>
      </div>
    </div>
  );
}
