import { create } from 'zustand';
import type { Recipe } from '@/types/recipe';

interface RecipesState {
  query: string;
  limit: number;
  skip: number;
  overrides: Record<number, Recipe>;
  deletedIds: number[];
  localCreated: Recipe[];
  setQuery: (q: string) => void;
  setPage: (skip: number) => void;
  upsertOverride: (recipe: Recipe) => void;
  addLocalCreated: (recipe: Recipe) => void;
  markDeleted: (id: number) => void;
  resetLocalChanges: () => void;
}

export const useRecipesStore = create<RecipesState>((set) => ({
  query: '',
  limit: 9,
  skip: 0,
  overrides: {},
  deletedIds: [],
  localCreated: [],
  setQuery: (query) => set({ query, skip: 0 }),
  setPage: (skip) => set({ skip }),
  upsertOverride: (recipe) =>
    set((s) => ({ overrides: { ...s.overrides, [recipe.id]: recipe } })),
  addLocalCreated: (recipe) =>
    set((s) => ({ localCreated: [recipe, ...s.localCreated] })),
  markDeleted: (id) =>
    set((s) => ({ deletedIds: Array.from(new Set([...s.deletedIds, id])) })),
  resetLocalChanges: () =>
    set({ overrides: {}, deletedIds: [], localCreated: [] }),
}));