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
  visibility: z.enum(["private", "public", "web"]).default("private"),
  title: z.string("Informe o nome da receita.").trim().min(1, "Informe o nome da receita.")
    .min(2, "O nome da receita deve ter pelo menos 2 caracteres.").max(120, "Use até 120 caracteres no nome da receita."),
  description: z.string().trim().max(600, "Use até 600 caracteres na descrição.").default(""),
  servings: z.coerce.number("Informe o número de porções.").int("Informe um número inteiro de porções.")
    .min(1, "Informe pelo menos uma porção.").max(999, "Informe no máximo 999 porções."),
  prepMinutes: z.number("Informe o tempo de preparo.").int("O preparo deve corresponder a minutos inteiros.")
    .min(1, "O preparo deve durar pelo menos 1 minuto.").max(10080, "O preparo não pode ultrapassar 168 horas."),
  cookMinutes: z.number("Informe o tempo de cozimento. Use 0 se não houver.")
    .int("O cozimento deve corresponder a minutos inteiros.").min(0, "O tempo de cozimento não pode ser negativo.")
    .max(10080, "O cozimento não pode ultrapassar 168 horas."),
  difficulty: z.enum(["EASY", "MEDIUM", "HARD"], "Escolha a dificuldade."),
  category: z.enum(categories, "Escolha a categoria."),
  ingredients: z.array(z.object({
    name: z.string().trim().min(1, "Informe o nome do ingrediente.").max(120, "Use até 120 caracteres no ingrediente."),
    quantity: z.string().trim().regex(/^(?:\d{1,8}(?:[.,]\d{1,4})?)?$/, "Informe uma quantidade válida, como 1 ou 0,5.")
      .transform(value => value ? value.replace(",", ".") : null)
      .refine(value => value === null || Number(value) > 0, "A quantidade deve ser maior que zero."),
    unit: z.string("Escolha a unidade.").trim().max(40, "Unidade inválida."),
  })).min(1, "Adicione pelo menos um ingrediente.").max(80, "Use até 80 ingredientes."),
  steps: z.array(z.string().trim().min(1, "Descreva a etapa do modo de preparo.")
    .max(1500, "Use até 1500 caracteres por etapa.")).min(1, "Adicione uma etapa.").max(60, "Use até 60 etapas."),
}).refine(recipe => {
  if (recipe.visibility !== "web") return true;
  const text = [recipe.title, recipe.description, ...recipe.steps,
    ...recipe.ingredients.flatMap(item => [item.name, item.unit])]
    .join(" ").normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
  return !/\b(nicotina|tabaco|vape|alcool\w*|vinhos?|cervejas?|vod[kc]a|cachaca|pinga|rum|gim|gin|whisk\w*|uisque|tequila|licor\w*|conhaque|champanh\w*|espumante|caipirinha|aguardente|sake|saque)\b/.test(text);
}, { path: ["visibility"], message: "A publicação na web é reservada a receitas para todas as idades." });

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
