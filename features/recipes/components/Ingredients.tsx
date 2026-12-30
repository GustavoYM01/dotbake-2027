import type { RecipeDraft } from "../types/editor";
import { Plus, Utensils, X } from "lucide-react";
import { useRows } from "../useHooks/use-rows";
import { panel, secondary } from "../ui";
import { input, heading } from "./field-styles";
import { Quantity } from "./measure-fields";

const blank = { name: "", quantity: "", unit: "" };

export function Ingredients({ ingredients: initial }: { ingredients?: RecipeDraft["ingredients"] }) {
  const ingredients = useRows(initial ?? [blank], blank);
  return (
    <section className={panel}>
      <h2 className={heading}><Utensils size={21}/>Ingredientes</h2>
      {ingredients.rows.map(({ key, value }, i) => <div key={key} className="mb-4 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 sm:grid-cols-[minmax(0,3fr)_minmax(0,2fr)_auto]">
        <input className={input + " col-span-2 sm:col-span-1"} name="ingredient" required maxLength={120} aria-label={"Ingrediente " + (i+1)} placeholder="Ingrediente" defaultValue={value.name}/>
        <Quantity value={value}/>
        <button type="button" className="cursor-pointer p-2 text-accent disabled:invisible" aria-label="Remover ingrediente" disabled={ingredients.rows.length === 1} onClick={() => ingredients.remove(key)}><X size={18}/></button>
      </div>)}
      <button className={secondary} type="button" disabled={ingredients.rows.length >= 80} onClick={ingredients.add}><Plus size={17}/>Adicionar ingrediente</button>
    </section>
  );
}
