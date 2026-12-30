import { useState, type SubmitEvent } from "react";
import { toast } from "react-toastify";
import { changeRecipe } from "../actions";

export function useRecipeSubmit() {
  const [busy, setBusy] = useState(false);
  async function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = new FormData(event.currentTarget);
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
  return { busy, submit };
}
