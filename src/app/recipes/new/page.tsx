import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export default async function NewRecipePage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect('/login?next=/recipes/new');
  }

  redirect('/?new=1');
}
