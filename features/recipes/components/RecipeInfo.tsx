import type { RecipeDraft } from "../types/editor";
import { categories, difficulties } from "../validation";
import { panel } from "../ui";
import { PhotoPicker } from "./PhotoPicker";
import { Duration } from "./measure-fields";
import { input } from "./field-styles";

export function RecipeInfo({ recipe }: { recipe?: RecipeDraft }) {
  return (
    <section className={panel}>
      <div className="grid gap-5 sm:grid-cols-[13rem_1fr]">
        <PhotoPicker saved={recipe?.photos ?? []}/>
        <div className="grid min-w-0 gap-4">
          <label>Nome da receita<input className={input} required minLength={2} maxLength={120} name="title" placeholder="Ex.: Bolo de cenoura" defaultValue={recipe?.title}/></label>
          <label>Descrição (opcional)<textarea className={input} rows={3} maxLength={600} name="description" placeholder="O que torna essa receita especial?" defaultValue={recipe?.description}/></label>
          <div className="grid grid-cols-1 gap-3 min-[400px]:grid-cols-2">
            <label>Categoria<select name="category" className={input + " recipe-select"} defaultValue={recipe?.category}>{categories.map(c => <option key={c}>{c}</option>)}</select></label>
            <label>Dificuldade<select name="difficulty" className={input + " recipe-select"} defaultValue={recipe?.difficulty ?? "EASY"}>{Object.entries(difficulties).map(([key, name]) => <option key={key} value={key}>{name}</option>)}</select></label>
          </div>
        </div>
      </div>
      <div className="mt-5 grid items-end gap-3 sm:grid-cols-3">
        <label>Porções<input className={input} type="number" name="servings" min="1" max="999" required defaultValue={recipe?.servings ?? 4}/></label>
        <Duration label="Preparo" name="prepMinutes" value={recipe?.prepMinutes}/>
        <Duration label="Cozimento" name="cookMinutes" value={recipe?.cookMinutes ?? 0}/>
      </div>
    </section>
  );
}
