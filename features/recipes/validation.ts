import { z } from "zod";

export const difficulties = { EASY: "Fácil", MEDIUM: "Média", HARD: "Difícil" };
export const categories = ["Bolos", "Doces", "Pães", "Salgados", "Massas", "Bebidas", "Outros"] as const;

export const measures = ["un", "g", "kg", "L", "ml"] as const;

export function formatTime(minutes: number) {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (!hours) return minutes + " min";
  return hours + " h" + (rest ? " " + rest + " min" : "");
}

function minutes(form: FormData, name: string) {
  const unit = form.get(name + "Unit") ?? "min";
  const raw = form.get(name);
  if (typeof raw !== "string" || !/^\d+([.,]\d+)?$/.test(raw)) return NaN;
  const value = Number(raw.replace(",", "."));
  if (unit === "min") return value;
  if (unit !== "h") return NaN;
  const total = value * 60;
  return Math.abs(total - Math.round(total)) < 1e-8 ? Math.round(total) : NaN;
}

export const recipeSchema = z.object({
  title: z.string().trim().min(2).max(120),
  description: z.string().trim().max(600),
  servings: z.coerce.number().int().min(1).max(999),
  prepMinutes: z.coerce.number().int().min(1).max(10080),
  cookMinutes: z.coerce.number().int().min(0).max(10080),
  difficulty: z.enum(["EASY", "MEDIUM", "HARD"]),
  category: z.enum(categories),
  ingredients: z.array(z.object({
    name: z.string().trim().min(1).max(120),
    quantity: z.string().trim().regex(/^(?:\d{1,8}(?:[.,]\d{1,4})?)?$/)
      .transform(value => value ? value.replace(",", ".") : null)
      .refine(value => value === null || Number(value) > 0),
    unit: z.string().trim().max(40),
  })).min(1).max(80),
  steps: z.array(z.string().trim().min(1).max(1500)).min(1).max(60),
});

export function parseRecipe(form: FormData) {
  const amounts = form.getAll("quantity");
  const units = form.getAll("unit");
  return recipeSchema.safeParse({
    ...Object.fromEntries(form),
    prepMinutes: minutes(form, "prepMinutes"),
    cookMinutes: minutes(form, "cookMinutes"),
    ingredients: form.getAll("ingredient").map((name, i) => ({
      name, quantity: amounts[i], unit: units[i],
    })),
    steps: form.getAll("step"),
  });
}
