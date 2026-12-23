interface EmptyStateProps {
  query: string;
  onReset: () => void;
}

export function EmptyState({ query, onReset }: EmptyStateProps) {
  return (
    <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center space-y-3">
      <p className="text-base font-semibold text-slate-800">
        {query ? `По запросу «${query}» ничего не найдено` : 'Рецептов пока нет'}
      </p>
      <p className="text-sm text-slate-500">
        Попробуйте изменить фильтр или добавить новый рецепт.
      </p>
      <button
        type="button"
        onClick={onReset}
        className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
      >
        Сбросить фильтры и правки
      </button>
    </div>
  );
}