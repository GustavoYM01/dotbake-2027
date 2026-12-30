import { headers } from "next/headers";
import { audit } from "@/lib/observability";
import { coverUrls } from "@/services/storage/recipes";

export async function getCovers(authorId: string, paths: (string | null)[]) {
  try { return await coverUrls(authorId, paths); }
  catch (error) {
    await audit(await headers(), "/receitas", authorId).error("COVER_READ_FAILED", 502, error);
    return new Map<string, string>();
  }
}
