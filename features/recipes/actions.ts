"use server";

import { randomUUID } from "node:crypto";
import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import type { RecipeErrorCode } from "@/features/recipes/types/recipe-error";
import { audit } from "@/lib/observability";
import { requireUser } from "@/features/auth/session";
import { recipePhotos } from "./server/recipe-photos";
import { recipeData } from "./server/recipe-data";
import { photoPaths } from "./photos";
import { recipePath } from "./recipe-path";
import { parseRecipe } from "./validation";

export async function changeRecipe(form: FormData) {
  const { id: authorId } = await requireUser("/receitas");
  const log = audit<RecipeErrorCode>(await headers(), "/receitas", authorId);
  const id = String(form.get("id") ?? "");
  const deleting = form.get("intent") === "delete";

  const photos = recipePhotos(authorId, log);
  let previous: string[] = [];
  let url = "/minhas-receitas";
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
      const staged = await photos.stage(form, photoPaths(current?.imageUrl));
      if ("error" in staged) return staged;
      previous = staged.previous;
      const data = recipeData(parsed.data, staged.imageUrl, !!current?.isPublic);
      const saved = current
        ? await prisma.recipe.update({ where, data: {
            ...data,
            categories: { set: [], ...data.categories },
            ingredients: { deleteMany: {}, ...data.ingredients },
            steps: { deleteMany: {}, ...data.steps },
          } })
        : await prisma.recipe.create({ data: { ...data, authorId, slug: randomUUID() } });
      url = recipePath(saved, "/minhas-receitas");
    }
  } catch (error) {
    await photos.rollback();
    return log.fail({ code: "RECIPE_WRITE_FAILED", message: "Não foi possível salvar a alteração. Atualize a página e tente novamente.", status: 500, cause: error });
  }
  await photos.discard(previous);
  revalidatePath("/");
  revalidatePath("/receita/[id]", "page");
  revalidatePath("/receitas", "layout");
  revalidatePath("/minhas-receitas", "layout");
  return { url };
}
