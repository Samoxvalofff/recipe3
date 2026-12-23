import Link from 'next/link';
import type { Recipe } from '@/types/recipe';

interface RecipeCardProps {
  recipe: Recipe;
  canDelete?: boolean;
  disabled?: boolean;
  onEdit?: (recipe: Recipe) => void;
  onDelete?: (id: number) => void;
}

export function RecipeCard({
  recipe,
  canDelete = true,
  disabled = false,
  onEdit,
  onDelete,
}: RecipeCardProps) {
  return (
    <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm flex flex-col justify-between gap-4">
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-2">
          <Link
            href={`/recipes/${recipe.id}`}
            className="text-lg font-semibold text-slate-900 hover:text-amber-700 transition-colors"
          >
            {recipe.name}
          </Link>
          <span className="shrink-0 rounded-full bg-amber-100 px-3 py-1 text-xs font-medium text-amber-800">
            {recipe.cuisine}
          </span>
        </div>

        <p className="text-sm text-slate-500">
          Время готовки:{' '}
          <span className="font-medium text-slate-700">{recipe.prepTimeMinutes} мин</span>
        </p>

        <ul className="flex flex-wrap gap-1.5">
          {recipe.ingredients.slice(0, 5).map((item, idx) => (
            <li
              key={`${recipe.id}-${idx}-${item}`}
              className="rounded-md bg-slate-100 px-2.5 py-1 text-xs text-slate-700"
            >
              {item}
            </li>
          ))}
        </ul>
      </div>

      <div className="flex items-center justify-between gap-2 pt-3 border-t border-slate-100">
        <Link
          href={`/recipes/${recipe.id}`}
          className="text-xs font-medium text-slate-600 hover:text-slate-900"
        >
          Открыть →
        </Link>

        <div className="flex items-center gap-2">
          {onEdit && (
            <button
              type="button"
              disabled={disabled}
              onClick={() => onEdit(recipe)}
              className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 cursor-pointer"
            >
              Изменить
            </button>
          )}
          {canDelete && onDelete && (
            <button
              type="button"
              disabled={disabled}
              onClick={() => onDelete(recipe.id)}
              className="rounded-lg bg-red-50 px-3 py-1.5 text-sm font-medium text-red-600 hover:bg-red-100 disabled:opacity-50 cursor-pointer"
            >
              Удалить
            </button>
          )}
        </div>
      </div>
    </article>
  );
}