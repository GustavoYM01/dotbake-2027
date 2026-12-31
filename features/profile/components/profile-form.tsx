"use client";

import { ArrowLeft, Camera, Check, Mail } from "lucide-react";
import Link from "next/link";
import { useRef } from "react";
import { AuthHeading, SubmitButton } from "@/features/auth/components/auth-ui";
import { useProfile } from "../useHooks/use-profile";
import { imageTypes } from "@/services/images/validation";
import type { Profile } from "../validation";
import { Avatar } from "./avatar";
import { DeleteAccount } from "./delete-account";
import { AvatarCropModal } from "./avatar-crop-modal";

const control = "mt-1.5 w-full min-w-0 scroll-my-16 text-base rounded-control border border-field bg-white px-4 py-3 font-semibold outline-none focus:border-focus focus:ring-3 focus:ring-[#ed776327]";

export function ProfileForm({ profile }: { profile: Profile }) {
  const input = useRef<HTMLInputElement>(null);
  const {
    name, setName, bio, setBio, busy, submit, selectPhoto, togglePhoto,
    preview, photoAction, cropSource, applyCrop, cancelCrop,
  } = useProfile(profile);

  return (
    <>
      <AuthHeading>Meu perfil</AuthHeading>
      {cropSource && (
        <AvatarCropModal source={cropSource} onApply={applyCrop} onCancel={cancelCrop} />
      )}
      <form onSubmit={submit} noValidate className="mt-6 text-left compact:mt-4">
        <fieldset disabled={busy} className="grid min-w-0 grid-cols-1 gap-4 compact:gap-3">
          <div className="flex items-center gap-3 border-b border-field pb-4 sm:gap-5 compact:pb-3">
            <Avatar image={preview} name={name} />
            <div>
              <input
                hidden ref={input} type="file" accept={imageTypes.join(",")}
                aria-label="Escolher foto de perfil"
                onChange={event => {
                  const file = event.target.files?.[0];
                  if (file) selectPhoto(file);
                  event.target.value = "";
                }}
              />
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <button type="button" onClick={() => input.current?.click()}
                  className="flex cursor-pointer items-center gap-2 rounded-full bg-peach/60 px-3 py-2 text-sm font-extrabold text-brand-dark hover:bg-peach">
                  <Camera size={17} />{preview ? "Trocar foto" : "Adicionar foto"}
                </button>
                {photoAction && (
                  <button type="button" className="cursor-pointer text-sm font-bold text-accent underline" onClick={togglePhoto}>
                    {photoAction}
                  </button>
                )}
              </div>
              <p className="mt-2 text-xs text-muted">JPEG, PNG ou WebP até 5 MB. A foto será pública.</p>
            </div>
          </div>
          <label className="font-extrabold">
            Nome
            <input className={control} autoComplete="name" required maxLength={100}
              value={name} onChange={event => setName(event.target.value)} />
          </label>
          <div className="flex min-w-0 items-center gap-2 text-sm text-muted">
            <Mail size={17} className="shrink-0" />
            <span className="wrap-anywhere"><span className="sr-only">E-mail: </span>{profile.email}</span>
          </div>
          <label className="font-extrabold">
            <span className="flex justify-between">Sobre mim <span className="text-sm font-semibold text-muted">{bio.length}/250</span></span>
            <textarea className={control + " block resize-y"} rows={3} maxLength={250}
              placeholder="Qual é sua especialidade na cozinha?"
              value={bio} onChange={event => setBio(event.target.value)} />
          </label>
          <SubmitButton disabled={busy}>
            <Check size={19} />{busy ? "Salvando…" : "Salvar alterações"}
          </SubmitButton>
        </fieldset>
      </form>
      <DeleteAccount disabled={busy} />
      <Link href="/" className="mt-5 inline-flex compact:mt-3 items-center gap-2 text-sm font-extrabold text-accent hover:underline">
        <ArrowLeft size={16} /> Voltar ao início
      </Link>
    </>
  );
}
