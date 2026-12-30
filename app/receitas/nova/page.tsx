import { requireUser } from "@/features/auth/session";
import { Editor } from "@/features/recipes/editor";

export default async function NewRecipe() {
  const user = await requireUser("/receitas");
  return <Editor key={user.id}/>;
}
