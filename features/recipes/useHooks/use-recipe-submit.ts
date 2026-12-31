import { useRef, useState, type SubmitEvent } from "react";
import { toast, type Id } from "react-toastify";
import { changeRecipe } from "../actions";
import { parseRecipe } from "../validation";

function focusField(form: HTMLFormElement, [field, row, part]: PropertyKey[]) {
  const name = field === "steps" ? "step" : field === "ingredients"
    ? (part === "name" ? "ingredient" : part) : field;
  const fields = form.querySelectorAll<HTMLElement>(`[name="${String(name)}"]`);
  fields[typeof row === "number" ? row : 0]?.focus();
}

export function useRecipeSubmit() {
  const [busy, setBusy] = useState(false);
  const errorId = useRef<Id | null>(null);

  function clearError() {
    if (errorId.current !== null) toast.dismiss(errorId.current);
    errorId.current = null;
  }
  async function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = new FormData(event.currentTarget);
    if (form.get("intent") !== "delete") {
      const parsed = parseRecipe(form);
      if (!parsed.success) {
        const { path, message } = parsed.error.issues[0];
        focusField(event.currentTarget, path);
        if (errorId.current !== null && toast.isActive(errorId.current)) {
          toast.update(errorId.current, { render: message });
        } else {
          errorId.current = toast.error(message);
        }
        return;
      }
      clearError();
    }
    setBusy(true);
    try {
      const result = await changeRecipe(form);
      if ("error" in result) {
        toast.error(result.error);
        setBusy(false);
        return;
      }
      // Descarte o editor após salvar, inclusive quando a rota for reutilizada.
      window.location.replace(result.url);
    } catch {
      toast.error("Não foi possível concluir. Tente novamente.");
      setBusy(false);
    }
  }
  return { busy, submit, clearError };
}
