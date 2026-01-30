"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"

interface SynonymGroup {
  id: string
  baseWord: string
  synonyms: string[]
  createdAt: string
  updatedAt: string
}

interface EditSynonymModalProps {
  synonym: SynonymGroup
  isOpen: boolean
  onClose: () => void
  onSave: (synonym: SynonymGroup) => void
}

export function EditSynonymModal({ synonym, isOpen, onClose, onSave }: EditSynonymModalProps) {
  const [baseWord, setBaseWord] = useState("")
  const [synonymsText, setSynonymsText] = useState("")
  const [errors, setErrors] = useState<{ baseWord?: string; synonyms?: string }>({})

  useEffect(() => {
    if (synonym) {
      setBaseWord(synonym.baseWord)
      setSynonymsText(synonym.synonyms.join(", "))
    }
  }, [synonym])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    const newErrors: { baseWord?: string; synonyms?: string } = {}

    if (!baseWord.trim()) {
      newErrors.baseWord = "Base word is required"
    }

    if (!synonymsText.trim()) {
      newErrors.synonyms = "At least one synonym is required"
    }

    setErrors(newErrors)

    if (Object.keys(newErrors).length > 0) {
      return
    }

    const synonyms = synonymsText
      .split(",")
      .map((s) => s.trim())
      .filter((s) => s.length > 0)

    if (synonyms.length === 0) {
      setErrors({ synonyms: "At least one synonym is required" })
      return
    }

    onSave({
      ...synonym,
      baseWord: baseWord.trim(),
      synonyms,
    })

    setErrors({})
  }

  const handleClose = () => {
    setErrors({})
    onClose()
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Edit Synonym Group</DialogTitle>
          <DialogDescription>Update the base word and its synonyms for this group.</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="editBaseWord">Base Word</Label>
            <Input
              id="editBaseWord"
              placeholder="e.g., artificial intelligence"
              value={baseWord}
              onChange={(e) => setBaseWord(e.target.value)}
              className={errors.baseWord ? "border-destructive" : ""}
            />
            {errors.baseWord && <p className="text-sm text-destructive">{errors.baseWord}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="editSynonyms">Synonyms</Label>
            <Textarea
              id="editSynonyms"
              placeholder="e.g., AI, machine intelligence, artificial mind, cognitive computing"
              value={synonymsText}
              onChange={(e) => setSynonymsText(e.target.value)}
              className={errors.synonyms ? "border-destructive" : ""}
              rows={4}
            />
            <p className="text-xs text-muted-foreground">Separate synonyms with commas</p>
            {errors.synonyms && <p className="text-sm text-destructive">{errors.synonyms}</p>}
          </div>

          <div className="flex justify-end space-x-2">
            <Button type="button" variant="outline" onClick={handleClose}>
              Cancel
            </Button>
            <Button type="submit">Save Changes</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
