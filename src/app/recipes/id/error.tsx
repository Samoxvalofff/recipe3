'use client';

import Link from 'next/link';

export default function RecipeError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="min-h-screen bg-slate-100 flex items-center justify-center p-6">
      <div className="max-w-md rounded-xl border border-red-200 bg-white p-6 space-y-4">
        <h2 className="text-lg font-bold text-red-700">Рецепт не загружен</h2>
        <p className="text-sm text-slate-600">{error.message}</p>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={reset}
            className="rounded-lg bg-amber-500 px-4 py-2 text-sm font-semibold text-white cursor-pointer"
          >
            Повторить
          </button>
          <Link
            href="/"
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm text-slate-700"
          >
            На главную
          </Link>
        </div>
      </div>
    </main>
  );
}