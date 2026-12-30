import { photoPaths } from "@/features/recipes/photos";
import Link from "next/link";
import { Pencil, Plus } from "lucide-react";
import { requireUser } from "@/features/profile/session";
import { prisma } from "@/lib/prisma";
import { getCovers } from "@/features/recipes/covers";
import { Cover, Stats, primary } from "@/features/recipes/ui";
import { RecipeSearch } from "@/features/recipes/recipe-search";
import { DeleteRecipe } from "@/features/recipes/editor";

export default async function Recipes({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { id: authorId } = await requireUser("/receitas");
  const { q } = await searchParams;
  const query = typeof q === "string" ? q.trim().slice(0, 120) : "";
  const recipes = await prisma.recipe.findMany({
    where: { authorId },
    orderBy: { updatedAt: "desc" },
    select: {
      id: true, title: true, imageUrl: true, updatedAt: true,
      prepMinutes: true, cookMinutes: true, servings: true, difficulty: true,
      categories: { select: { name: true }, take: 1 },
    },
  });
  const covers = await getCovers(authorId, recipes.map(r => photoPaths(r.imageUrl)[0]));
  return <>
    <section className="flex flex-wrap items-center justify-between gap-5 rounded-[28px] bg-peach bg-[url(/bakery.svg)] bg-cover bg-center p-7 sm:p-10">
      <div>
        <h1 className="text-3xl font-black tracking-tight sm:text-4xl">Minhas receitas</h1>
        <p className="mt-2">Seu livro de receitas, do seu jeito.</p>
      </div>
      <Link href="/receitas/nova" className={primary}><Plus size={20}/>Nova receita</Link>
    </section>
    <RecipeSearch key={authorId + ":" + query} initialQuery={query} cards={recipes.map(r => ({
      id: r.id,
      title: r.title,
      card: <article key={r.id} className="flex min-w-0 flex-col overflow-hidden rounded-3xl border border-field bg-cream shadow-card">
        <Link prefetch={false} href={"/receitas/" + r.id} className="group flex-1">
          <div className="aspect-[16/10]"><Cover src={covers.get(photoPaths(r.imageUrl)[0])}/></div>
          <div className="p-5">
            <span className="text-sm font-black text-accent">{r.categories[0]?.name}</span>
            <h2 className="my-2 text-2xl font-black wrap-anywhere group-hover:underline">{r.title}</h2>
            <Stats recipe={r}/>
          </div>
        </Link>
        <div className="mx-5 flex items-center justify-between border-t border-field py-3">
          <Link prefetch={false} href={"/receitas/" + r.id + "?editar=1"} className="flex items-center gap-2 font-black text-accent"><Pencil size={16}/>Editar</Link>
          <DeleteRecipe id={r.id} version={r.updatedAt.toISOString()} title={r.title}/>
        </div>
      </article>,
    }))}/>
  </>;
}
