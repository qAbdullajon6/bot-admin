import { AdminLayout } from "@/components/admin-layout"
import { UsersTable } from "@/components/users-table"

export default function UsersPage() {
  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">User Management</h1>
          <p className="text-muted-foreground">Manage your Telegram bot users and their subscriptions</p>
        </div>

        <UsersTable />
      </div>
    </AdminLayout>
  )
}
