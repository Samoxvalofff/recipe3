import { Suspense } from 'react';
import { fetchRecipes } from '@/lib/recipe-service';
import { RecipesWorkspace } from '@/components/RecipesWorkspace';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const initialData = await fetchRecipes({ limit: 9, skip: 0 });

  return (
    <main className="min-h-screen bg-slate-100 text-slate-900 py-8 px-4">
      <div className="max-w-6xl mx-auto">
        <Suspense fallback={<div className="text-sm text-slate-500">Загрузка...</div>}>
          <RecipesWorkspace initialData={initialData} />
        </Suspense>
      </div>
    </main>
  );
}