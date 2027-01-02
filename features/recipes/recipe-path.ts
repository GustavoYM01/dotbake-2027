export interface RecipeIdentity {
  id: string;
  title: string;
}

export function recipeSegment({ id, title }: RecipeIdentity) {
  const slug = title.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase()
    .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  return `${slug || "receita"}-${id}`;
}

export type RecipeBase = "/receita" | "/receitas" | "/minhas-receitas";

export function recipePath(recipe: RecipeIdentity, base: RecipeBase) {
  return base + "/" + recipeSegment(recipe);
}

// CUIDs não contêm hífens. Links antigos trazem apenas o ID.
export function recipeIdFromSegment(segment: string) {
  return segment.slice(segment.lastIndexOf("-") + 1);
}
