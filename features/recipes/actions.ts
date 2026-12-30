"use server";

import { randomUUID } from "node:crypto";
import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { audit } from "@/lib/observability";
import { requireUser } from "@/features/profile/session";
import { avatarSchema } from "@/features/profile/validation";
import { processPhoto } from "@/features/profile/process-photo";
import { uploadCover, removeCover } from "@/services/storage/recipes";
import { encodePhotos, maxBytes, maxPhotos, photoPaths } from "./photos";
import { parseRecipe } from "./validation";

export async function changeRecipe(form: FormData) {
  const { id: authorId } = await requireUser("/receitas");
  const log = audit(await headers(), "/receitas", authorId);
  const id = String(form.get("id") ?? "");
  const deleting = form.get("intent") === "delete";
  async function fail(code: string, message: string, status = 400, cause?: unknown) {
    await log.error(code, status, cause);
    return { error: message };
  }
  async function cleanup(path: string) {
    try { await removeCover(authorId, path); }
    catch (error) { await log.error("COVER_DELETE_FAILED", 502, error); }
  }

  const uploaded: string[] = [];
  let previous: string[] = [];
  let savedId = id;
  try {
    const current = id ? await prisma.recipe.findFirst({
      where: { id, authorId }, select: { updatedAt: true, imageUrl: true, isPublic: true },
    }) : null;
    if ((id || deleting) && !current) {
      await log.access("RECIPE_WRITE", "RECIPE_NOT_FOUND", 403);
      return { error: "Receita indisponível." };
    }
    if (current && current.updatedAt.toISOString() !== form.get("version")) {
      return fail("RECIPE_CONFLICT", "A receita mudou. Atualize a página antes de continuar.", 409);
    }
    const where = { id, authorId, updatedAt: current?.updatedAt };
    if (deleting) {
      await prisma.recipe.delete({ where });
      previous = photoPaths(current?.imageUrl);
    } else {
      const parsed = parseRecipe(form);
      if (!parsed.success) return fail("INVALID_RECIPE", "Confira os campos, as quantidades e as etapas da receita.");
      const { ingredients, steps, category, ...fields } = parsed.data;
      const isPublic = form.get("visibility") === "public";
      if (isPublic) {
        const text = [fields.title, fields.description, ...steps, ...ingredients.flatMap(i => [i.name, i.unit])]
          .join(" ").normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
        if (/\b(nicotina|tabaco|vape|alcool\w*|vinhos?|cervejas?|vod[kc]a|cachaca|pinga|rum|gim|gin|whisk\w*|uisque|tequila|licor\w*|conhaque|champanh\w*|espumante|caipirinha|aguardente|sake|saque|drinks?)\b/.test(text)) {
          return fail("RESTRICTED_PUBLICATION", "Este conteúdo não pode ser compartilhado. Salve como receita privada.");
        }
      }
      const existing = photoPaths(current?.imageUrl);
      const removed = new Set(form.getAll("removePhoto"));
      const retained = existing.filter((_, i) => !removed.has(String(i)));
      previous = existing.filter(path => !retained.includes(path));
      const files = form.getAll("photos").filter((file): file is File => file instanceof File && !!file.size);
      if (files.length + retained.length > maxPhotos || files.reduce((n, file) => n + file.size, 0) > maxBytes) {
        return fail("GALLERY_LIMIT", "Até 6 fotos e 4 MB por envio.");
      }
      const buffers: Buffer[] = [];
      for (const file of files) {
        if (!avatarSchema.safeParse(file).success) return fail("INVALID_COVER", "Escolha JPEG, PNG ou WebP.");
        const photo = await processPhoto(file);
        if ("error" in photo) return fail("INVALID_COVER", photo.error);
        buffers.push(photo.bytes);
      }
      try {
        for (const bytes of buffers) uploaded.push(await uploadCover(authorId, bytes));
      } catch (error) {
        await Promise.all(uploaded.map(cleanup));
        return fail("COVER_UPLOAD_FAILED", "Não foi possível enviar as fotos. Tente novamente.", 502, error);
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
    return fail("RECIPE_WRITE_FAILED", "Não foi possível salvar a alteração. Atualize a página e tente novamente.", 500, error);
  }
  await Promise.all(previous.map(cleanup));
  revalidatePath("/receitas", "layout");
  revalidatePath("/minhas-receitas", "layout");
  return { url: deleting ? "/minhas-receitas" : "/minhas-receitas/" + savedId };
}
