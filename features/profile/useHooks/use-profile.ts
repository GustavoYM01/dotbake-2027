import { report } from "@/lib/client-events";
import { useState, type SubmitEvent } from "react";
import { toast } from "react-toastify";
import { saveProfile } from "../actions";
import { useProfilePhoto } from "./use-profile-photo";
import { profileSchema, type Profile } from "../validation";

export function useProfile(profile: Profile) {
  const [name, setName] = useState(profile.name);
  const [bio, setBio] = useState(profile.bio ?? "");
  const [busy, setBusy] = useState(false);
  const { photo, remove, resetPhoto, ...photoControls } = useProfilePhoto(profile.image);

  async function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const result = profileSchema.safeParse({ name, bio, photo, remove });
    if (!result.success) {
      report("PROFILE_INVALID");
      toast.error(result.error.issues[0].message);
      return;
    }
    const data = new FormData();
    data.set("name", result.data.name);
    data.set("bio", result.data.bio);
    if (photo) data.set("photo", photo);
    if (remove) data.set("remove", "true");

    setBusy(true);
    try {
      const response = await saveProfile(data);
      if ("error" in response) return void toast.error(response.error);
      setName(result.data.name);
      setBio(result.data.bio);
      resetPhoto();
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
    name, setName, bio, setBio, busy, submit, ...photoControls,
  };
}
