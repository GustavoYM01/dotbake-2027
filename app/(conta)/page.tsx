import Link from "next/link";
import { Suspense } from "react";
import { logout } from "@/features/auth/actions";
import { requireUser } from "@/features/profile/session";
import { Avatar } from "@/features/profile/components/avatar";
import { AuthDescription, AuthHeading, SubmitButton } from "@/features/auth/components/auth-ui";

async function Welcome() {
  const { name, image } = await requireUser("/");

  return (
    <>
      <div className="mb-4 flex justify-center"><Avatar name={name} image={image ?? null} /></div>
      <AuthHeading>Olá, {name}!</AuthHeading>
      <AuthDescription>Você entrou na sua conta.</AuthDescription>
      <Link href="/minhas-receitas" className="mt-6 block rounded-control bg-brand px-5 py-3 font-black text-white hover:bg-brand-dark">Minhas receitas</Link>
      <Link href="/perfil" className="mt-5 inline-block font-extrabold text-accent underline underline-offset-3">Editar perfil</Link>
      <form className="mt-4 grid" action={logout}>
        <SubmitButton>Sair</SubmitButton>
      </form>
    </>
  );
}

export default function Home() {
  return (
    <Suspense fallback={<AuthDescription>Carregando…</AuthDescription>}>
      <Welcome />
    </Suspense>
  );
}
