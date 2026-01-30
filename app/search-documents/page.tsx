import { AdminLayout } from "@/components/admin-layout"
import { SearchDocuments } from "@/components/search-documents"

export default function SearchDocumentsPage() {
  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Search Documents</h1>
          <p className="text-muted-foreground">Search through uploaded PDF documents using OpenSearch</p>
        </div>

        <SearchDocuments />
      </div>
    </AdminLayout>
  )
}
