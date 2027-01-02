import { Compass, Cookie } from "lucide-react";
import Link from "next/link";
import { primary } from "@/features/recipes/ui";

export const metadata = { title: "Página não encontrada | DotBake" };

export default function NotFound() {
  return (
    <main className="grid min-h-dvh place-items-center bg-peach bg-[url(/bakery.svg)] bg-cover bg-center px-4 py-8">
      <section className="flex w-full max-w-md flex-col items-center rounded-[32px] bg-cream px-6 py-9 text-center shadow-card sm:p-12">
        <Link href="/" aria-label="DotBake — Início" className="h-10 w-40 bg-[url(/bake.svg)] bg-contain bg-center bg-no-repeat" />
        <div aria-hidden="true" className="my-6 flex items-center gap-1 text-8xl leading-none font-black text-brand sm:text-9xl">
          4<Cookie className="size-[0.74em] rotate-12 fill-peach" strokeWidth={1.5} />4
        </div>
        <h1 className="text-2xl font-black text-balance sm:text-3xl">
          Página não encontrada
        </h1>
        <p className="mt-3 mb-7 max-w-xs text-pretty text-muted">
          Essa página saiu do forno, mas sumiu da bandeja. Que tal explorar outras receitas?
        </p>
        <Link href="/" className={primary}>
          <Compass aria-hidden="true" size={20} />
          Explorar receitas
        </Link>
      </section>
    </main>
  );
}
