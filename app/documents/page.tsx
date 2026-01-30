import { AdminLayout } from "@/components/admin-layout"
import { DocumentsTable } from "@/components/documents-table"

export default function DocumentsPage() {
  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Documents</h1>
          <p className="text-muted-foreground">Manage uploaded documents for your Telegram bot</p>
        </div>

        <DocumentsTable />
      </div>
    </AdminLayout>
  )
}
