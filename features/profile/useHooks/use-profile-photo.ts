import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { report } from "@/lib/client-events";
import { imageSchema } from "@/services/images/validation";

export function useProfilePhoto(image: string | null) {
  const [photo, setPhoto] = useState<{ file: File; url: string } | null>(null);
  const [cropSource, setCropSource] = useState<string | null>(null);
  const [remove, setRemove] = useState(false);

  useEffect(() => () => {
    if (photo) URL.revokeObjectURL(photo.url);
  }, [photo]);

  useEffect(() => () => {
    if (cropSource) URL.revokeObjectURL(cropSource);
  }, [cropSource]);

  function selectPhoto(file: File) {
    const result = imageSchema.safeParse(file);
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

  function resetPhoto() {
    setPhoto(null);
    setRemove(false);
  }

  return {
    photo: photo?.file ?? null, remove, resetPhoto, selectPhoto, togglePhoto,
    cropSource, applyCrop, cancelCrop: () => setCropSource(null),
    preview: remove ? null : photo?.url ?? image,
    photoAction: photo ? "Cancelar troca" : remove ? "Desfazer" : image ? "Remover" : null,
  };
}
