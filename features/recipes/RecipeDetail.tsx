import { RecipeSchema } from "./RecipeSchema";
import { formatTime } from "@/features/recipes/validation";
import { Gallery } from "@/features/recipes/gallery";
import { photoPaths } from "@/features/recipes/photos";
import { FavoriteButton } from "./FavoriteButton";
import Link from "next/link";
import { ArrowLeft, Pencil } from "lucide-react";
import { recipeIdFromSegment, recipePath, recipeSegment } from "./recipe-path";
import { notFound, permanentRedirect, redirect } from "next/navigation";
import { headers } from "next/headers";
import type { RecipeErrorCode } from "@/features/recipes/types/recipe-error";
import { audit } from "@/lib/observability";
import { findRecipe } from "./server/recipe-queries";
import { requireUser } from "@/features/auth/session";
import { Editor } from "./editor";
import { DeleteRecipe } from "./components/DeleteRecipe";
import { getCovers } from "@/features/recipes/covers";
import { Stats, panel, primary } from "@/features/recipes/ui";

export async function RecipeDetail({ params, searchParams, personal, guest = false }: { guest?: boolean; params: Promise<{ id: string }>; searchParams: Promise<{ editar?: string }>; personal: boolean }) {
  const authorId = guest && !personal ? null : (await requireUser("/receitas")).id;
  const { id: segment } = await params;
  const id = recipeIdFromSegment(segment);
  const recipe = await findRecipe(id, authorId, personal);
  if (!recipe) {
    if (authorId) await audit<RecipeErrorCode>(await headers(), "/receitas", authorId).access("RECIPE_READ", { code: "RECIPE_NOT_FOUND", status: 403 });
    notFound();
  }
  const editing = personal && (await searchParams).editar === "1";
  const path = recipePath(recipe, personal ? "/minhas-receitas" : guest ? "/receita" : "/receitas");
  if (guest && segment === id) permanentRedirect(path);
  if (segment !== recipeSegment(recipe)) redirect(editing ? path + "?editar=1" : path);

  const version = recipe.updatedAt.toISOString();
  const paths = photoPaths(recipe.imageUrl);
  const signed = await getCovers(recipe.authorId, paths);
  const photos = paths.map(path => signed.get(path) ?? "");
  const category = recipe.categories[0]?.name;
  const ingredients = recipe.ingredients.map(row => ({
    name: row.ingredient.name, quantity: row.quantity?.toString().replace(".", ",") ?? "", unit: row.unit ?? "",
  }));
  if (editing) return <Editor key={id + version} recipe={{
    id, version, onWeb: recipe.onWeb, isPublic: recipe.isPublic, title: recipe.title, category, photos,
    description: recipe.description ?? "", servings: recipe.servings, difficulty: recipe.difficulty,
    prepMinutes: recipe.prepMinutes, cookMinutes: recipe.cookMinutes, ingredients,
    steps: recipe.steps.map(step => step.instruction),
  }}/>;
  return <article className="mx-auto max-w-4xl space-y-6 wrap-anywhere">
    {guest && <RecipeSchema recipe={recipe} />}
    <Link className="inline-flex items-center gap-2 font-black text-accent" href={personal ? "/minhas-receitas" : guest ? "/" : "/receitas"}><ArrowLeft size={18}/>{personal ? "Minhas receitas" : "Explorar"}</Link>
    <div className={panel + " grid items-center gap-6 sm:grid-cols-[15rem_1fr]"}>
      <Gallery images={photos.filter(Boolean)}/>
      <div className="space-y-4">
        <p className="font-black text-accent">{category}</p>
        <h1 className="text-3xl font-black sm:text-4xl">{recipe.title}</h1>
        <p className="text-muted">Por {recipe.author.name}</p>
        <Stats recipe={recipe}/>
        {!guest && recipe.isPublic && recipe.status === "PUBLISHED" &&
          <FavoriteButton id={id} title={recipe.title} saved={recipe.favorites.length > 0}/>}
        <p className="text-muted">Preparo: {formatTime(recipe.prepMinutes)} · Cozimento: {formatTime(recipe.cookMinutes)}</p>
        <p className="whitespace-pre-line">{recipe.description}</p>
        {personal && <div className="flex flex-wrap gap-5">
          <Link className={primary} href={path + "?editar=1"}><Pencil size={17}/>Editar</Link>
          <DeleteRecipe id={id} version={version} title={recipe.title}/>
        </div>}
      </div>
    </div>
    <div className={panel + " grid gap-8 sm:grid-cols-[2fr_3fr]"}>
      <section><h2 className="mb-4 text-2xl font-black text-accent">Ingredientes</h2>
        <ul className="list-disc space-y-3 pl-5 marker:text-brand">{ingredients.map((item,i) => <li key={i}><strong className="text-accent">{item.quantity} {item.quantity && item.unit !== item.quantity ? item.unit : ""}</strong> {item.name}</li>)}</ul>
      </section>
      <section><h2 className="mb-4 text-2xl font-black text-accent">Modo de preparo</h2>
        <ol className="list-decimal space-y-5 pl-5 marker:font-black marker:text-brand">{recipe.steps.map(step => <li key={step.position} className="whitespace-pre-line">{step.instruction}</li>)}</ol>
      </section>
    </div>
  </article>;
}
