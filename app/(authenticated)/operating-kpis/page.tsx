import { requireManagementContext } from '@/lib/auth/guard';
import { EmptyModule } from '@/components/ui/primitives';

export default async function Page() {
  await requireManagementContext('operations.kpi.read');
  return <EmptyModule module="Operating KPIs" />;
}
