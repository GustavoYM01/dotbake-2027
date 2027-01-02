import Link from "next/link";
import { recipePath, type RecipeBase } from "../recipe-path";
import { Pencil } from "lucide-react";
import type { listRecipes } from "../server/recipe-queries";
import { FavoriteButton } from "../FavoriteButton";
import { Cover, Stats } from "../ui";
import { DeleteRecipe } from "./DeleteRecipe";

interface RecipeCardProps {
  recipe: Awaited<ReturnType<typeof listRecipes>>[number];
  base: RecipeBase;
  cover?: string;
}

export function RecipeCard({ recipe: r, base, cover }: RecipeCardProps) {
  const href = recipePath(r, base);
  const personal = base === "/minhas-receitas";
  return <article className="relative flex min-w-0 flex-col overflow-hidden rounded-3xl border border-field bg-cream shadow-card">
    <Link prefetch={false} href={href} className="group flex-1">
      <div className="aspect-[16/10]"><Cover src={cover}/></div>
      <div className="p-5">
        <span className="text-sm font-black text-accent">{r.categories[0]?.name}</span>
        <h2 className="my-2 text-2xl font-black wrap-anywhere group-hover:underline">{r.title}</h2>
        <p className="mb-3 truncate text-sm text-muted">Por {r.author.name}</p>
        <Stats recipe={r}/>
      </div>
    </Link>
    {base !== "/receita" && r.isPublic && r.status === "PUBLISHED" &&
      <FavoriteButton compact id={r.id} title={r.title} saved={r.favorites.length > 0}/>}
    {personal && <div className="mx-5 flex items-center justify-between border-t border-field py-3">
      <Link prefetch={false} href={href + "?editar=1"} className="flex items-center gap-2 font-black text-accent"><Pencil size={16}/>Editar</Link>
      <span className="text-xs text-muted">{r.onWeb ? "Na web" : r.isPublic ? "Comunidade" : "Privada"}</span>
      <DeleteRecipe id={r.id} version={r.updatedAt.toISOString()} title={r.title}/>
    </div>}
  </article>;
}
