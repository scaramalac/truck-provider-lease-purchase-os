import { requireManagementContext } from '@/lib/auth/guard';
import { EmptyModule } from '@/components/ui/primitives';

export default async function Page() {
  await requireManagementContext('finance.profitability.read');
  return <EmptyModule module="Profitability" />;
}
