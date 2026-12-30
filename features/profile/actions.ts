"use server";

import { processPhoto } from "./process-photo";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { avatarStorage } from "@/services/storage/avatars";
import { requireUser } from "./session";
import { profileSchema } from "./validation";

export async function saveProfile(form: FormData) {
  const { id } = await requireUser();
  const parsed = profileSchema.safeParse({
    name: form.get("name"),
    bio: form.get("bio"),
    photo: form.get("photo"),
    remove: form.get("remove") === "true",
  });
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const { name, bio, photo, remove } = parsed.data;
  const current = await prisma.user.findUniqueOrThrow({ where: { id }, select: { image: true } });
  const storage = photo || remove ? avatarStorage(id) : null;
  if ((photo || remove) && !storage) {
    return { error: "Configure o Supabase no servidor para alterar a foto." };
  }

  let uploaded: string | null = null;
  if (photo && storage) {
    const processed = await processPhoto(photo);
    if ("error" in processed) return { error: processed.error };
    try {
      uploaded = await storage.upload(processed.bytes);
    } catch {
      return { error: "Não foi possível enviar a foto. Confira o bucket e tente novamente." };
    }
  }

  const cleanup = async (url: string) => {
    try {
      await storage?.remove(url);
      return true;
    } catch {
      console.error("Falha ao excluir avatar do Storage.");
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
      return { error: "O perfil mudou. Atualize a página e tente novamente." };
    }
  } catch {
    if (uploaded) await cleanup(uploaded);
    return { error: "Não foi possível salvar seu perfil." };
  }

  const failedRemoval = storage && current.image && !(await cleanup(current.image));
  revalidatePath("/");
  revalidatePath("/perfil");
  return { warning: failedRemoval ? "Perfil salvo, mas a foto anterior não foi excluída do armazenamento." : null };
}
