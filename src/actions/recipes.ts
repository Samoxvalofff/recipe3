'use server';

import { revalidatePath, revalidateTag } from 'next/cache';
import { getCurrentUser } from '@/lib/auth';
import {
  createRecipeRemote,
  deleteRecipeRemote,
  updateRecipeRemote,
} from '@/lib/recipe-service';
import {
  recipeCreateSchema,
  recipeUpdateSchema,
  type Recipe,
  type RecipeCreateInput,
  type RecipeUpdateInput,
} from '@/lib/schemas/recipe';

export type ActionResult<T> =
  | { ok: true; data: T }
  | {
      ok: false;
      code: 'UNAUTHORIZED' | 'FORBIDDEN' | 'VALIDATION_ERROR' | 'UPSTREAM_ERROR';
      message: string;
      fieldErrors?: Record<string, string[]>;
    };

export async function createRecipeAction(
  input: RecipeCreateInput
): Promise<ActionResult<Recipe>> {
  const user = await getCurrentUser();
  if (!user) {
    return { ok: false, code: 'UNAUTHORIZED', message: 'Требуется вход в систему' };
  }

  const parsed = recipeCreateSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      code: 'VALIDATION_ERROR',
      message: 'Проверьте корректность полей рецепта',
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    const created = await createRecipeRemote(parsed.data);
    revalidateTag('recipes', 'max');
    revalidatePath('/');
    return { ok: true, data: created };
  } catch (err) {
    return {
      ok: false,
      code: 'UPSTREAM_ERROR',
      message: err instanceof Error ? err.message : 'Ошибка создания рецепта',
    };
  }
}

export async function updateRecipeAction(
  id: number,
  input: RecipeUpdateInput
): Promise<ActionResult<Recipe>> {
  const user = await getCurrentUser();
  if (!user) {
    return { ok: false, code: 'UNAUTHORIZED', message: 'Требуется вход в систему' };
  }

  const parsed = recipeUpdateSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      code: 'VALIDATION_ERROR',
      message: 'Проверьте корректность полей рецепта',
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    const updated = await updateRecipeRemote(id, parsed.data);
    revalidateTag('recipes', 'max');
    revalidateTag(`recipe-${id}`, 'max');
    revalidatePath('/');
    revalidatePath(`/recipes/${id}`);
    return { ok: true, data: updated };
  } catch (err) {
    return {
      ok: false,
      code: 'UPSTREAM_ERROR',
      message: err instanceof Error ? err.message : 'Ошибка обновления рецепта',
    };
  }
}

export async function deleteRecipeAction(
  id: number
): Promise<ActionResult<{ id: number; deleted: true }>> {
  const user = await getCurrentUser();
  if (!user) {
    return { ok: false, code: 'UNAUTHORIZED', message: 'Требуется вход в систему' };
  }
  if (user.role !== 'admin') {
    return {
      ok: false,
      code: 'FORBIDDEN',
      message: 'Удалять рецепты может только администратор',
    };
  }

  try {
    await deleteRecipeRemote(id);
    revalidateTag('recipes', 'max');
    revalidatePath('/');
    return { ok: true, data: { id, deleted: true } };
  } catch (err) {
    return {
      ok: false,
      code: 'UPSTREAM_ERROR',
      message: err instanceof Error ? err.message : 'Ошибка удаления рецепта',
    };
  }
}