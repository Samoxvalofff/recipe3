'use client';

import { useEffect, useMemo, useState, useTransition } from 'react';
import type { Recipe, RecipesApiResponse } from '@/types/recipe';
import { deleteRecipeAction } from '@/actions/recipes';
import { useRecipesStore } from '@/store/useRecipesStore';
import { RecipeCard } from './RecipeCard';
import { RecipeFormModal } from './RecipeFormModal';
import { EmptyState } from './EmptyState';

interface RecipesWorkspaceProps {
  initialData: RecipesApiResponse;
}

export function RecipesWorkspace({ initialData }: RecipesWorkspaceProps) {
  const [data, setData] = useState<RecipesApiResponse>(initialData);
  const [isRefetching, setIsRefetching] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [mutationError, setMutationError] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingRecipe, setEditingRecipe] = useState<Recipe | null>(null);
  const [isMutating, startTransition] = useTransition();

  const query = useRecipesStore((s) => s.query);
  const limit = useRecipesStore((s) => s.limit);
  const skip = useRecipesStore((s) => s.skip);
  const overrides = useRecipesStore((s) => s.overrides);
  const deletedIds = useRecipesStore((s) => s.deletedIds);
  const localCreated = useRecipesStore((s) => s.localCreated);
  const setQuery = useRecipesStore((s) => s.setQuery);
  const setPage = useRecipesStore((s) => s.setPage);
  const markDeleted = useRecipesStore((s) => s.markDeleted);
  const resetLocalChanges = useRecipesStore((s) => s.resetLocalChanges);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setIsRefetching(true);
      setFetchError(null);
      try {
        const params = new URLSearchParams({
          limit: String(limit),
          skip: String(skip),
        });
        if (query.trim()) params.set('q', query.trim());

        const res = await fetch(`/api/recipes?${params.toString()}`);
        if (!res.ok) throw new Error(`Ошибка загрузки (${res.status})`);
        const json: RecipesApiResponse = await res.json();
        if (active) setData(json);
      } catch (err) {
        if (active) {
          setFetchError(err instanceof Error ? err.message : 'Ошибка запроса');
        }
      } finally {
        if (active) setIsRefetching(false);
      }
    };

    load();
    return () => {
      active = false;
    };
  }, [query, limit, skip]);

  const visibleRecipes = useMemo(() => {
    const mergedMap = new Map<number, Recipe>();

    if (skip === 0) {
      for (const item of localCreated) {
        if (!deletedIds.includes(item.id)) {
          mergedMap.set(item.id, overrides[item.id] ?? item);
        }
      }
    }

    for (const item of data.recipes) {
      if (deletedIds.includes(item.id)) continue;
      mergedMap.set(item.id, overrides[item.id] ?? item);
    }

    return Array.from(mergedMap.values());
  }, [data.recipes, localCreated, overrides, deletedIds, skip]);

  const handleDelete = (id: number) => {
    setMutationError(null);
    startTransition(async () => {
      try {
        await deleteRecipeAction(id);
        markDeleted(id);
      } catch (err) {
        setMutationError(
          err instanceof Error ? err.message : 'Не удалось удалить рецепт'
        );
      }
    });
  };

  const hasPrev = skip > 0;
  const hasNext = skip + limit < data.total;

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Книга рецептов (Next.js)</h1>
          <p className="text-sm text-slate-600">
            DummyJSON · Найдено: {data.total}
            {isRefetching && (
              <span className="ml-2 rounded bg-amber-100 px-2 py-0.5 text-xs text-amber-800">
                Обновляем...
              </span>
            )}
          </p>
        </div>

        <button
          type="button"
          disabled={isMutating}
          onClick={() => {
            setEditingRecipe(null);
            setModalOpen(true);
          }}
          className="rounded-lg bg-amber-500 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-600 disabled:opacity-50 cursor-pointer"
        >
          + Добавить рецепт
        </button>
      </header>

      <div className="flex flex-wrap gap-3">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Поиск рецепта (например, Pizza, Pasta)..."
          className="flex-1 min-w-[240px] rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
        />
      </div>

      {fetchError && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {fetchError}
        </div>
      )}

      {mutationError && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {mutationError}
        </div>
      )}

      {visibleRecipes.length === 0 ? (
        <EmptyState
          query={query}
          onReset={() => {
            setQuery('');
            resetLocalChanges();
          }}
        />
      ) : (
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {visibleRecipes.map((recipe) => (
            <RecipeCard
              key={recipe.id}
              recipe={recipe}
              disabled={isMutating}
              onEdit={(r) => {
                setEditingRecipe(r);
                setModalOpen(true);
              }}
              onDelete={handleDelete}
            />
          ))}
        </section>
      )}

      <footer className="flex items-center justify-between pt-2">
        <button
          type="button"
          disabled={!hasPrev || isRefetching}
          onClick={() => setPage(Math.max(0, skip - limit))}
          className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 disabled:opacity-40 cursor-pointer"
        >
          ← Назад
        </button>

        <span className="text-sm text-slate-600">
          Показано {skip + 1}–{Math.min(skip + limit, data.total)} из {data.total}
        </span>

        <button
          type="button"
          disabled={!hasNext || isRefetching}
          onClick={() => setPage(skip + limit)}
          className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 disabled:opacity-40 cursor-pointer"
        >
          Далее →
        </button>
      </footer>

      <RecipeFormModal
        isOpen={modalOpen}
        editingRecipe={editingRecipe}
        onClose={() => {
          setModalOpen(false);
          setEditingRecipe(null);
        }}
        onMutationError={(msg) => setMutationError(msg)}
      />
    </div>
  );
}