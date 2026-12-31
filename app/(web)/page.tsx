import { redirect } from "next/navigation";
import { io } from "next/cache";
import { currentName } from "@/features/auth/actions";
import { RecipeList } from "@/features/recipes/RecipeList";
import { site } from "@/features/recipes/server/web";

const title = "DotBake | Receitas com ingredientes e modo de preparo";
const description = "Explore receitas da comunidade DotBake. Busque por nome, categoria ou dificuldade e confira porções, tempo de preparo e instruções passo a passo.";
export const metadata = {
  title, description, alternates: { canonical: site },
  openGraph: { title, description, url: site, siteName: "DotBake", locale: "pt_BR" },
};

export default async function Home(props: { searchParams: Promise<{ q?: string }> }) {
  await io();
  if (await currentName()) redirect("/receitas");
  return <RecipeList {...props} personal={false} guest />;
}
