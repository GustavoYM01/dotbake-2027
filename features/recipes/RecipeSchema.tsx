import type { findRecipe } from "./server/recipe-queries";
import { imageUrl, recipeUrl } from "./server/web";

type Recipe = NonNullable<Awaited<ReturnType<typeof findRecipe>>>;

export function RecipeSchema({ recipe }: { recipe: Recipe }) {
  const data = {
    "@context": "https://schema.org", "@type": "Recipe",
    name: recipe.title, url: recipeUrl(recipe.id), description: recipe.description || undefined,
    author: { "@type": "Person", name: recipe.author.name },
    image: recipe.imageUrl ? [imageUrl(recipe.id)] : undefined,
    datePublished: recipe.publishedAt?.toISOString(),
    recipeCategory: recipe.categories[0]?.name,
    recipeYield: String(recipe.servings),
    prepTime: `PT${recipe.prepMinutes}M`, cookTime: `PT${recipe.cookMinutes}M`,
    totalTime: `PT${recipe.prepMinutes + recipe.cookMinutes}M`,
    recipeIngredient: recipe.ingredients.map(row =>
      [row.quantity?.toString(), row.quantity && row.unit, row.ingredient.name].filter(Boolean).join(" ")),
    recipeInstructions: recipe.steps.map(step => ({ "@type": "HowToStep", text: step.instruction })),
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{
    __html: JSON.stringify(data).replace(/</g, "\\u003c"),
  }} />;
}
