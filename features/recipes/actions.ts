"use server";

import { randomUUID } from "node:crypto";
import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import type { RecipeErrorCode } from "@/features/recipes/types/recipe-error";
import { audit } from "@/lib/observability";
import { requireUser } from "@/features/profile/session";
import { avatarSchema } from "@/features/profile/validation";
import { processPhoto } from "@/features/profile/process-photo";
import { uploadCover, removeCover } from "@/services/storage/recipes";
import { encodePhotos, maxBytes, maxPhotos, photoPaths } from "./photos";
import { parseRecipe } from "./validation";

export async function changeRecipe(form: FormData) {
  const { id: authorId } = await requireUser("/receitas");
  const log = audit<RecipeErrorCode>(await headers(), "/receitas", authorId);
  const id = String(form.get("id") ?? "");
  const deleting = form.get("intent") === "delete";

  async function cleanup(path: string) {
    try { await removeCover(authorId, path); }
    catch (error) { await log.error({ code: "COVER_DELETE_FAILED", status: 502, cause: error }); }
  }

  const uploaded: string[] = [];
  let previous: string[] = [];
  let savedId = id;
  try {
    const current = id ? await prisma.recipe.findFirst({
      where: { id, authorId }, select: { updatedAt: true, imageUrl: true, isPublic: true },
    }) : null;
    if ((id || deleting) && !current) {
      await log.access("RECIPE_WRITE", { code: "RECIPE_NOT_FOUND", status: 403 });
      return { error: "Receita indisponível." };
    }
    if (current && current.updatedAt.toISOString() !== form.get("version")) {
      return log.fail({ code: "RECIPE_CONFLICT", message: "A receita mudou. Atualize a página antes de continuar.", status: 409 });
    }
    const where = { id, authorId, updatedAt: current?.updatedAt };
    if (deleting) {
      await prisma.recipe.delete({ where });
      previous = photoPaths(current?.imageUrl);
    } else {
      const parsed = parseRecipe(form);
      if (!parsed.success) return log.fail({ code: "INVALID_RECIPE", message: "Confira os campos, as quantidades e as etapas da receita." });
      const { ingredients, steps, category, ...fields } = parsed.data;
      const isPublic = form.get("visibility") === "public";
      const existing = photoPaths(current?.imageUrl);
      const removed = new Set(form.getAll("removePhoto"));
      const retained = existing.filter((_, i) => !removed.has(String(i)));
      previous = existing.filter(path => !retained.includes(path));
      const files = form.getAll("photos").filter((file): file is File => file instanceof File && !!file.size);
      if (files.length + retained.length > maxPhotos || files.reduce((n, file) => n + file.size, 0) > maxBytes) {
        return log.fail({ code: "GALLERY_LIMIT", message: "Até 6 fotos e 4 MB por envio." });
      }
      const buffers: Buffer[] = [];
      for (const file of files) {
        if (!avatarSchema.safeParse(file).success) return log.fail({ code: "INVALID_COVER", message: "Escolha JPEG, PNG ou WebP." });
        const photo = await processPhoto(file);
        if ("error" in photo) return log.fail({ code: "INVALID_COVER", message: photo.error });
        buffers.push(photo.bytes);
      }
      try {
        for (const bytes of buffers) uploaded.push(await uploadCover(authorId, bytes));
      } catch (error) {
        await Promise.all(uploaded.map(cleanup));
        return log.fail({ code: "COVER_UPLOAD_FAILED", message: "Não foi possível enviar as fotos. Tente novamente.", status: 502, cause: error });
      }
      const slug = category.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
      const data = {
        ...fields, imageUrl: encodePhotos([...retained, ...uploaded]),
        isPublic,
        status: isPublic ? "PUBLISHED" as const : "DRAFT" as const,
        publishedAt: isPublic ? (current?.isPublic ? undefined : new Date()) : null,
        categories: { connectOrCreate: { where: { slug }, create: { slug, name: category } } },
        ingredients: { create: ingredients.map(({ name, quantity, unit }, position) => ({
          position: position + 1, quantity, unit, ingredient: { connectOrCreate: { where: { name }, create: { name } } },
        })) },
        steps: { create: steps.map((instruction, position) => ({ instruction, position: position + 1 })) },
      };
      const saved = current
        ? await prisma.recipe.update({ where, data: {
            ...data,
            categories: { set: [], ...data.categories },
            ingredients: { deleteMany: {}, ...data.ingredients },
            steps: { deleteMany: {}, ...data.steps },
          } })
        : await prisma.recipe.create({ data: { ...data, authorId, slug: randomUUID() } });
      savedId = saved.id;
    }
  } catch (error) {
    await Promise.all(uploaded.map(cleanup));
    return log.fail({ code: "RECIPE_WRITE_FAILED", message: "Não foi possível salvar a alteração. Atualize a página e tente novamente.", status: 500, cause: error });
  }
  await Promise.all(previous.map(cleanup));
  revalidatePath("/receitas", "layout");
  revalidatePath("/minhas-receitas", "layout");
  return { url: deleting ? "/minhas-receitas" : "/minhas-receitas/" + savedId };
}
