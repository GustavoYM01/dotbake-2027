"use client";

import Link from "next/link";
import { useRef, useState, type SubmitEvent } from "react";
import { ArrowLeft, ListChecks, Plus, Trash2, Utensils, X } from "lucide-react";
import { toast } from "react-toastify";
import { changeRecipe } from "./actions";
import { categories, difficulties, measures } from "./validation";
import { PhotoPicker } from "./gallery";
import { panel, primary, secondary } from "./ui";

const input = "mt-1 block w-full min-w-0 rounded-control border border-field bg-white px-3 py-3 font-semibold outline-none focus:border-focus focus:ring-2 focus:ring-peach";
const heading = "mb-5 flex items-center gap-2 text-xl font-black text-accent";
type Ingredient = { name: string; quantity: string; unit: string };
type Initial = {
  isPublic: boolean;
  id: string; version: string; title: string; description: string; category?: string;
  difficulty: string | null; servings: number; prepMinutes: number; cookMinutes: number;
  ingredients: Ingredient[]; steps: string[]; photos: string[];
};

function useRecipeSubmit() {
  const [busy, setBusy] = useState(false);
  async function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = new FormData(event.currentTarget);
    setBusy(true);
    try {
      const result = await changeRecipe(form);
      if (result.error !== undefined) {
        toast.error(result.error);
        setBusy(false);
        return;
      }
      // Descarte o editor após salvar, inclusive quando a rota for reutilizada.
      window.location.replace(result.url);
    } catch {
      toast.error("Não foi possível concluir. Tente novamente.");
      setBusy(false);
    }
  }
  return { busy, submit };
}

export function DeleteRecipe({ id, version, title }: Pick<Initial, "id" | "version" | "title">) {
  const { busy, submit } = useRecipeSubmit();
  const dialog = useRef<HTMLDialogElement>(null);
  return <>
    <button type="button" className="flex cursor-pointer items-center gap-2 py-2 text-muted hover:text-brand" onClick={() => dialog.current?.showModal()}><Trash2 size={17}/>Excluir</button>
    <dialog ref={dialog} aria-label="Excluir receita" className="m-auto w-[90%] max-w-sm rounded-3xl bg-cream p-6 text-cocoa backdrop:bg-black/40">
      <form onSubmit={submit}>
        <input type="hidden" name="id" value={id}/>
        <input type="hidden" name="version" value={version}/>
        <input type="hidden" name="intent" value="delete"/>
        <h2 className="text-xl font-black">Excluir receita?</h2>
        <p className="my-4 wrap-anywhere">“{title}” será excluída definitivamente.</p>
        <div className="flex flex-wrap justify-end gap-2">
          <button className={secondary} type="button" disabled={busy} onClick={() => dialog.current?.close()}>Cancelar</button>
          <button className={primary} disabled={busy}>{busy ? "Excluindo…" : "Excluir"}</button>
        </div>
      </form>
    </dialog>
  </>;
}

function useRows<T>(initial: T[], empty: T) {
  const next = useRef(initial.length);
  const [rows, setRows] = useState(() => initial.map((value, key) => ({ key, value })));
  function add() {
    const key = next.current++;
    setRows(old => [...old, { key, value: empty }]);
  }
  return { rows, add, remove: (key: number) => setRows(old => old.filter(row => row.key !== key)) };
}

const group = "mt-1 flex min-w-0 items-center overflow-hidden rounded-control border border-field bg-white focus-within:border-focus focus-within:ring-2 focus-within:ring-peach";
const amount = "w-0 min-w-0 flex-1 px-3 py-3 font-semibold outline-none";
const suffix = "recipe-select shrink-0 border-l border-field bg-cream px-2 text-sm font-black";

function Duration({ name, label, value }: { name: string; label: string; value?: number }) {
  const hours = !!value && value % 60 === 0;
  const [unit, setUnit] = useState(hours ? "h" : "min");
  const [number, setNumber] = useState(String(hours ? value / 60 : value ?? ""));
  return <div className="min-w-0">
    <label htmlFor={name}>{label}</label>
    <div className={group}>
      <input className={amount} id={name} name={name} type="number" required
        min={name === "prepMinutes" ? (unit === "h" ? 1/60 : 1) : 0}
        max={unit === "h" ? 168 : 10080} step={unit === "h" ? "any" : 1}
        value={number} onChange={e => setNumber(e.target.value)}/>
      <select name={name + "Unit"} aria-label={"Unidade de " + label} className={suffix}
        value={unit} onChange={e => {
          const next = e.target.value;
          if (number) {
            const converted = next === "h" ? Number(number) / 60 : Number(number) * 60;
            setNumber(String(Math.abs(converted - Math.round(converted)) < 1e-8
              ? Math.round(converted) : converted));
          }
          setUnit(next);
        }}>
        <option value="min">min</option><option value="h">h</option>
      </select>
    </div>
  </div>;
}

function Quantity({ value }: { value: Ingredient }) {
  const unit = value.unit && !Number(value.unit) ? value.unit : "un";
  const legacy = !measures.some(item => item === unit);
  return <div className={group}>
    <input className={amount} name="quantity" inputMode="decimal" aria-label="Quantidade"
      placeholder="Qtd." maxLength={13} pattern="[0-9]{1,8}([.,][0-9]{1,4})?" defaultValue={value.quantity}/>
    <select className={suffix + " max-w-24"} name="unit" aria-label="Unidade do ingrediente" defaultValue={unit}>
      {legacy && <option>{unit}</option>}
      <option value="un">un</option>
      <optgroup label="Peso"><option>g</option><option>kg</option></optgroup>
      <optgroup label="Volume"><option>L</option><option>ml</option></optgroup>
    </select>
  </div>;
}

const blank = { name: "", quantity: "", unit: "" };

export function Editor({ recipe }: { recipe?: Initial }) {
  const ingredients = useRows(recipe?.ingredients ?? [blank], blank);
  const steps = useRows(recipe?.steps ?? [""], "");
  const { busy, submit } = useRecipeSubmit();
  const back = recipe ? "/minhas-receitas/" + recipe.id : "/minhas-receitas";

  return <form onSubmit={submit} className="mx-auto max-w-4xl space-y-6 font-extrabold">
    <Link href={back} className="inline-flex items-center gap-2 text-accent"><ArrowLeft size={18}/>Voltar</Link>
    <h1 className="text-3xl font-black sm:text-4xl">{recipe ? "Editar receita" : "Nova receita"}</h1>
    {recipe && <>
      <input type="hidden" name="id" value={recipe.id}/>
      <input type="hidden" name="version" value={recipe.version}/>
    </>}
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
    <section className={panel}>
      <h2 className={heading}><Utensils size={21}/>Ingredientes</h2>
      {ingredients.rows.map(({ key, value }, i) => <div key={key} className="mb-4 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 sm:grid-cols-[minmax(0,3fr)_minmax(0,2fr)_auto]">
        <input className={input + " col-span-2 sm:col-span-1"} name="ingredient" required maxLength={120} aria-label={"Ingrediente " + (i+1)} placeholder="Ingrediente" defaultValue={value.name}/>
        <Quantity value={value}/>
        <button type="button" className="cursor-pointer p-2 text-accent disabled:invisible" aria-label="Remover ingrediente" disabled={ingredients.rows.length === 1} onClick={() => ingredients.remove(key)}><X size={18}/></button>
      </div>)}
      <button className={secondary} type="button" disabled={ingredients.rows.length >= 80} onClick={ingredients.add}><Plus size={17}/>Adicionar ingrediente</button>
    </section>
    <section className={panel}>
      <h2 className={heading}><ListChecks/>Modo de preparo</h2>
      {steps.rows.map(({ key, value }, i) => <div key={key} className="mb-4 flex items-start gap-2">
        <span className="mt-3 grid size-8 shrink-0 place-items-center rounded-full bg-peach text-accent">{i+1}</span>
        <textarea className={input} name="step" required maxLength={1500} defaultValue={value} aria-label={"Passo " + (i+1)} placeholder="Descreva esta etapa…"/>
        <button className="mt-2 cursor-pointer p-2 text-accent disabled:invisible" type="button" aria-label="Remover etapa" disabled={steps.rows.length === 1} onClick={() => steps.remove(key)}><X size={18}/></button>
      </div>)}
      <button className={secondary} type="button" disabled={steps.rows.length >= 60} onClick={steps.add}><Plus size={17}/>Adicionar etapa</button>
    </section>
    <section className={panel}>
      <label className="block">Visibilidade
        <select className={input + " recipe-select"} name="visibility" defaultValue={recipe?.isPublic ? "public" : "private"}>
          <option value="private">Privada</option>
          <option value="public">Pública</option>
        </select>
      </label>
      <p className="mt-2 text-sm font-semibold text-muted">Só você vê as privadas. As públicas aparecem em Explorar com seu nome e as fotos da receita para todas as pessoas conectadas.</p>
    </section>
    <div className="flex flex-wrap justify-end gap-3">
      <Link className={secondary} href={back}>Cancelar</Link>
      <button className={primary} disabled={busy}>{busy ? "Salvando…" : recipe ? "Salvar alterações" : "Salvar receita"}</button>
    </div>
  </form>;
}
