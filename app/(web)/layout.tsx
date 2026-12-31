import Link from "next/link";
import { primary } from "@/features/recipes/ui";

export const metadata = { robots: { index: true, follow: true } };

export default function WebLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-dvh bg-[#fff6ec]">
    <header className="sticky top-0 z-30 border-b border-field bg-cream">
      <nav className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-8">
        <Link href="/" aria-label="DotBake — Início" className="h-9 w-24 bg-[url(/bake.svg)] bg-contain bg-center bg-no-repeat sm:w-32" />
        <div className="flex items-center gap-3 text-sm font-black sm:gap-6 sm:text-base">
          <Link className="text-accent hover:underline" href="/login">Entrar</Link>
          <Link className={primary + " max-sm:px-3"} href="/cadastro">Criar conta</Link>
        </div>
      </nav>
    </header>
    <main className="mx-auto max-w-6xl px-4 py-7 sm:px-8 sm:py-11">{children}</main>
  </div>;
}
