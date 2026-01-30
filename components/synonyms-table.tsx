"use client"

import { useEffect, useState } from "react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import api from "@/lib/api"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { MoreHorizontal, Search, Plus, Edit, Trash2, RefreshCw, BookOpen } from "lucide-react"
import { AddSynonymModal } from "./add-synonym-modal"
import { EditSynonymModal } from "./edit-synonym-modal"

interface SynonymGroup {
  id: string
  baseWord: string
  synonyms: string[]
  createdAt: string
  updatedAt: string
}


export function SynonymsTable() {
  const [synonyms, setSynonyms] = useState<SynonymGroup[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)
  const [editingSynonym, setEditingSynonym] = useState<SynonymGroup | null>(null)
  const [deleteSynonymId, setDeleteSynonymId] = useState<string | null>(null)
  const [showReloadDialog, setShowReloadDialog] = useState(false)
  const [isReloading, setIsReloading] = useState(false)

  useEffect(() => {
    fetchSynonyms()
  }, [])

  const fetchSynonyms = async () => {
    try {
        const response = await api.get('/synonyms');
        const data = response.data.map((item: any) => ({
            id: item.id.toString(),
            baseWord: item.term,
            synonyms: item.synonyms ? item.synonyms.split(',').map((s: string) => s.trim()) : [],
            createdAt: item.createdAt,
            updatedAt: item.createdAt // Since we don't have updatedAt in entity yet
        }));
        setSynonyms(data);
    } catch (error) {
        console.error("Failed to fetch synonyms", error);
        toast.error("Failed to fetch synonyms");
    }
  }

  const filteredSynonyms = synonyms.filter(
    (synonym) =>
      synonym.baseWord.toLowerCase().includes(searchTerm.toLowerCase()) ||
      synonym.synonyms.some((s) => s.toLowerCase().includes(searchTerm.toLowerCase())),
  )

  const handleAddSynonym = async (newSynonym: Omit<SynonymGroup, "id" | "createdAt" | "updatedAt">) => {
    try {
        await api.post('/synonyms', {
            term: newSynonym.baseWord,
            synonyms: newSynonym.synonyms.join(', ')
        });
        toast.success("Synonym added successfully");
        fetchSynonyms();
        setIsAddModalOpen(false);
    } catch (error) {
        console.error("Failed to add synonym", error);
        toast.error("Failed to add synonym");
    }
  }

  const handleEditSynonym = async (updatedSynonym: SynonymGroup) => {
    try {
        await api.patch(`/synonyms/${updatedSynonym.id}`, {
            term: updatedSynonym.baseWord,
            synonyms: updatedSynonym.synonyms.join(', ')
        });
        toast.success("Synonym updated successfully");
        fetchSynonyms();
        setEditingSynonym(null);
    } catch (error) {
        console.error("Failed to update synonym", error);
        toast.error("Failed to update synonym");
    }
  }

  const handleDeleteSynonym = async (synonymId: string) => {
    try {
        await api.delete(`/synonyms/${synonymId}`);
        toast.success("Synonym deleted successfully");
        setSynonyms(synonyms.filter((synonym) => synonym.id !== synonymId));
        setDeleteSynonymId(null);
    } catch (error) {
        console.error("Failed to delete synonym", error);
        toast.error("Failed to delete synonym");
    }
  }

  const handleReloadAnalyzer = async () => {
    setIsReloading(true)
    // Simulate reload process
    await new Promise((resolve) => setTimeout(resolve, 2000))
    setIsReloading(false)
    setShowReloadDialog(false)
  }

  return (
    <>
      <div className="space-y-6">
        {/* Statistics */}
        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Synonym Groups</CardTitle>
              <BookOpen className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{synonyms.length}</div>
              <p className="text-xs text-muted-foreground">Active synonym groups</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Synonyms</CardTitle>
              <Search className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {synonyms.reduce((acc, group) => acc + group.synonyms.length, 0)}
              </div>
              <p className="text-xs text-muted-foreground">Alternative search terms</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Average per Group</CardTitle>
              <RefreshCw className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {synonyms.length > 0
                  ? (synonyms.reduce((acc, group) => acc + group.synonyms.length, 0) / synonyms.length).toFixed(1)
                  : "0"}
              </div>
              <p className="text-xs text-muted-foreground">Synonyms per base word</p>
            </CardContent>
          </Card>
        </div>

        {/* Main Table */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Synonyms</CardTitle>
                <CardDescription>Manage synonym groups to improve search functionality</CardDescription>
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  onClick={() => setShowReloadDialog(true)}
                  disabled={isReloading}
                  className="flex items-center gap-2"
                >
                  <RefreshCw className={`h-4 w-4 ${isReloading ? "animate-spin" : ""}`} />
                  Reload Analyzer
                </Button>
                <Button onClick={() => setIsAddModalOpen(true)} className="flex items-center gap-2">
                  <Plus className="h-4 w-4" />
                  Add New Synonym
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex items-center space-x-4 mb-6">
              <div className="relative flex-1 max-w-sm">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search base words or synonyms..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-8"
                />
              </div>
            </div>

            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[25%]">Base Word</TableHead>
                    <TableHead className="w-[50%]">Synonyms</TableHead>
                    <TableHead>Last Updated</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredSynonyms.map((synonym) => (
                    <TableRow key={synonym.id}>
                      <TableCell className="font-medium">{synonym.baseWord}</TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1">
                          {synonym.synonyms.map((syn, index) => (
                            <Badge key={index} variant="secondary" className="text-xs">
                              {syn}
                            </Badge>
                          ))}
                        </div>
                      </TableCell>
                      <TableCell>{new Date(synonym.updatedAt).toLocaleDateString()}</TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" className="h-8 w-8 p-0">
                              <span className="sr-only">Open menu</span>
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuLabel>Actions</DropdownMenuLabel>
                            <DropdownMenuItem onClick={() => setEditingSynonym(synonym)}>
                              <Edit className="mr-2 h-4 w-4" />
                              Edit
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                              className="text-destructive"
                              onClick={() => setDeleteSynonymId(synonym.id)}
                            >
                              <Trash2 className="mr-2 h-4 w-4" />
                              Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            {filteredSynonyms.length === 0 && (
              <div className="text-center py-8 text-muted-foreground">
                {searchTerm ? "No synonyms found matching your search." : "No synonym groups created yet."}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Modals and Dialogs */}
      <AddSynonymModal isOpen={isAddModalOpen} onClose={() => setIsAddModalOpen(false)} onAdd={handleAddSynonym} />

      {editingSynonym && (
        <EditSynonymModal
          synonym={editingSynonym}
          isOpen={!!editingSynonym}
          onClose={() => setEditingSynonym(null)}
          onSave={handleEditSynonym}
        />
      )}

      <AlertDialog open={!!deleteSynonymId} onOpenChange={() => setDeleteSynonymId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the synonym group and all its associated
              synonyms.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteSynonymId && handleDeleteSynonym(deleteSynonymId)}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={showReloadDialog} onOpenChange={setShowReloadDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Reload Analyzer</AlertDialogTitle>
            <AlertDialogDescription>
              This will reload the search analyzer with the updated synonyms. The process may take a few moments and
              will temporarily affect search functionality. Are you sure you want to continue?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isReloading}>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleReloadAnalyzer} disabled={isReloading}>
              {isReloading ? "Reloading..." : "Reload Analyzer"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
