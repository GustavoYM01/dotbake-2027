import { RecipeList } from "@/features/recipes/RecipeList";

export default function Page(props: { searchParams: Promise<{ q?: string }> }) {
  return <RecipeList {...props} personal={false}/>;
}
