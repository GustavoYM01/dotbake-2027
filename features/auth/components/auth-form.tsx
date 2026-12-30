"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { authenticate } from "@/features/auth/actions";
import { AuthField } from "./auth-field";
import { AuthHeading, AuthDescription, SubmitButton } from "./auth-ui";
import { useAuthForm, type FieldName } from "../useHooks/use-auth-form";

export default function AuthForm({ register }: { register: boolean }) {
  const { busy, errors, submit, changeField, clearFeedback } = useAuthForm(register, authenticate);

  function fieldProps(name: FieldName) {
    return { name, error: errors[name], readOnly: busy, onChange: changeField };
  }

  return (
    <>
      <AuthHeading>{register ? "Crie sua conta" : "Boas-vindas!"}</AuthHeading>
      <AuthDescription>
        {register ? "Cadastre-se para salvar suas receitas favoritas." : "Entre para acessar suas receitas favoritas."}
      </AuthDescription>
      <form className="mt-5 grid grid-cols-1 gap-4 text-left sm:mt-7 sm:gap-4.5 compact:mt-4 compact:gap-3" noValidate onSubmit={submit}>
        {register && (
          <AuthField {...fieldProps("name")} label="Nome" placeholder="Seu nome" autoComplete="name" />
        )}
        <AuthField {...fieldProps("email")} label="E-mail" placeholder="seu@email.com" autoComplete="email" />
        <AuthField
          {...fieldProps("password")}
          label="Senha"
          placeholder={register ? "Mínimo 8 caracteres" : "Digite sua senha"}
          autoComplete={register ? "new-password" : "current-password"}
        />
        {register && (
          <AuthField
            {...fieldProps("confirm")}
            label="Confirmar senha"
            placeholder="Repita sua senha"
            autoComplete="new-password"
          />
        )}
        <SubmitButton disabled={busy}>
          {busy ? "Aguarde…" : register ? "Criar conta" : "Entrar"} <ArrowRight size={20} />
        </SubmitButton>
      </form>
      <footer className="mt-5 text-[15px] text-muted sm:mt-6.5 compact:mt-3">
        {register ? "Já tem uma conta? " : "Ainda não tem uma conta? "}
        <Link
          className="font-black text-accent underline underline-offset-3"
          href={register ? "/login" : "/cadastro"}
          onNavigate={clearFeedback}
        >
          {register ? "Entrar" : "Cadastre-se"}
        </Link>
      </footer>
    </>
  );
}
