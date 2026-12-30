"use server";

import { headers } from "next/headers";
import { audit } from "@/lib/observability";
import { processPhoto } from "./process-photo";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { avatarStorage } from "@/services/storage/avatars";
import { requireUser } from "./session";
import { profileSchema } from "./validation";

export async function saveProfile(form: FormData) {
  const { id } = await requireUser("/perfil");
  const log = audit(await headers(), "/perfil", id);
  async function fail(code: string, status: number, error: string, cause?: unknown) {
    await log.error(code, status, cause);
    return { error };
  }
  const parsed = profileSchema.safeParse({
    name: form.get("name"),
    bio: form.get("bio"),
    photo: form.get("photo"),
    remove: form.get("remove") === "true",
  });
  if (!parsed.success) return fail("INVALID_PROFILE", 400, parsed.error.issues[0].message);

  const { name, bio, photo, remove } = parsed.data;
  const current = await prisma.user.findUniqueOrThrow({ where: { id }, select: { image: true } });
  const storage = photo || remove ? avatarStorage(id) : null;
  if ((photo || remove) && !storage) {
    return fail("STORAGE_CONFIG", 500, "Configure o Supabase no servidor para alterar a foto.");
  }

  let uploaded: string | null = null;
  if (photo && storage) {
    const processed = await processPhoto(photo);
    if ("error" in processed) return fail("INVALID_PHOTO", 400, processed.error);
    try {
      uploaded = await storage.upload(processed.bytes);
    } catch (error) {
      return fail("PHOTO_UPLOAD_FAILED", 502, "Não foi possível enviar a foto. Confira o bucket e tente novamente.", error);
    }
  }

  const cleanup = async (url: string) => {
    try {
      await storage?.remove(url);
      return true;
    } catch (error) {
      await log.error("PHOTO_DELETE_FAILED", 502, error);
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
      return fail("PROFILE_CONFLICT", 409, "O perfil mudou. Atualize a página e tente novamente.");
    }
  } catch (error) {
    if (uploaded) await cleanup(uploaded);
    return fail("PROFILE_SAVE_FAILED", 500, "Não foi possível salvar seu perfil.", error);
  }

  const failedRemoval = storage && current.image && !(await cleanup(current.image));
  revalidatePath("/");
  revalidatePath("/perfil");
  return { warning: failedRemoval ? "Perfil salvo, mas a foto anterior não foi excluída do armazenamento." : null };
}
