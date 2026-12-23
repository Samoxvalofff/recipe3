import {
  dummyRecipeSchema,
  dummyRecipesResponseSchema,
  type Recipe,
  type RecipeCreateInput,
  type RecipesApiResponse,
  type RecipeUpdateInput,
} from '@/lib/schemas/recipe';

const DUMMY_JSON_BASE = 'https://dummyjson.com';

export async function fetchRecipes(params?: {
  limit?: number;
  skip?: number;
  q?: string;
}): Promise<RecipesApiResponse> {
  const limit = params?.limit ?? 9;
  const skip = params?.skip ?? 0;
  const query = params?.q?.trim();

  const url = query
    ? `${DUMMY_JSON_BASE}/recipes/search?q=${encodeURIComponent(query)}&limit=${limit}&skip=${skip}`
    : `${DUMMY_JSON_BASE}/recipes?limit=${limit}&skip=${skip}`;

  const res = await fetch(url, {
    next: { tags: ['recipes'] },
  });

  if (!res.ok) {
    throw new Error(`Ошибка загрузки списка рецептов: HTTP ${res.status}`);
  }

  const json: unknown = await res.json();
  const parsed = dummyRecipesResponseSchema.safeParse(json);

  if (!parsed.success) {
    throw new Error(
      `Некорректный ответ API списка рецептов: ${parsed.error.issues[0]?.message ?? 'ошибка схемы'}`
    );
  }

  return parsed.data;
}

export async function fetchRecipeById(id: number): Promise<Recipe> {
  const res = await fetch(`${DUMMY_JSON_BASE}/recipes/${id}`, {
    next: { tags: ['recipes', `recipe-${id}`] },
  });

  if (!res.ok) {
    throw new Error(`Ошибка загрузки рецепта #${id}: HTTP ${res.status}`);
  }

  const json: unknown = await res.json();
  const parsed = dummyRecipeSchema.safeParse(json);

  if (!parsed.success) {
    throw new Error(
      `Некорректный ответ API для рецепта #${id}: ${parsed.error.issues[0]?.message ?? 'ошибка схемы'}`
    );
  }

  return parsed.data;
}

export async function createRecipeRemote(input: RecipeCreateInput): Promise<Recipe> {
  const res = await fetch(`${DUMMY_JSON_BASE}/recipes/add`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });

  if (!res.ok) {
    throw new Error(`Ошибка создания рецепта: HTTP ${res.status}`);
  }

  const json: unknown = await res.json();
  const parsed = dummyRecipeSchema.safeParse(json);

  if (!parsed.success) {
    throw new Error(
      `Некорректный ответ API при создании рецепта: ${parsed.error.issues[0]?.message ?? 'ошибка схемы'}`
    );
  }

  return parsed.data;
}

export async function updateRecipeRemote(
  id: number,
  input: RecipeUpdateInput
): Promise<Recipe> {
  const res = await fetch(`${DUMMY_JSON_BASE}/recipes/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });

  if (!res.ok) {
    throw new Error(`Ошибка обновления рецепта #${id}: HTTP ${res.status}`);
  }

  const json: unknown = await res.json();
  const parsed = dummyRecipeSchema.safeParse(json);

  if (!parsed.success) {
    throw new Error(
      `Некорректный ответ API при обновлении рецепта #${id}: ${parsed.error.issues[0]?.message ?? 'ошибка схемы'}`
    );
  }

  return parsed.data;
}

export async function deleteRecipeRemote(id: number): Promise<{ id: number; isDeleted?: boolean }> {
  const res = await fetch(`${DUMMY_JSON_BASE}/recipes/${id}`, {
    method: 'DELETE',
  });

  if (!res.ok) {
    throw new Error(`Ошибка удаления рецепта #${id}: HTTP ${res.status}`);
  }

  return (await res.json()) as { id: number; isDeleted?: boolean };
}