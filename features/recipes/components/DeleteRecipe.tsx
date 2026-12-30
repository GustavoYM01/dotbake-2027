"use client";

import { useRef } from "react";
import { Trash2 } from "lucide-react";
import { useRecipeSubmit } from "../useHooks/use-recipe-submit";
import type { RecipeDraft } from "../types/editor";
import { primary, secondary } from "../ui";

export function DeleteRecipe({ id, version, title }: Pick<RecipeDraft, "id" | "version" | "title">) {
  const { busy, submit } = useRecipeSubmit();
  const dialog = useRef<HTMLDialogElement>(null);
  return <>
    <button type="button" className="flex cursor-pointer items-center gap-2 py-2 text-muted hover:text-brand" onClick={() => dialog.current?.showModal()}><Trash2 size={17}/>Excluir</button>
    <dialog ref={dialog} aria-label="Excluir receita" className="m-auto w-[90%] max-w-sm rounded-3xl bg-cream p-6 text-cocoa backdrop:bg-black/40">
      <form onSubmit={submit}>
        <input type="hidden" name="id" value={id}/>
        <input type="hidden" name="version" value={version}/>
        <input type="hidden" name="intent" value="delete"/>
        <h2 className="text-xl font-black">Excluir receita?</h2>
        <p className="my-4 wrap-anywhere">“{title}” será excluída definitivamente.</p>
        <div className="flex flex-wrap justify-end gap-2">
          <button className={secondary} type="button" disabled={busy} onClick={() => dialog.current?.close()}>Cancelar</button>
          <button className={primary} disabled={busy}>{busy ? "Excluindo…" : "Excluir"}</button>
        </div>
      </form>
    </dialog>
  </>;
}
