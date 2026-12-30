import { report } from "@/lib/client-events";
import { useEffect, useState, type SubmitEvent } from "react";
import { toast } from "react-toastify";
import { saveProfile } from "../actions";
import { avatarSchema, profileSchema, type Profile } from "../validation";

export function useProfile(profile: Profile) {
  const [name, setName] = useState(profile.name);
  const [bio, setBio] = useState(profile.bio ?? "");
  const [photo, setPhoto] = useState<{ file: File; url: string } | null>(null);
  const [cropSource, setCropSource] = useState<string | null>(null);
  const [remove, setRemove] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => () => {
    if (photo) URL.revokeObjectURL(photo.url);
  }, [photo]);

  useEffect(() => () => {
    if (cropSource) URL.revokeObjectURL(cropSource);
  }, [cropSource]);

  function selectPhoto(file: File) {
    const result = avatarSchema.safeParse(file);
    if (!result.success) {
      report("PHOTO_INVALID");
      toast.error(result.error.issues[0].message);
      return;
    }
    setCropSource(URL.createObjectURL(file));
  }

  function applyCrop(file: File) {
    setPhoto({ file, url: URL.createObjectURL(file) });
    setCropSource(null);
    setRemove(false);
  }

  function togglePhoto() {
    if (photo) setPhoto(null);
    else setRemove(value => !value);
  }

  async function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const result = profileSchema.safeParse({ name, bio, photo: photo?.file ?? null, remove });
    if (!result.success) {
      report("PROFILE_INVALID");
      toast.error(result.error.issues[0].message);
      return;
    }
    const data = new FormData();
    data.set("name", result.data.name);
    data.set("bio", result.data.bio);
    if (photo) data.set("photo", photo.file);
    if (remove) data.set("remove", "true");

    setBusy(true);
    try {
      const response = await saveProfile(data);
      if ("error" in response) return void toast.error(response.error);
      setName(result.data.name);
      setBio(result.data.bio);
      setPhoto(null);
      setRemove(false);
      if (response.warning) toast.warning(response.warning);
      else toast.success("Perfil atualizado com sucesso!");
    } catch {
      report("PROFILE_CONNECTION");
      toast.error("Não foi possível salvar. Tente novamente.");
    } finally {
      setBusy(false);
    }
  }

  return {
    name, setName, bio, setBio, busy, submit, selectPhoto, togglePhoto,
    cropSource, applyCrop, cancelCrop: () => setCropSource(null),
    preview: remove ? null : photo?.url ?? profile.image,
    photoAction: photo ? "Cancelar troca" : remove ? "Desfazer" : profile.image ? "Remover" : null,
  };
}
