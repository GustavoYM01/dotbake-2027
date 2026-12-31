import type { z } from "zod";
import type { recipeSchema } from "../validation";

type RecipeInput = z.output<typeof recipeSchema>;

export function recipeData(
  { ingredients, steps, category, visibility, ...fields }: RecipeInput,
  imageUrl: string | null,
  wasPublic: boolean,
) {
  const isPublic = visibility !== "private";
  const slug = category.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  return {
    ...fields, imageUrl,
    isPublic, onWeb: visibility === "web",
    status: isPublic ? "PUBLISHED" as const : "DRAFT" as const,
    publishedAt: isPublic ? (wasPublic ? undefined : new Date()) : null,
    categories: { connectOrCreate: { where: { slug }, create: { slug, name: category } } },
    ingredients: { create: ingredients.map(({ name, quantity, unit }, position) => ({
      position: position + 1, quantity, unit, ingredient: { connectOrCreate: { where: { name }, create: { name } } },
    })) },
    steps: { create: steps.map((instruction, position) => ({ instruction, position: position + 1 })) },
  };
}
