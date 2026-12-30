import { RecipeDetail } from "@/features/recipes/RecipeDetail";

export default function Page(props: { params: Promise<{ id: string }>; searchParams: Promise<{ editar?: string }> }) {
  return <RecipeDetail {...props} personal={false}/>;
}
