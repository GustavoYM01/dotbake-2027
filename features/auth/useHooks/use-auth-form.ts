import { report } from "@/lib/client-events";
import { useLayoutEffect, useRef, useState, type SubmitEvent } from "react";
import { useRouter } from "next/navigation";
import { login, signup } from "@/features/auth/validation";
import { useAuthFeedback } from "./use-auth-feedback";

export type FieldName = keyof typeof signup.shape;
type FieldErrors = Partial<Record<FieldName, string>>;
type Authenticate = typeof import("../actions").authenticate;

export function useAuthForm(register: boolean, authenticate: Authenticate) {
  const router = useRouter();
  const { clearFeedback, showError, showSuccess } = useAuthFeedback();
  const [errors, setErrors] = useState<FieldErrors>({});
  const [busy, setBusy] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  // O Next pode ocultar e reutilizar a mesma tela ao voltar do logout.
  useLayoutEffect(() => {
    const form = formRef.current;
    form?.reset();
    return () => form?.reset();
  }, []);

  function changeField(name: FieldName) {
    clearFeedback();
    setErrors(previous => {
      if (!previous[name] && !(name === "password" && previous.confirm)) return previous;
      const next = { ...previous };
      delete next[name];
      if (name === "password") delete next.confirm;
      return next;
    });
  }

  async function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;

    const form = event.currentTarget;
    const schema = register ? signup : login;
    const result = schema.safeParse(Object.fromEntries(new FormData(form)));
    if (!result.success) {
      const messages: FieldErrors = {};
      for (const issue of result.error.issues) {
        const name = issue.path[0] as FieldName;
        messages[name] ??= issue.message;
      }
      setErrors(messages);
      const first = result.error.issues[0];
      const input = form.elements.namedItem(String(first.path[0]));
      if (input instanceof HTMLInputElement) input.focus();
      report(register ? "SIGNUP_INVALID" : "LOGIN_INVALID");
      showError(first.message);
      return;
    }

    clearFeedback();
    setErrors({});
    setBusy(true);
    try {
      const error = await authenticate(register, result.data);
      if (typeof error === "string") return showError(error);
      if (error?.pending) {
        form.reset();
        router.replace("/verificar-email");
        return;
      }
      form.reset();
      showSuccess(register ? "Conta criada com sucesso!" : "Login realizado com sucesso!");
      router.replace("/receitas");
    } catch {
      report("AUTH_CONNECTION");
      showError("Falha na conexão. Tente novamente.");
    } finally {
      setBusy(false);
    }
  }

  return { formRef, busy, errors, submit, changeField, clearFeedback };
}
