import { AdminLayout } from "@/components/admin-layout"
import { SearchQueriesTable } from "@/components/search-queries-table"

export default function QueriesPage() {
  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Search Queries</h1>
          <p className="text-muted-foreground">Monitor and analyze user search queries and their results</p>
        </div>

        <SearchQueriesTable />
      </div>
    </AdminLayout>
  )
}
