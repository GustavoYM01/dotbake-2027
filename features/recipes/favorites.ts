"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { requireUser } from "@/features/profile/session";
import { prisma } from "@/lib/prisma";
import { audit } from "@/lib/observability";
import type { RecipeErrorCode } from "./types/recipe-error";

export async function setFavorite(recipeId: string, saved: boolean) {
  const { id: userId } = await requireUser("/receitas");
  if (typeof recipeId !== "string" || !recipeId || typeof saved !== "boolean") {
    return { error: "Solicitação inválida." };
  }
  const key = { userId, recipeId };
  try {
    if (saved) {
      const available = await prisma.recipe.findFirst({
        where: { id: recipeId, isPublic: true, status: "PUBLISHED" },
        select: { id: true },
      });
      if (!available) return { error: "Esta receita não está mais disponível." };
      await prisma.favorite.upsert({
        where: { userId_recipeId: key }, create: key, update: {},
      });
    } else {
      await prisma.favorite.deleteMany({ where: key });
    }
  } catch (cause) {
    return audit<RecipeErrorCode>(await headers(), "/receitas/favoritas", userId).fail({
      code: "FAVORITE_WRITE_FAILED", status: 500, cause,
      message: "Não foi possível atualizar suas favoritas. Tente novamente.",
    });
  }
  revalidatePath("/receitas", "layout");
  revalidatePath("/minhas-receitas", "layout");
  return null;
}
