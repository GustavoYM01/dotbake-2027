import { Suspense } from "react";
import { currentName, logout } from "./actions";
import AuthForm from "./auth-form";

async function Session({ register }: { register: boolean }) {
  const name = await currentName();
  if (!name) return <AuthForm register={register} />;
  return <>
    <h1>Olá, {name}!</h1><p>Você entrou na sua conta.</p>
    <form action={logout}><button className="primary">Sair</button></form>
  </>;
}

export default function Access({ register }: { register: boolean }) {
  return <Suspense fallback={<p>Carregando…</p>}><Session register={register} /></Suspense>;
}