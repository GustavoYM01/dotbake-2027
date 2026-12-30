"use client";

import { useOptimistic, useTransition } from "react";
import { Heart } from "lucide-react";
import { toast } from "react-toastify";
import { setFavorite } from "./favorites";

type Props = { id: string; title: string; saved: boolean; compact?: boolean };

export function FavoriteButton({ id, title, saved, compact }: Props) {
  const [pending, start] = useTransition();
  const [active, show] = useOptimistic(saved);
  const label = active ? "Remover das favoritas" : "Favoritar";

  function toggle() {
    start(async () => {
      show(!saved);
      try {
        const result = await setFavorite(id, !saved);
        if (result) toast.error(result.error);
        else toast.success(saved ? "Receita removida das favoritas." : "Receita adicionada às favoritas!");
      } catch {
        toast.error("Não foi possível atualizar suas favoritas. Tente novamente.");
      }
    });
  }

  return <button type="button" onClick={toggle} disabled={pending} aria-pressed={active}
    aria-label={label + ": " + title} title={label}
    className={"inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-full border border-field bg-cream font-black text-brand shadow-sm hover:bg-peach focus-visible:ring-2 focus-visible:ring-brand disabled:cursor-wait " +
      (compact ? "absolute top-3 right-3 size-11" : "px-4 py-2 text-sm")}>
    <Heart size={21} fill={active ? "currentColor" : "none"} aria-hidden/>
    {!compact && label}
  </button>;
}
