import { requireManagementContext } from '@/lib/auth/guard';
import { EmptyModule } from '@/components/ui/primitives';

export default async function Page() {
  await requireManagementContext('purchase.read');
  return <EmptyModule module="Ownership Progress" />;
}
