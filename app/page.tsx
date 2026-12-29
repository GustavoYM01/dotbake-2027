import { redirect } from "next/navigation";
import { Suspense } from "react";
import { currentName, logout } from "@/features/auth/actions";
import { AuthDescription, AuthHeading, SubmitButton } from "@/features/auth/components/auth-ui";

async function Welcome() {
  const name = await currentName();
  if (!name) redirect("/login");

  return (
    <>
      <AuthHeading>Olá, {name}!</AuthHeading>
      <AuthDescription>Você entrou na sua conta.</AuthDescription>
      <form className="mt-7 grid" action={logout}>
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
