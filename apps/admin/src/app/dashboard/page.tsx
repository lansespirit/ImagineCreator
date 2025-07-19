import { AdminLayout } from '@/components/layout/AdminLayout';
import { StatsOverview } from '@/components/dashboard/StatsOverview';
import { RecentActivity } from '@/components/dashboard/RecentActivity';
import { UserGrowthChart } from '@/components/dashboard/UserGrowthChart';
import { GenerationMetrics } from '@/components/dashboard/GenerationMetrics';

export default function DashboardPage() {
  return (
    <AdminLayout>
      <div className="admin-content">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-foreground">Dashboard</h1>
          <p className="text-muted-foreground mt-2">
            Welcome to the ImagineCreator admin dashboard
          </p>
        </div>

        <StatsOverview />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <UserGrowthChart />
          <GenerationMetrics />
        </div>

        <RecentActivity />
      </div>
    </AdminLayout>
  );
}
