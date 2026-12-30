import { redirect } from "next/navigation";
import { AuthDescription } from "./auth-ui";
import { Suspense } from "react";
import { currentName } from "@/features/auth/actions";
import AuthForm from "./auth-form";

async function Session({ register }: { register: boolean }) {
  if (await currentName()) redirect("/receitas");
  return <AuthForm register={register} />;
}

export default function Access({ register }: { register: boolean }) {
  return <Suspense fallback={<AuthDescription>Carregando…</AuthDescription>}><Session register={register} /></Suspense>;
}
