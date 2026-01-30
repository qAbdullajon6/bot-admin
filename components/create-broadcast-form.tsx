"use client"

import type React from "react"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Badge } from "@/components/ui/badge"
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
import { Upload, X, Send, Clock, ImageIcon, Users, Crown, UserX } from "lucide-react"
import { cn } from "@/lib/utils"
import api from "@/lib/api"

interface BroadcastData {
  images: File[]
  caption: string
  audience: "all" | "subscribed" | "non-subscribed"
  schedule: "now" | "later"
  scheduledDate?: string
  scheduledTime?: string
}

export function CreateBroadcastForm() {
  const [formData, setFormData] = useState<BroadcastData>({
    images: [],
    caption: "",
    audience: "all",
    schedule: "now",
  })
  const [imagePreviews, setImagePreviews] = useState<string[]>([])
  const [dragActive, setDragActive] = useState(false)
  const [showConfirmDialog, setShowConfirmDialog] = useState(false)
  const [isSending, setIsSending] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [userStats, setUserStats] = useState({ total: 0, subscribed: 0, nonSubscribed: 0 })

  // Fetch real user stats for audience labels
  useState(() => {
    api.get('/bot/stats').then(res => {
        const { totalUsers, activeSubscribers } = res.data;
        setUserStats({
            total: totalUsers || 0,
            subscribed: activeSubscribers || 0,
            nonSubscribed: (totalUsers - activeSubscribers) || 0
        });
    }).catch(console.error);
  });

  const handleImageUpload = (files: File[]) => {
    const validFiles = files.filter(file => file.type.startsWith("image/"));
    
    if (validFiles.length > 0) {
      if (formData.images.length + validFiles.length > 5) {
          setErrors({ ...errors, image: "Maximum 5 images allowed" });
          return;
      }

      const newImages = [...formData.images, ...validFiles];
      setFormData({ ...formData, images: newImages });

      // Generate previews
      validFiles.forEach(file => {
          const reader = new FileReader();
          reader.onload = (e) => {
              setImagePreviews(prev => [...prev, e.target?.result as string]);
          };
          reader.readAsDataURL(file);
      });
      
      setErrors({ ...errors, image: "" });
    } else {
      setErrors({ ...errors, image: "Please select valid image files" });
    }
  }

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true)
    } else if (e.type === "dragleave") {
      setDragActive(false)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleImageUpload(Array.from(e.dataTransfer.files))
    }
  }

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      handleImageUpload(Array.from(e.target.files))
    }
  }

  const removeImage = (index: number) => {
    const newImages = [...formData.images];
    newImages.splice(index, 1);
    
    const newPreviews = [...imagePreviews];
    newPreviews.splice(index, 1);

    setFormData({ ...formData, images: newImages });
    setImagePreviews(newPreviews);
  }

  const validateForm = () => {
    const newErrors: Record<string, string> = {}

    if (!formData.caption.trim()) {
      newErrors.caption = "Caption is required"
    }

    if (formData.schedule === "later") {
      if (!formData.scheduledDate) {
        newErrors.scheduledDate = "Scheduled date is required"
      }
      if (!formData.scheduledTime) {
        newErrors.scheduledTime = "Scheduled time is required"
      }
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (validateForm()) {
      setShowConfirmDialog(true)
    }
  }

  const handleConfirmSend = async () => {
    setIsSending(true)
    try {
      const data = new FormData()
      data.append("message", formData.caption)
      data.append("audience", formData.audience)
      
      formData.images.forEach((file) => {
        data.append("images", file)
      })
      
      if (formData.schedule === "later" && formData.scheduledDate && formData.scheduledTime) {
        const scheduledFor = new Date(`${formData.scheduledDate}T${formData.scheduledTime}`);
        data.append("scheduledFor", scheduledFor.toISOString());
      }

      await api.post('/bot/broadcast', data, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      })

      // Reset form
      setFormData({
        caption: "",
        audience: "all",
        schedule: "now",
        images: []
      })
      setImagePreviews([])
      setShowConfirmDialog(false)
      // Ideally trigger a refresh of the history tab or show success toast
    } catch (error) {
      console.error("Broadcast failed", error)
      setErrors({ submit: "Failed to send broadcast" })
    } finally {
      setIsSending(false)
    }
  }

  const getAudienceInfo = () => {
    switch (formData.audience) {
      case "all":
        return { count: userStats.total.toString(), label: "All Users", icon: Users }
      case "subscribed":
        return { count: userStats.subscribed.toString(), label: "Subscribed Users", icon: Crown }
      case "non-subscribed":
        return { count: userStats.nonSubscribed.toString(), label: "Non-Subscribed Users", icon: UserX }
      default:
        return { count: "0", label: "Unknown", icon: Users }
    }
  }

  const audienceInfo = getAudienceInfo()

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>Create New Broadcast</CardTitle>
          <CardDescription>Send a message to your bot users with optional image and scheduling</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Image Upload */}
            <div className="space-y-2">
              <Label>Images (Optional, Max 5)</Label>
              <div className="space-y-4">
                <div
                  className={cn(
                    "relative border-2 border-dashed rounded-lg p-6 text-center transition-colors",
                    dragActive
                      ? "border-primary bg-primary/5"
                      : "border-muted-foreground/25 hover:border-muted-foreground/50",
                    errors.image && "border-destructive",
                  )}
                  onDragEnter={handleDrag}
                  onDragLeave={handleDrag}
                  onDragOver={handleDrag}
                  onDrop={handleDrop}
                >
                  <Upload className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                  <div className="space-y-2">
                    <p className="text-sm font-medium">Drop your images here, or click to browse</p>
                    <p className="text-xs text-muted-foreground">PNG, JPG, GIF up to 10MB</p>
                  </div>
                  <Input
                    type="file"
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    onChange={handleFileSelect}
                    accept="image/*"
                    multiple
                  />
                </div>

                {imagePreviews.length > 0 && (
                    <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                        {imagePreviews.map((preview, index) => (
                            <div key={index} className="relative group">
                                <img
                                    src={preview || "/placeholder.svg"}
                                    alt={`Preview ${index + 1}`}
                                    className="w-full h-24 object-cover rounded-lg border"
                                />
                                <Button
                                    type="button"
                                    variant="destructive"
                                    size="icon"
                                    className="absolute top-1 right-1 h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
                                    onClick={() => removeImage(index)}
                                >
                                    <X className="h-3 w-3" />
                                </Button>
                            </div>
                        ))}
                    </div>
                )}
              </div>
              {errors.image && <p className="text-sm text-destructive">{errors.image}</p>}
            </div>

            {/* Caption */}
            <div className="space-y-2">
              <Label htmlFor="caption">Caption/Text *</Label>
              <Textarea
                id="caption"
                placeholder="Enter your broadcast message..."
                value={formData.caption}
                onChange={(e) => setFormData({ ...formData, caption: e.target.value })}
                className={errors.caption ? "border-destructive" : ""}
                rows={4}
              />
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>{formData.caption.length} characters</span>
                <span>Recommended: 100-300 characters</span>
              </div>
              {errors.caption && <p className="text-sm text-destructive">{errors.caption}</p>}
            </div>

            {/* Audience Selection */}
            <div className="space-y-3">
              <Label>Audience Selection</Label>
              <RadioGroup
                value={formData.audience}
                onValueChange={(value: "all" | "subscribed" | "non-subscribed") =>
                  setFormData({ ...formData, audience: value })
                }
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="all" id="all" />
                  <Label htmlFor="all" className="flex items-center gap-2 cursor-pointer">
                    <Users className="h-4 w-4" />
                    All Users
                    <Badge variant="outline">{userStats.total} users</Badge>
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="subscribed" id="subscribed" />
                  <Label htmlFor="subscribed" className="flex items-center gap-2 cursor-pointer">
                    <Crown className="h-4 w-4" />
                    Subscribed Users
                    <Badge variant="outline">{userStats.subscribed} users</Badge>
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="non-subscribed" id="non-subscribed" />
                  <Label htmlFor="non-subscribed" className="flex items-center gap-2 cursor-pointer">
                    <UserX className="h-4 w-4" />
                    Non-Subscribed Users
                    <Badge variant="outline">{userStats.nonSubscribed} users</Badge>
                  </Label>
                </div>
              </RadioGroup>
            </div>

            {/* Schedule Options */}
            <div className="space-y-3">
              <Label>Schedule Options</Label>
              <RadioGroup
                value={formData.schedule}
                onValueChange={(value: "now" | "later") => setFormData({ ...formData, schedule: value })}
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="now" id="now" />
                  <Label htmlFor="now" className="flex items-center gap-2 cursor-pointer">
                    <Send className="h-4 w-4" />
                    Send Now
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="later" id="later" />
                  <Label htmlFor="later" className="flex items-center gap-2 cursor-pointer">
                    <Clock className="h-4 w-4" />
                    Schedule for Later
                  </Label>
                </div>
              </RadioGroup>

              {formData.schedule === "later" && (
                <div className="grid grid-cols-2 gap-4 ml-6">
                  <div className="space-y-2">
                    <Label htmlFor="scheduledDate">Date</Label>
                    <Input
                      id="scheduledDate"
                      type="date"
                      value={formData.scheduledDate || ""}
                      onChange={(e) => setFormData({ ...formData, scheduledDate: e.target.value })}
                      className={errors.scheduledDate ? "border-destructive" : ""}
                      min={new Date().toISOString().split("T")[0]}
                    />
                    {errors.scheduledDate && <p className="text-sm text-destructive">{errors.scheduledDate}</p>}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="scheduledTime">Time</Label>
                    <Input
                      id="scheduledTime"
                      type="time"
                      value={formData.scheduledTime || ""}
                      onChange={(e) => setFormData({ ...formData, scheduledTime: e.target.value })}
                      className={errors.scheduledTime ? "border-destructive" : ""}
                    />
                    {errors.scheduledTime && <p className="text-sm text-destructive">{errors.scheduledTime}</p>}
                  </div>
                </div>
              )}
            </div>

            {/* Submit Button */}
            <div className="flex justify-end">
              <Button type="submit" disabled={isSending} className="flex items-center gap-2">
                {formData.schedule === "now" ? <Send className="h-4 w-4" /> : <Clock className="h-4 w-4" />}
                {isSending ? "Sending..." : formData.schedule === "now" ? "Send Broadcast" : "Schedule Broadcast"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Confirmation Dialog */}
      <AlertDialog open={showConfirmDialog} onOpenChange={setShowConfirmDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirm Broadcast</AlertDialogTitle>
            <AlertDialogDescription asChild>
              <div className="space-y-3">
                <p>Are you sure you want to send this broadcast?</p>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2">
                    <audienceInfo.icon className="h-4 w-4" />
                    <span>
                      <strong>Audience:</strong> {audienceInfo.label} ({audienceInfo.count} users)
                    </span>
                  </div>
                  {formData.schedule === "later" && (
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4" />
                      <span>
                        <strong>Scheduled:</strong> {formData.scheduledDate} at {formData.scheduledTime}
                      </span>
                    </div>
                  )}
                  {formData.images.length > 0 && (
                    <div className="flex items-center gap-2">
                      <ImageIcon className="h-4 w-4" />
                      <span>
                        <strong>Images:</strong> {formData.images.length} selected
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirmSend}>
              {formData.schedule === "now" ? "Send Now" : "Schedule"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
