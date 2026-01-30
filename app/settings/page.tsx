"use client"

import { useState, useEffect } from "react"
import { AdminLayout } from "@/components/admin-layout"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { toast } from "sonner"
import api from "@/lib/api"

export default function SettingsPage() {
  const [loading, setLoading] = useState(false)
  const [freeQueryLimit, setFreeQueryLimit] = useState("10")

  useEffect(() => {
    fetchSettings()
  }, [])

  const fetchSettings = async () => {
    try {
      const response = await api.get("/settings")
      const settings = response.data
      const limitSetting = settings.find((s: any) => s.key === "FREE_QUERY_LIMIT")
      if (limitSetting) {
        setFreeQueryLimit(limitSetting.value)
      }
    } catch (error) {
      toast.error("Failed to load settings")
    }
  }

  const handleSave = async () => {
    setLoading(true)
    try {
      await api.post("/settings", {
        key: "FREE_QUERY_LIMIT",
        value: freeQueryLimit,
      })
      toast.success("Settings saved successfully")
    } catch (error) {
      toast.error("Failed to save settings")
    } finally {
      setLoading(false)
    }
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Settings</h1>
          <p className="text-muted-foreground">Manage global application settings</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Bot Configuration</CardTitle>
            <CardDescription>Configure limits and behaviors for the Telegram bot</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="free-limit">Free Query Limit</Label>
              <Input
                id="free-limit"
                type="number"
                value={freeQueryLimit}
                onChange={(e) => setFreeQueryLimit(e.target.value)}
                placeholder="10"
              />
              <p className="text-sm text-muted-foreground">
                The number of free searches a new user can perform before being asked to upgrade.
              </p>
            </div>
            <Button onClick={handleSave} disabled={loading}>
              {loading ? "Saving..." : "Save Changes"}
            </Button>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  )
}