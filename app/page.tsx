import { AdminLayout } from "@/components/admin-layout"
import { DashboardStats } from "@/components/dashboard-stats"
import { DashboardCharts } from "@/components/dashboard-charts"
import { RecentActivity } from "@/components/recent-activity"

export default function HomePage() {
  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Dashboard</h1>
          <p className="text-muted-foreground">Monitor your Telegram bot performance and user engagement</p>
        </div>

        <DashboardStats />

        <DashboardCharts />

        <RecentActivity />
      </div>
    </AdminLayout>
  )
}
