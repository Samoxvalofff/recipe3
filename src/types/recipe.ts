export interface Recipe {
  id: number;
  name: string;
  ingredients: string[];
  prepTimeMinutes: number;
  cuisine: string;
  instructions?: string[];
  rating?: number;
}

export interface RecipesApiResponse {
  recipes: Recipe[];
  total: number;
  skip: number;
  limit: number;
}

export type RecipeInput = Omit<Recipe, 'id'>;