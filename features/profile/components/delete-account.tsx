"use client";

import { Trash2 } from "lucide-react";
import { useRef, useState } from "react";
import { deleteAccount } from "../delete-account";

export function DeleteAccount({ disabled }: { disabled: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit() {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const result = await deleteAccount();
      if ("success" in result) {
        window.location.replace("/login");
        return;
      }
      setError(result.error);
    } catch {
      setError("Não foi possível confirmar a exclusão. Verifique sua conexão.");
    }
    setBusy(false);
  }

  return (
    <div className="mt-5 border-t border-field pt-4">
      <button type="button" disabled={disabled || busy} onClick={() => dialog.current?.showModal()}
        className="inline-flex cursor-pointer items-center gap-2 text-sm font-extrabold text-accent hover:underline">
        <Trash2 size={16} /> Excluir conta
      </button>
      <dialog ref={dialog} aria-labelledby="delete-title" aria-describedby="delete-warning"
        onCancel={event => { if (busy) event.preventDefault(); }}
        onClose={() => setError("")}
        className="m-auto w-[92%] max-w-md rounded-3xl bg-cream p-6 text-left text-cocoa shadow-card backdrop:bg-black/40">
        <div className="space-y-4">
          <h2 id="delete-title" className="text-2xl font-black text-accent">Excluir sua conta?</h2>
          <p id="delete-warning">Seu perfil, fotos, receitas públicas e privadas, favoritos, comentários e avaliações serão apagados definitivamente. Você sairá de todos os dispositivos. <strong>Não será possível desfazer essa ação.</strong></p>
          {error && <p role="alert" className="font-bold text-accent">{error}</p>}
          <div className="flex flex-wrap justify-end gap-3">
            <button type="button" disabled={busy} onClick={() => dialog.current?.close()}
              className="cursor-pointer px-3 py-3 font-bold text-muted">Cancelar</button>
            <button type="button" onClick={submit} disabled={busy} className="cursor-pointer rounded-control bg-accent px-4 py-3 font-black text-white disabled:opacity-60">
              {busy ? "Excluindo…" : "Excluir definitivamente"}
            </button>
          </div>
        </div>
      </dialog>
    </div>
  );
}
