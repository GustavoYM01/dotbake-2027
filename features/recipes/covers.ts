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
