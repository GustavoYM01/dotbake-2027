import { RecipeList } from "@/features/recipes/RecipeList";

export const metadata = { title: "Favoritas | .bake" };

export default function Page(props: { searchParams: Promise<{ q?: string }> }) {
  return <RecipeList {...props} personal={false} favoritesOnly/>;
}
