import { AuthHeading, AuthDescription, SubmitButton } from "./auth-ui";
import { Suspense } from "react";
import { currentName, logout } from "./actions";
import AuthForm from "./auth-form";

async function Session({ register }: { register: boolean }) {
  const name = await currentName();
  if (!name) return <AuthForm register={register} />;
  return <>
    <AuthHeading>Olá, {name}!</AuthHeading><AuthDescription>Você entrou na sua conta.</AuthDescription>
    <form className="mt-7 grid" action={logout}><SubmitButton>Sair</SubmitButton></form>
  </>;
}

export default function Access({ register }: { register: boolean }) {
  return <Suspense fallback={<AuthDescription>Carregando…</AuthDescription>}><Session register={register} /></Suspense>;
}