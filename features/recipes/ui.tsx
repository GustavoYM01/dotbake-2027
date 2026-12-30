import Image from "next/image";
import { ChefHat, Clock3, UsersRound } from "lucide-react";
import { difficulties, formatTime } from "./validation";

export const primary = "inline-flex cursor-pointer items-center justify-center gap-2 rounded-control bg-brand px-5 py-3 font-black text-white hover:bg-brand-dark disabled:opacity-60";
export const secondary = "inline-flex cursor-pointer items-center justify-center gap-2 rounded-control border border-field bg-white px-4 py-2 font-extrabold text-accent hover:bg-[#ffede0]";
export const panel = "rounded-3xl border border-[#f1daca] bg-cream p-5 shadow-card sm:p-8";

export function Cover({ src }: { src?: string }) {
  return src ? <Image unoptimized alt="" src={src} width={512} height={512} className="size-full object-cover"/> :
    <div className="grid size-full place-items-center bg-peach bg-[url(/bakery.svg)] bg-cover bg-center">
      <ChefHat size={76} strokeWidth={1.5} className="rounded-full bg-cream p-4 text-brand"/>
    </div>;
}

export function Stats({ recipe }: { recipe: {
  prepMinutes: number; cookMinutes: number; servings: number; difficulty: keyof typeof difficulties | null;
} }) {
  return <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm font-bold text-muted">
    <span className="flex items-center gap-1"><Clock3 size={16}/>{formatTime(recipe.prepMinutes + recipe.cookMinutes)}</span>
    <span className="flex items-center gap-1"><UsersRound size={16}/>{recipe.servings} {recipe.servings === 1 ? "porção" : "porções"}</span>
    {recipe.difficulty && <span>{difficulties[recipe.difficulty]}</span>}
  </div>;
}
