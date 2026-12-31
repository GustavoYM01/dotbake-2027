import { photoPaths } from "@/features/recipes/photos";
import Link from "next/link";
import { Plus } from "lucide-react";
import { requireUser } from "@/features/auth/session";
import { listRecipes } from "./server/recipe-queries";
import { coversByAuthor } from "@/features/recipes/covers";
import { primary } from "@/features/recipes/ui";
import { RecipeSearch } from "@/features/recipes/recipe-search";
import { RecipeCard } from "./components/RecipeCard";

export async function RecipeList({ searchParams, personal, favoritesOnly = false, guest = false }: { guest?: boolean; favoritesOnly?: boolean; searchParams: Promise<{ q?: string }>; personal: boolean }) {
  const authorId = guest && !personal && !favoritesOnly ? null : (await requireUser("/receitas")).id;
  const { q } = await searchParams;
  const query = typeof q === "string" ? q.trim().slice(0, 120) : "";
  const recipes = await listRecipes(authorId, personal, favoritesOnly);
  const base = personal ? "/minhas-receitas" : guest ? "/receita" : "/receitas";
  const covers = await coversByAuthor(recipes);

  return <>
    <section className="flex flex-wrap items-center justify-between gap-5 rounded-[28px] bg-peach bg-[url(/bakery.svg)] bg-cover bg-center p-7 sm:p-10">
      <div>
        <h1 className="text-3xl font-black tracking-tight sm:text-4xl">{guest ? "Receitas da comunidade" : favoritesOnly ? "Minhas favoritas" : personal ? "Minhas receitas" : "Explorar receitas"}</h1>
        <p className="mt-2">{guest ? "Encontre uma receita, confira os ingredientes e siga o passo a passo." : favoritesOnly ? "As receitas que você salvou para fazer depois." : personal ? "Seu livro de receitas, do seu jeito." : "Descubra o que a comunidade compartilhou."}</p>
      </div>
      {!guest && <Link href="/receitas/nova" className={primary}><Plus size={20}/>Nova receita</Link>}
    </section>
    <RecipeSearch guest={guest} favoritesOnly={favoritesOnly} personal={personal} key={(favoritesOnly ? "favorites" : base) + authorId + ":" + query} initialQuery={query} cards={recipes.map(r => ({
      id: r.id,
      title: r.title,
      category: r.categories[0]?.name,
      difficulty: r.difficulty,
      card: <RecipeCard key={r.id} recipe={r} base={base} cover={covers.get(r.authorId)?.get(photoPaths(r.imageUrl)[0])}/>,
    }))}/>
  </>;
}
