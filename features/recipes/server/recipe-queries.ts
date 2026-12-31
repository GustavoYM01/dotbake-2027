import { cache } from "react";
import { prisma } from "@/lib/prisma";

export const webVisibility = { isPublic: true, status: "PUBLISHED", onWeb: true } as const;

function visibility(authorId: string | null, personal: boolean) {
  if (!authorId) {
    if (personal) throw new Error("Sessão obrigatória");
    return webVisibility;
  }
  return personal ? { authorId } : { isPublic: true, status: "PUBLISHED" as const };
}

function viewerRelations(userId: string | null) {
  return {
    favorites: { where: userId ? { userId } : { OR: [] }, select: { recipeId: true } },
    author: { select: { name: true } },
  };
}

export function listRecipes(authorId: string | null, personal: boolean, favoritesOnly: boolean) {
  return prisma.recipe.findMany({
    where: {
      ...visibility(authorId, personal),
      ...(authorId && !personal && favoritesOnly && { favorites: { some: { userId: authorId } } }),
    },
    orderBy: { createdAt: "desc" },
    select: {
      ...viewerRelations(authorId),
      authorId: true, onWeb: true, isPublic: true, status: true,
      id: true, title: true, imageUrl: true, updatedAt: true,
      prepMinutes: true, cookMinutes: true, servings: true, difficulty: true,
      categories: { select: { name: true }, take: 1 },
    },
  });
}

export const findRecipe = cache(async (id: string, authorId: string | null, personal: boolean) => {
  return prisma.recipe.findFirst({
    where: { id, ...visibility(authorId, personal) },
    include: {
      ...viewerRelations(authorId),
      categories: true, steps: { orderBy: { position: "asc" } },
      ingredients: { orderBy: { position: "asc" }, include: { ingredient: true } },
    },
  });
});
