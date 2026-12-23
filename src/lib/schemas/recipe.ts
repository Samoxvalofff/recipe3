import { z } from 'zod';

export function parseIngredientsInput(raw: string): string[] {
  return raw
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

const ingredientsSchema = z
  .array(z.string().trim().min(1, 'Пустой ингредиент'))
  .min(1, 'Укажите хотя бы один ингредиент')
  .max(25, 'Слишком много ингредиентов');

const recipeCreateBaseSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Название должно быть не короче 2 символов')
    .max(100, 'Название слишком длинное'),
  cuisine: z
    .string()
    .trim()
    .min(2, 'Укажите кухню')
    .max(50, 'Слишком длинное название кухни'),
  prepTimeMinutes: z.coerce
    .number()
    .int('Время должно быть целым числом')
    .min(1, 'Минимум 1 минута')
    .max(600, 'Максимум 600 минут'),
  ingredients: ingredientsSchema,
});

export const recipeCreateSchema = recipeCreateBaseSchema.refine(
  (data) => {
    const text = `${data.name} ${data.ingredients.join(' ')}`.toLowerCase();
    const isDoughOrBake = /dough|тесто|cake|pie|bread|cookie|пирог/.test(text);
    return !isDoughOrBake || data.prepTimeMinutes >= 10;
  },
  {
    path: ['prepTimeMinutes'],
    message: 'Для блюд с тестом или выпечкой время должно быть не меньше 10 мин',
  }
);

export const recipeUpdateSchema = recipeCreateBaseSchema.partial().refine(
  (obj) => Object.keys(obj).length > 0,
  { message: 'Нет данных для обновления' }
);

export const recipeQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(50).default(9),
  skip: z.coerce.number().int().min(0).max(1000).default(0),
  q: z.string().trim().max(80).optional(),
});

export const dummyRecipeSchema = z.object({
  id: z.number().int().positive(),
  name: z.string().min(1),
  ingredients: z.array(z.string()),
  prepTimeMinutes: z.number().nonnegative(),
  cuisine: z.string().min(1),
  instructions: z.array(z.string()).optional(),
  rating: z.number().optional(),
});

export const dummyRecipesResponseSchema = z.object({
  recipes: z.array(dummyRecipeSchema),
  total: z.number().int().nonnegative(),
  skip: z.number().int().nonnegative(),
  limit: z.number().int().nonnegative(),
});

export type RecipeCreateInput = z.infer<typeof recipeCreateSchema>;
export type RecipeUpdateInput = z.infer<typeof recipeUpdateSchema>;
export type Recipe = z.infer<typeof dummyRecipeSchema>;
export type RecipesApiResponse = z.infer<typeof dummyRecipesResponseSchema>;