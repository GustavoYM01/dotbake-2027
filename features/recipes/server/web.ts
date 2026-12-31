import "server-only";

export const site = "https://www.dotbake.com.br";
export const recipeUrl = (id: string) => site + "/receita/" + encodeURIComponent(id);
export const imageUrl = (id: string) => recipeUrl(id) + "/foto";
