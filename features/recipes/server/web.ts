import "server-only";
import { recipePath, type RecipeIdentity } from "../recipe-path";

export const site = "https://www.dotbake.com.br";
export const recipeUrl = (recipe: RecipeIdentity) => site + recipePath(recipe, "/receita");
export const imageUrl = (id: string) => site + "/receita/" + encodeURIComponent(id) + "/foto";
