"use client";

import { useRef, useState, type SubmitEvent } from "react";
import { ArrowRight, Eye, EyeOff, LockKeyhole, Mail, UserRound } from "lucide-react";
import Link from "next/link";
import { toast, type Id } from "react-toastify";
import { login, signup } from "@/lib/validation";
import { authenticate } from "./actions";

export default function AuthForm({ register }: { register: boolean }) {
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
      else toast.success(register ? "Conta criada com sucesso!" : "Login realizado com sucesso!");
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
    return <div className="field">
      <label htmlFor={name}>{label}</label>
      <div className="control">
        <Icon size={20} aria-hidden />
        <input id={name} name={name} placeholder={placeholder} required autoComplete={auto} readOnly={busy}
          type={secret && !visible[name] ? "password" : name === "email" ? "email" : "text"}
          aria-invalid={!!errors[name]} aria-describedby={errors[name] ? name + "-error" : undefined}
          onChange={() => setErrors({ ...errors, [name]: "", ...(name === "password" ? { confirm: "" } : {}) })} />
        {secret && <button type="button" aria-label={(visible[name] ? "Ocultar " : "Mostrar ") + label.toLowerCase()}
          onClick={() => setVisible({ ...visible, [name]: !visible[name] })}><Toggle size={20} /></button>}
      </div>
      {errors[name] && <small id={name + "-error"}>{errors[name]}</small>}
    </div>;
  }

  return <>
    <h1>{register ? "Crie sua conta" : "Boas-vindas!"}</h1>
    <p>{register ? "Cadastre-se para salvar suas receitas favoritas." : "Entre para acessar suas receitas favoritas."}</p>
    <form noValidate onSubmit={submit} onChange={clearFeedback}>
      {register && field("name", "Nome", "Seu nome", "name")}
      {field("email", "E-mail", "seu@email.com", "email")}
      {field("password", "Senha", register ? "Pelo menos 8 caracteres" : "Digite sua senha", register ? "new-password" : "current-password")}
      {register && field("confirm", "Confirmar senha", "Repita sua senha", "new-password")}
      <button className="primary" disabled={busy}>
        {busy ? "Aguarde…" : register ? "Criar conta" : "Entrar"} <ArrowRight size={20} />
      </button>
    </form>
    <footer>{register ? "Já tem uma conta? " : "Ainda não tem uma conta? "}
      <Link href={register ? "/login" : "/cadastro"} onNavigate={clearFeedback}>{register ? "Entrar" : "Cadastre-se"}</Link>
    </footer>
  </>;
}
