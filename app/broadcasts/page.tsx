import { AdminLayout } from "@/components/admin-layout"
import { BroadcastsManager } from "@/components/broadcasts-manager"

export default function BroadcastsPage() {
  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Broadcasts</h1>
          <p className="text-muted-foreground">Create and manage broadcast messages for your Telegram bot users</p>
        </div>

        <BroadcastsManager />
      </div>
    </AdminLayout>
  )
}
