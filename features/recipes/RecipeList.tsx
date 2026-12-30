import { photoPaths } from "@/features/recipes/photos";
import { FavoriteButton } from "./FavoriteButton";
import Link from "next/link";
import { Pencil, Plus } from "lucide-react";
import { requireUser } from "@/features/profile/session";
import { prisma } from "@/lib/prisma";
import { getCovers } from "@/features/recipes/covers";
import { Cover, Stats, primary } from "@/features/recipes/ui";
import { RecipeSearch } from "@/features/recipes/recipe-search";
import { DeleteRecipe } from "@/features/recipes/editor";

export async function RecipeList({ searchParams, personal, favoritesOnly = false }: { favoritesOnly?: boolean; searchParams: Promise<{ q?: string }>; personal: boolean }) {
  const { id: authorId } = await requireUser("/receitas");
  const { q } = await searchParams;
  const query = typeof q === "string" ? q.trim().slice(0, 120) : "";
  const recipes = await prisma.recipe.findMany({
    where: personal ? { authorId } : {
      isPublic: true, status: "PUBLISHED",
      ...(favoritesOnly && { favorites: { some: { userId: authorId } } }),
    },
    orderBy: { createdAt: "desc" },
    select: {
      favorites: { where: { userId: authorId }, select: { recipeId: true } },
      author: { select: { name: true } }, authorId: true, isPublic: true, status: true,
      id: true, title: true, imageUrl: true, updatedAt: true,
      prepMinutes: true, cookMinutes: true, servings: true, difficulty: true,
      categories: { select: { name: true }, take: 1 },
    },
  });
  const base = personal ? "/minhas-receitas" : "/receitas";
  const byAuthor = new Map<string, string[]>();
  for (const recipe of recipes) {
    const path = photoPaths(recipe.imageUrl)[0];
    if (!path) continue;
    const paths = byAuthor.get(recipe.authorId) ?? [];
    paths.push(path);
    byAuthor.set(recipe.authorId, paths);
  }
  const covers = new Map(await Promise.all(Array.from(byAuthor, async ([owner, paths]) =>
    [owner, await getCovers(owner, paths)] as const)));

  return <>
    <section className="flex flex-wrap items-center justify-between gap-5 rounded-[28px] bg-peach bg-[url(/bakery.svg)] bg-cover bg-center p-7 sm:p-10">
      <div>
        <h1 className="text-3xl font-black tracking-tight sm:text-4xl">{favoritesOnly ? "Minhas favoritas" : personal ? "Minhas receitas" : "Explorar receitas"}</h1>
        <p className="mt-2">{favoritesOnly ? "As receitas que você salvou para fazer depois." : personal ? "Seu livro de receitas, do seu jeito." : "Descubra o que a comunidade compartilhou."}</p>
      </div>
      <Link href="/receitas/nova" className={primary}><Plus size={20}/>Nova receita</Link>
    </section>
    <RecipeSearch favoritesOnly={favoritesOnly} personal={personal} key={(favoritesOnly ? "favorites" : base) + authorId + ":" + query} initialQuery={query} cards={recipes.map(r => ({
      id: r.id,
      title: r.title,
      category: r.categories[0]?.name,
      difficulty: r.difficulty,
      minutes: r.prepMinutes + r.cookMinutes,
      card: <article key={r.id} className="relative flex min-w-0 flex-col overflow-hidden rounded-3xl border border-field bg-cream shadow-card">
        <Link prefetch={false} href={base + "/" + r.id} className="group flex-1">
          <div className="aspect-[16/10]"><Cover src={covers.get(r.authorId)?.get(photoPaths(r.imageUrl)[0])}/></div>
          <div className="p-5">
            <span className="text-sm font-black text-accent">{r.categories[0]?.name}</span>
            <h2 className="my-2 text-2xl font-black wrap-anywhere group-hover:underline">{r.title}</h2>
            <p className="mb-3 truncate text-sm text-muted">Por {r.author.name}</p>
            <Stats recipe={r}/>
          </div>
        </Link>
        {r.isPublic && r.status === "PUBLISHED" &&
          <FavoriteButton compact id={r.id} title={r.title} saved={r.favorites.length > 0}/>}
        {personal && <div className="mx-5 flex items-center justify-between border-t border-field py-3">
          <Link prefetch={false} href={base + "/" + r.id + "?editar=1"} className="flex items-center gap-2 font-black text-accent"><Pencil size={16}/>Editar</Link>
          <span className="text-xs text-muted">{r.isPublic ? "Pública" : "Privada"}</span>
          <DeleteRecipe id={r.id} version={r.updatedAt.toISOString()} title={r.title}/>
        </div>}
      </article>,
    }))}/>
  </>;
}
