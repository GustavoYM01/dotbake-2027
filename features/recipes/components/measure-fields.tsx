import { useState } from "react";
import type { Ingredient } from "../types/editor";
import { measures } from "../validation";

const group = "mt-1 flex min-w-0 items-center overflow-hidden rounded-control border border-field bg-white focus-within:border-focus focus-within:ring-2 focus-within:ring-peach";
const amount = "w-0 min-w-0 flex-1 px-3 py-3 font-semibold outline-none";
const suffix = "recipe-select shrink-0 border-l border-field bg-cream px-2 text-sm font-black";

export function Duration({ name, label, value }: { name: string; label: string; value?: number }) {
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

export function Quantity({ value }: { value: Ingredient }) {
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
