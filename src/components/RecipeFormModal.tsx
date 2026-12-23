'use client';

import { useState, useEffect, useTransition, type FormEvent } from 'react';
import type { Recipe } from '@/lib/schemas/recipe';
import {
  parseIngredientsInput,
  recipeCreateSchema,
} from '@/lib/schemas/recipe';
import { createRecipeAction, updateRecipeAction } from '@/actions/recipes';
import { useRecipesStore } from '@/store/useRecipesStore';

interface RecipeFormModalProps {
  isOpen: boolean;
  editingRecipe: Recipe | null;
  onClose: () => void;
  onMutationError?: (message: string) => void;
}

type FieldErrors = Partial<
  Record<'name' | 'cuisine' | 'prepTimeMinutes' | 'ingredients', string[]>
>;

export function RecipeFormModal({
  isOpen,
  editingRecipe,
  onClose,
  onMutationError,
}: RecipeFormModalProps) {
  const addLocalCreated = useRecipesStore((s) => s.addLocalCreated);
  const upsertOverride = useRecipesStore((s) => s.upsertOverride);

  const [name, setName] = useState('');
  const [cuisine, setCuisine] = useState('');
  const [prepTimeMinutes, setPrepTimeMinutes] = useState('30');
  const [ingredientsText, setIngredientsText] = useState('');
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    if (!isOpen) return;
    if (editingRecipe) {
      setName(editingRecipe.name);
      setCuisine(editingRecipe.cuisine);
      setPrepTimeMinutes(String(editingRecipe.prepTimeMinutes));
      setIngredientsText(editingRecipe.ingredients.join(', '));
    } else {
      setName('');
      setCuisine('');
      setPrepTimeMinutes('30');
      setIngredientsText('');
    }
    setFieldErrors({});
    setFormError(null);
  }, [isOpen, editingRecipe]);

  if (!isOpen) return null;

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFormError(null);
    setFieldErrors({});

    const trimmedName = name.trim();
    if (!trimmedName) {
      setFieldErrors({ name: ['Введите название блюда'] });
      setFormError('Введите название блюда');
      return;
    }

    const candidate = {
      name: trimmedName,
      cuisine: cuisine.trim(),
      prepTimeMinutes: Number(prepTimeMinutes),
      ingredients: parseIngredientsInput(ingredientsText),
    };

    const parsed = recipeCreateSchema.safeParse(candidate);
    if (!parsed.success) {
      const flattened = parsed.error.flatten().fieldErrors;
      setFieldErrors(flattened);
      setFormError(
        parsed.error.issues[0]?.message ?? 'Проверьте корректность полей формы'
      );
      return;
    }

    const payload = parsed.data;

    startTransition(async () => {
      if (editingRecipe) {
        const result = await updateRecipeAction(editingRecipe.id, payload);
        if (!result.ok) {
          const msg = result.message;
          setFormError(msg);
          if (result.fieldErrors) {
            setFieldErrors(result.fieldErrors as FieldErrors);
          }
          onMutationError?.(msg);
          return;
        }

        const updated = result.data;
        upsertOverride({
          ...updated,
          id: updated.id ?? editingRecipe.id,
        });
        onClose();
      } else {
        const result = await createRecipeAction(payload);
        if (!result.ok) {
          const msg = result.message;
          setFormError(msg);
          if (result.fieldErrors) {
            setFieldErrors(result.fieldErrors as FieldErrors);
          }
          onMutationError?.(msg);
          return;
        }

        const created = result.data;
        addLocalCreated({
          ...created,
          id: created.id ?? Date.now(),
        });
        onClose();
      }
    });
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
    >
      <div className="w-full max-w-lg rounded-xl bg-white p-6 shadow-lg space-y-4">
        <h2 className="text-lg font-bold text-slate-900">
          {editingRecipe ? 'Редактировать рецепт' : 'Новый рецепт'}
        </h2>

        {formError && (
          <div
            role="alert"
            className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700"
          >
            {formError}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="space-y-3">
          <div>
            <label
              htmlFor="recipe-name"
              className="block text-sm font-medium text-slate-700 mb-1"
            >
              Название блюда
            </label>
            <input
              id="recipe-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            {fieldErrors.name?.[0] && (
              <p className="mt-1 text-xs text-red-600">{fieldErrors.name[0]}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="recipe-cuisine"
              className="block text-sm font-medium text-slate-700 mb-1"
            >
              Кухня
            </label>
            <input
              id="recipe-cuisine"
              type="text"
              value={cuisine}
              onChange={(e) => setCuisine(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            {fieldErrors.cuisine?.[0] && (
              <p className="mt-1 text-xs text-red-600">
                {fieldErrors.cuisine[0]}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="recipe-prep-time"
              className="block text-sm font-medium text-slate-700 mb-1"
            >
              Время приготовления (мин)
            </label>
            <input
              id="recipe-prep-time"
              type="number"
              value={prepTimeMinutes}
              onChange={(e) => setPrepTimeMinutes(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            {fieldErrors.prepTimeMinutes?.[0] && (
              <p className="mt-1 text-xs text-red-600">
                {fieldErrors.prepTimeMinutes[0]}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="recipe-ingredients"
              className="block text-sm font-medium text-slate-700 mb-1"
            >
              Ингредиенты (через запятую)
            </label>
            <input
              id="recipe-ingredients"
              type="text"
              value={ingredientsText}
              onChange={(e) => setIngredientsText(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            {fieldErrors.ingredients?.[0] && (
              <p className="mt-1 text-xs text-red-600">
                {fieldErrors.ingredients[0]}
              </p>
            )}
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={isPending}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
            >
              Отмена
            </button>
            <button
              type="submit"
              disabled={isPending}
              className="rounded-lg bg-amber-500 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-600 disabled:opacity-50"
            >
              {isPending ? 'Сохранение...' : 'Сохранить'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}