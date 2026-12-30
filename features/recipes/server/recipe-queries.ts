import { prisma } from "@/lib/prisma";

function visibility(authorId: string, personal: boolean) {
  return personal ? { authorId } : { isPublic: true, status: "PUBLISHED" as const };
}

function viewerRelations(userId: string) {
  return {
    favorites: { where: { userId }, select: { recipeId: true } },
    author: { select: { name: true } },
  };
}

export function listRecipes(authorId: string, personal: boolean, favoritesOnly: boolean) {
  return prisma.recipe.findMany({
    where: {
      ...visibility(authorId, personal),
      ...(!personal && favoritesOnly && { favorites: { some: { userId: authorId } } }),
    },
    orderBy: { createdAt: "desc" },
    select: {
      ...viewerRelations(authorId),
      authorId: true, isPublic: true, status: true,
      id: true, title: true, imageUrl: true, updatedAt: true,
      prepMinutes: true, cookMinutes: true, servings: true, difficulty: true,
      categories: { select: { name: true }, take: 1 },
    },
  });
}

export function findRecipe(id: string, authorId: string, personal: boolean) {
  return prisma.recipe.findFirst({
    where: { id, ...visibility(authorId, personal) },
    include: {
      ...viewerRelations(authorId),
      categories: true, steps: { orderBy: { position: "asc" } },
      ingredients: { orderBy: { position: "asc" }, include: { ingredient: true } },
    },
  });
}
