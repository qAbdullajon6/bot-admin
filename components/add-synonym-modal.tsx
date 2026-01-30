"use client"

import type React from "react"

import { useState } from "react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Label } from "@/components/ui/label"
import { X } from "lucide-react"

interface SynonymGroup {
  baseWord: string
  synonyms: string[]
}

interface AddSynonymModalProps {
  isOpen: boolean
  onClose: () => void
  onAdd: (synonym: SynonymGroup) => void
}

export function AddSynonymModal({ isOpen, onClose, onAdd }: AddSynonymModalProps) {
  const [baseWord, setBaseWord] = useState("")
  const [synonyms, setSynonyms] = useState<string[]>([])
  const [currentSynonym, setCurrentSynonym] = useState("")
  const [errors, setErrors] = useState<{ baseWord?: string; synonyms?: string }>({})

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault()
      addSynonym()
    }
  }

  const addSynonym = () => {
    const trimmed = currentSynonym.trim()
    if (trimmed && !synonyms.includes(trimmed)) {
      setSynonyms([...synonyms, trimmed])
      setCurrentSynonym("")
      if (errors.synonyms) {
        setErrors({ ...errors, synonyms: undefined })
      }
    }
  }

  const removeSynonym = (synonymToRemove: string) => {
    setSynonyms(synonyms.filter(s => s !== synonymToRemove))
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    // Add any remaining text in input as a synonym
    if (currentSynonym.trim()) {
        if (!synonyms.includes(currentSynonym.trim())) {
             synonyms.push(currentSynonym.trim());
        }
    }
    
    // We need to use the latest state, but since we just pushed (mutated local ref in strict mode logic issue if direct push, but here we can just concat for validation)
    // Actually safer to construct the final list:
    const finalSynonyms = [...synonyms];
    if (currentSynonym.trim() && !synonyms.includes(currentSynonym.trim())) {
         // handled above logic or just:
    }
    // Re-verify
    const listToSend = currentSynonym.trim() && !synonyms.includes(currentSynonym.trim()) 
        ? [...synonyms, currentSynonym.trim()] 
        : synonyms;


    const newErrors: { baseWord?: string; synonyms?: string } = {}

    if (!baseWord.trim()) {
      newErrors.baseWord = "Base word is required"
    }

    if (listToSend.length === 0) {
      newErrors.synonyms = "At least one synonym is required"
    }

    setErrors(newErrors)

    if (Object.keys(newErrors).length > 0) {
      return
    }

    onAdd({
      baseWord: baseWord.trim(),
      synonyms: listToSend,
    })

    // Reset form
    setBaseWord("")
    setSynonyms([])
    setCurrentSynonym("")
    setErrors({})
  }

  const handleClose = () => {
    setBaseWord("")
    setSynonyms([])
    setCurrentSynonym("")
    setErrors({})
    onClose()
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Add New Synonym Group</DialogTitle>
          <DialogDescription>
            Create a new synonym group to improve search functionality. Enter a base word and its synonyms.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="baseWord">Base Word</Label>
            <Input
              id="baseWord"
              placeholder="e.g., artificial intelligence"
              value={baseWord}
              onChange={(e) => setBaseWord(e.target.value)}
              className={errors.baseWord ? "border-destructive" : ""}
            />
            {errors.baseWord && <p className="text-sm text-destructive">{errors.baseWord}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="synonms-input">Synonyms</Label>
            <div className="flex flex-wrap gap-2 mb-2">
                {synonyms.map((syn, index) => (
                    <Badge key={index} variant="secondary" className="flex items-center gap-1">
                        {syn}
                        <button
                            type="button"
                            onClick={() => removeSynonym(syn)}
                            className="ml-1 ring-offset-background rounded-full outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
                        >
                            <X className="h-3 w-3 text-muted-foreground hover:text-foreground" />
                            <span className="sr-only">Remove {syn}</span>
                        </button>
                    </Badge>
                ))}
            </div>
            <div className="flex gap-2">
                <Input
                id="synonms-input"
                placeholder="Type a synonym and press Enter"
                value={currentSynonym}
                onChange={(e) => setCurrentSynonym(e.target.value)}
                onKeyDown={handleKeyDown}
                className={errors.synonyms ? "border-destructive flex-1" : "flex-1"}
                />
                <Button type="button" variant="secondary" onClick={addSynonym}>
                    Add
                </Button>
            </div>
            <p className="text-xs text-muted-foreground">Press Enter or click Add to include a synonym</p>
            {errors.synonyms && <p className="text-sm text-destructive">{errors.synonyms}</p>}
          </div>

          <div className="flex justify-end space-x-2">
            <Button type="button" variant="outline" onClick={handleClose}>
              Cancel
            </Button>
            <Button type="submit">Add Synonym Group</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
