"use server";

import { headers } from "next/headers";
import type { ProfileErrorCode } from "@/features/profile/types/profile-error";
import { audit } from "@/lib/observability";
import { processPhoto } from "@/services/images/process-photo";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { avatarStorage } from "@/services/storage/avatars";
import { requireUser } from "@/features/auth/session";
import { profileSchema } from "./validation";

export async function saveProfile(form: FormData) {
  const { id } = await requireUser("/perfil");
  const log = audit<ProfileErrorCode>(await headers(), "/perfil", id);

  const parsed = profileSchema.safeParse({
    name: form.get("name"),
    bio: form.get("bio"),
    photo: form.get("photo"),
    remove: form.get("remove") === "true",
  });
  if (!parsed.success) return log.fail({ code: "INVALID_PROFILE", message: parsed.error.issues[0].message });

  const { name, bio, photo, remove } = parsed.data;
  const current = await prisma.user.findUniqueOrThrow({ where: { id }, select: { image: true } });
  const storage = photo || remove ? avatarStorage(id) : null;
  if ((photo || remove) && !storage) {
    return log.fail({ code: "STORAGE_CONFIG", message: "Configure o Supabase no servidor para alterar a foto.", status: 500 });
  }

  let uploaded: string | null = null;
  if (photo && storage) {
    const processed = await processPhoto(photo);
    if ("error" in processed) return log.fail({ code: "INVALID_PHOTO", message: processed.error });
    try {
      uploaded = await storage.upload(processed.bytes);
    } catch (error) {
      return log.fail({ code: "PHOTO_UPLOAD_FAILED", message: "Não foi possível enviar a foto. Confira o bucket e tente novamente.", status: 502, cause: error });
    }
  }

  const cleanup = async (url: string) => {
    try {
      await storage?.remove(url);
      return true;
    } catch (error) {
      await log.error({ code: "PHOTO_DELETE_FAILED", status: 502, cause: error });
      return false;
    }
  };

  try {
    // Uma troca concorrente não deve sobrescrever a foto nem excluir a versão errada.
    const result = await prisma.user.updateMany({
      where: { id, ...(storage && { image: current.image }) },
      data: { name, bio: bio || null, ...(storage && { image: uploaded }) },
    });
    if (!result.count) {
      if (uploaded) await cleanup(uploaded);
      return log.fail({ code: "PROFILE_CONFLICT", message: "O perfil mudou. Atualize a página e tente novamente.", status: 409 });
    }
  } catch (error) {
    if (uploaded) await cleanup(uploaded);
    return log.fail({ code: "PROFILE_SAVE_FAILED", message: "Não foi possível salvar seu perfil.", status: 500, cause: error });
  }

  const failedRemoval = storage && current.image && !(await cleanup(current.image));
  revalidatePath("/");
  revalidatePath("/perfil");
  return { warning: failedRemoval ? "Perfil salvo, mas a foto anterior não foi excluída do armazenamento." : null };
}
