import type { MetadataRoute } from "next";
import { io } from "next/cache";
import { prisma } from "@/lib/prisma";
import { webVisibility } from "@/features/recipes/server/recipe-queries";
import { recipeUrl, site } from "@/features/recipes/server/web";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await io();
  const recipes = await prisma.recipe.findMany({
    where: webVisibility, select: { id: true, title: true, updatedAt: true },
  });
  return [{ url: site }, ...recipes.map(recipe => ({
    url: recipeUrl(recipe), lastModified: recipe.updatedAt,
  }))];
}
