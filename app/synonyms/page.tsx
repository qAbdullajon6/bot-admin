import { AdminLayout } from "@/components/admin-layout"
import { SynonymsTable } from "@/components/synonyms-table"

export default function SynonymsPage() {
  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Synonyms Management</h1>
          <p className="text-muted-foreground">Define synonyms to improve search results and query expansion</p>
        </div>

        <SynonymsTable />
      </div>
    </AdminLayout>
  )
}
