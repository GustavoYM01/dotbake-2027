import type { RecipeDraft } from "../types/editor";
import { ListChecks, Plus, X } from "lucide-react";
import { useRows } from "../useHooks/use-rows";
import { panel, secondary } from "../ui";
import { input, heading } from "./field-styles";

export function Steps({ steps: initial }: { steps?: RecipeDraft["steps"] }) {
  const steps = useRows(initial ?? [""], "");
  return (
    <section className={panel}>
      <h2 className={heading}><ListChecks/>Modo de preparo</h2>
      {steps.rows.map(({ key, value }, i) => <div key={key} className="mb-4 flex items-start gap-2">
        <span className="mt-3 grid size-8 shrink-0 place-items-center rounded-full bg-peach text-accent">{i+1}</span>
        <textarea className={input} name="step" required maxLength={1500} defaultValue={value} aria-label={"Passo " + (i+1)} placeholder="Descreva esta etapa…"/>
        <button className="mt-2 cursor-pointer p-2 text-accent disabled:invisible" type="button" aria-label="Remover etapa" disabled={steps.rows.length === 1} onClick={() => steps.remove(key)}><X size={18}/></button>
      </div>)}
      <button className={secondary} type="button" disabled={steps.rows.length >= 60} onClick={steps.add}><Plus size={17}/>Adicionar etapa</button>
    </section>
  );
}
