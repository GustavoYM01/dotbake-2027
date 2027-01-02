"use client";

import { recipePath } from "./recipe-path";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { useRecipeSubmit } from "./useHooks/use-recipe-submit";
import type { RecipeDraft } from "./types/editor";
import { RecipeInfo } from "./components/RecipeInfo";
import { Ingredients } from "./components/Ingredients";
import { Steps } from "./components/Steps";
import { input } from "./components/field-styles";
import { panel, primary, secondary } from "./ui";

export function Editor({ recipe }: { recipe?: RecipeDraft }) {
  const { busy, submit, clearError } = useRecipeSubmit();
  const back = recipe ? recipePath(recipe, "/minhas-receitas") : "/minhas-receitas";

  return <form noValidate onSubmit={submit} onInput={clearError} className="mx-auto max-w-4xl space-y-6 font-extrabold">
    <Link href={back} className="inline-flex items-center gap-2 text-accent"><ArrowLeft size={18}/>Voltar</Link>
    <h1 className="text-3xl font-black sm:text-4xl">{recipe ? "Editar receita" : "Nova receita"}</h1>
    {recipe && <>
      <input type="hidden" name="id" value={recipe.id}/>
      <input type="hidden" name="version" value={recipe.version}/>
    </>}
    <RecipeInfo recipe={recipe}/>
    <Ingredients ingredients={recipe?.ingredients}/>
    <Steps steps={recipe?.steps}/>
    <section className={panel}>
      <label className="block">Visibilidade
        <select className={input + " recipe-select"} name="visibility" defaultValue={recipe?.onWeb ? "web" : recipe?.isPublic ? "public" : "private"}>
          <option value="private">Privada</option>
          <option value="public">Comunidade (com login)</option>
          <option value="web">Pública na web</option>
        </select>
      </label>
      <p className="mt-2 text-sm font-semibold text-muted">Só você vê as privadas. Na comunidade, é preciso entrar para ver. Na web, qualquer pessoa poderá ver a receita, seu nome e as fotos, inclusive em buscadores.</p>
    </section>
    <div className="flex flex-wrap justify-end gap-3">
      <Link className={secondary} href={back}>Cancelar</Link>
      <button className={primary} disabled={busy}>{busy ? "Salvando…" : recipe ? "Salvar alterações" : "Salvar receita"}</button>
    </div>
  </form>;
}
