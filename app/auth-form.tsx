"use client";

import { AuthHeading, AuthDescription, SubmitButton } from "./auth-ui";
import { useRef, useState, type SubmitEvent } from "react";
import { ArrowRight, Eye, EyeOff, LockKeyhole, Mail, UserRound } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast, type Id } from "react-toastify";
import { login, signup } from "@/lib/validation";
import { authenticate } from "./actions";

export default function AuthForm({ register }: { register: boolean }) {
  const router = useRouter();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [visible, setVisible] = useState<Record<string, boolean>>({});
  const [busy, setBusy] = useState(false);
  const notification = useRef<Id | null>(null);

  function clearFeedback() {
    if (notification.current === null) return;
    toast.clearWaitingQueue();
    toast.dismiss(notification.current);
    notification.current = null;
  }

  function showError(message: string) {
    clearFeedback();
    notification.current = toast.error(message);
  }

  async function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    const result = (register ? signup : login).safeParse(data);
    if (!result.success) {
      const messages: Record<string, string> = {};
      for (const issue of result.error.issues) messages[String(issue.path[0])] ??= issue.message;
      setErrors(messages);
      form.querySelector<HTMLInputElement>("input[name=" + Object.keys(messages)[0] + "]")?.focus();
      const id = notification.current;
      if (id === null || !toast.isActive(id)) showError(result.error.issues[0].message);
      return;
    }
    clearFeedback();
    setErrors({});
    setBusy(true);
    try {
      const error = await authenticate(register, data);
      if (error) showError(error);
      else {
        toast.success(register ? "Conta criada com sucesso!" : "Login realizado com sucesso!");
        router.replace("/");
      }
    } catch {
      showError("Falha na conexão. Tente novamente.");
    } finally {
      setBusy(false);
    }
  }

  function field(name: string, label: string, placeholder: string, auto: string) {
    const secret = auto.endsWith("password");
    const Icon = secret ? LockKeyhole : name === "email" ? Mail : UserRound;
    const Toggle = visible[name] ? EyeOff : Eye;
    return <div>
      <label className="mb-[7px] block text-[15px] font-extrabold" htmlFor={name}>{label}</label>
      <div className="flex items-center gap-3 rounded-control border-[1.5px] border-field bg-white pl-4 text-icon focus-within:border-focus focus-within:ring-3 focus-within:ring-[#ed776327] has-[[aria-invalid=true]]:border-brand">
        <Icon size={20} aria-hidden />
        <input className="h-12.5 min-w-0 flex-1 text-cocoa outline-none placeholder:font-medium placeholder:text-hint" id={name} name={name} placeholder={placeholder} required autoComplete={auto} readOnly={busy}
          type={secret && !visible[name] ? "password" : name === "email" ? "email" : "text"}
          aria-invalid={!!errors[name]} aria-describedby={errors[name] ? name + "-error" : undefined}
          onChange={() => setErrors({ ...errors, [name]: "", ...(name === "password" ? { confirm: "" } : {}) })} />
        {secret && <button className="grid size-12 cursor-pointer place-items-center hover:text-accent" type="button" aria-label={(visible[name] ? "Ocultar " : "Mostrar ") + label.toLowerCase()}
          onClick={() => setVisible({ ...visible, [name]: !visible[name] })}><Toggle size={20} /></button>}
      </div>
      {errors[name] && <small className="mt-[5px] block text-accent" id={name + "-error"}>{errors[name]}</small>}
    </div>;
  }

  return <>
    <AuthHeading>{register ? "Crie sua conta" : "Boas-vindas!"}</AuthHeading>
    <AuthDescription>{register ? "Cadastre-se para salvar suas receitas favoritas." : "Entre para acessar suas receitas favoritas."}</AuthDescription>
    <form className="mt-7 grid gap-4.5 text-left compact:mt-4.5 compact:gap-3" noValidate onSubmit={submit} onChange={clearFeedback}>
      {register && field("name", "Nome", "Seu nome", "name")}
      {field("email", "E-mail", "seu@email.com", "email")}
      {field("password", "Senha", register ? "Pelo menos 8 caracteres" : "Digite sua senha", register ? "new-password" : "current-password")}
      {register && field("confirm", "Confirmar senha", "Repita sua senha", "new-password")}
      <SubmitButton disabled={busy}>
        {busy ? "Aguarde…" : register ? "Criar conta" : "Entrar"} <ArrowRight size={20} />
      </SubmitButton>
    </form>
    <footer className="mt-6.5 text-[15px] text-muted compact:my-3">{register ? "Já tem uma conta? " : "Ainda não tem uma conta? "}
      <Link className="font-black text-accent underline underline-offset-3" href={register ? "/login" : "/cadastro"} onNavigate={clearFeedback}>{register ? "Entrar" : "Cadastre-se"}</Link>
    </footer>
  </>;
}
