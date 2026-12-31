export type Ingredient = { name: string; quantity: string; unit: string };
export type RecipeDraft = {
  isPublic: boolean; onWeb: boolean;
  id: string; version: string; title: string; description: string; category?: string;
  difficulty: string | null; servings: number; prepMinutes: number; cookMinutes: number;
  ingredients: Ingredient[]; steps: string[]; photos: string[];
};
