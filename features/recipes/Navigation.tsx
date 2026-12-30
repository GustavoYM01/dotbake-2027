"use client";

import { Suspense } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { BookOpen, Compass, CircleUserRound, Heart, LogOut, Plus } from "lucide-react";
import { logout } from "@/features/auth/actions";

const sections = [
  { href: "/receitas", label: "Explorar", icon: Compass },
  { href: "/receitas/favoritas", label: "Favoritas", icon: Heart },
  { href: "/minhas-receitas", label: "Minhas receitas", icon: BookOpen },
  { href: "/receitas/nova", label: "Nova receita", icon: Plus },
];

const linkStyle = "flex items-center gap-1.5 rounded-full px-2.5 py-2 transition-colors hover:bg-peach aria-[current=page]:bg-brand aria-[current=page]:text-white lg:px-3";

function Menu({ active }: { active?: string }) {
  return (
    <header className="sticky top-0 z-30 border-b border-field bg-cream">
      <nav className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-8">
        <Link href="/receitas" aria-label=".bake • Início" className="h-9 w-32 bg-[url(/bake.svg)] bg-contain bg-center bg-no-repeat" />
        <div className="order-last flex w-full flex-wrap justify-center gap-1 text-sm font-black text-accent lg:order-none lg:w-auto lg:text-base">
          {sections.map(({ href, label, icon: Icon }) => (
            <Link key={href} href={href} aria-current={active === href ? "page" : undefined}
              className={linkStyle}>
              <Icon size={18} aria-hidden/>{label}
            </Link>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <Link href="/perfil" aria-label="Meu perfil" aria-current={active === "/perfil" ? "page" : undefined} className={linkStyle + " text-sm font-extrabold"}><CircleUserRound /><span className="hidden sm:inline">Perfil</span></Link>
          <form action={logout}><button aria-label="Sair" className="flex cursor-pointer items-center gap-2 text-sm"><LogOut size={19}/>Sair</button></form>
        </div>
      </nav>
    </header>
  );
}

function ActiveMenu() {
  const path = usePathname();
  const exact = sections.find(item => item.href === path);
  const active = exact?.href ?? (path.startsWith("/receitas/") ? "/receitas"
    : path.startsWith("/minhas-receitas/") ? "/minhas-receitas" : path);
  return <Menu active={active}/>;
}

export function Navigation() {
  return <Suspense fallback={<Menu/>}><ActiveMenu/></Suspense>;
}
