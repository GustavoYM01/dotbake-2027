import { io } from "next/cache";
import { notFound } from "next/navigation";
import { recipeIdFromSegment } from "@/features/recipes/recipe-path";
import { RecipeDetail } from "@/features/recipes/RecipeDetail";
import { findRecipe } from "@/features/recipes/server/recipe-queries";
import { imageUrl, recipeUrl } from "@/features/recipes/server/web";

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ editar?: string }> };

export async function generateMetadata({ params }: Props) {
  await io();
  const { id: segment } = await params;
  const recipe = await findRecipe(recipeIdFromSegment(segment), null, false);
  if (!recipe) notFound();
  const title = recipe.title + " | DotBake";
  const description = recipe.description?.slice(0, 160) || `Aprenda a preparar ${recipe.title} com a receita de ${recipe.author.name}. Confira os ingredientes e o passo a passo.`;
  const url = recipeUrl(recipe);
  return {
    title, description, alternates: { canonical: url },
    openGraph: { title, description, url, siteName: "DotBake", locale: "pt_BR",
      images: recipe.imageUrl ? [imageUrl(recipe.id)] : [] },
  };
}

export default async function Page(props: Props) {
  await io();
  return <RecipeDetail {...props} guest personal={false} />;
}
