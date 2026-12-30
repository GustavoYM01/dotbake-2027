import type { ReactNode } from "react";

export function AuthHeading({ children }: { children: ReactNode }) {
  return (
    <h1 className="text-[clamp(1.625rem,8vw,2.125rem)] leading-[1.2] font-black tracking-[-1.1px] wrap-anywhere">
      {children}
    </h1>
  );
}

export function AuthDescription({ children }: { children: ReactNode }) {
  return <p className="mt-[7px] text-[15px] text-muted">{children}</p>;
}

export function SubmitButton({ children, disabled }: { children: ReactNode; disabled?: boolean }) {
  return (
    <button
      type="submit"
      disabled={disabled}
      className="mt-1.5 flex h-[53px] cursor-pointer items-center justify-center gap-2.5 rounded-control bg-brand text-[17px] font-[850] text-white hover:bg-brand-dark disabled:cursor-wait disabled:opacity-65"
    >
      {children}
    </button>
  );
}
