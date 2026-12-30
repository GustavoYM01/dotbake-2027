import { photoPaths } from "./photos";
import { headers } from "next/headers";
import type { RecipeErrorCode } from "@/features/recipes/types/recipe-error";
import { audit } from "@/lib/observability";
import { coverUrls } from "@/services/storage/recipes";

export async function getCovers(authorId: string, paths: (string | null)[]) {
  try { return await coverUrls(authorId, paths); }
  catch (error) {
    await audit<RecipeErrorCode>(await headers(), "/receitas", authorId).error({ code: "COVER_READ_FAILED", status: 502, cause: error });
    return new Map<string, string>();
  }
}

export async function coversByAuthor(recipes: { authorId: string; imageUrl: string | null }[]) {
  const byAuthor = new Map<string, string[]>();
  for (const recipe of recipes) {
    const path = photoPaths(recipe.imageUrl)[0];
    if (!path) continue;
    const paths = byAuthor.get(recipe.authorId) ?? [];
    paths.push(path);
    byAuthor.set(recipe.authorId, paths);
  }
  return new Map(await Promise.all(Array.from(byAuthor, async ([owner, paths]) =>
    [owner, await getCovers(owner, paths)] as const)));
}
