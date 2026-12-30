import Link from "next/link";
import { BookOpen, Compass, CircleUserRound, Heart, LogOut, Plus } from "lucide-react";
import { logout } from "@/features/auth/actions";

export const metadata = { title: "Meu livro de receitas | .bake" };

export default function RecipesLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-dvh bg-[#fff6ec]">
    <header className="sticky top-0 z-30 border-b border-field bg-cream">
      <nav className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-4 sm:px-8">
        <Link href="/receitas" aria-label=".bake • Início" className="h-9 w-32 bg-[url(/bake.svg)] bg-contain bg-center bg-no-repeat" />
        <div className="order-last flex w-full flex-wrap justify-center gap-3 text-sm font-black text-accent lg:order-none lg:w-auto lg:text-base">
          <Link className="flex items-center gap-2 hover:underline" href="/receitas"><Compass size={18}/>Explorar</Link>
          <Link className="flex items-center gap-2 hover:underline" href="/receitas/favoritas"><Heart size={18}/>Favoritas</Link>
          <Link className="flex items-center gap-2 hover:underline" href="/minhas-receitas"><BookOpen size={18}/>Minhas receitas</Link>
          <Link className="flex items-center gap-1 hover:underline" href="/receitas/nova"><Plus size={18}/>Nova receita</Link>
        </div>
        <div className="flex items-center gap-4">
          <Link href="/perfil" aria-label="Meu perfil" className="flex items-center gap-1.5 text-sm font-extrabold"><CircleUserRound /><span className="hidden sm:inline">Perfil</span></Link>
          <form action={logout}><button aria-label="Sair" className="flex cursor-pointer items-center gap-2 text-sm"><LogOut size={19}/>Sair</button></form>
        </div>
      </nav>
    </header>
    <main className="mx-auto max-w-6xl px-4 py-7 sm:px-8 sm:py-11">{children}</main>
  </div>;
}
