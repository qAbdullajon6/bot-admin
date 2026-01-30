"use client"

import { useState, useEffect } from "react"
import api from "@/lib/api"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Search, Filter, Users, Crown, UserX, Clock, ImageIcon } from "lucide-react"

interface Broadcast {
  id: string
  dateSent: string
  audience: "all" | "subscribed" | "non-subscribed"
  caption: string
  hasImage: boolean
  status: "sent" | "scheduled" | "failed"
  recipientCount: number
  deliveredCount?: number
}

// Mock data
const mockBroadcasts: Broadcast[] = [
  {
    id: "1",
    dateSent: "2024-03-15T14:30:00Z",
    audience: "all",
    caption: "🚀 Exciting news! We've just launched our new AI-powered search feature. Try it now and discover...",
    hasImage: true,
    status: "sent",
    recipientCount: 2847,
    deliveredCount: 2834,
  },
  {
    id: "2",
    dateSent: "2024-03-14T10:15:00Z",
    audience: "subscribed",
    caption: "Premium users: Get ready for exclusive access to our advanced analytics dashboard coming next week!",
    hasImage: false,
    status: "sent",
    recipientCount: 573,
    deliveredCount: 571,
  },
  {
    id: "3",
    dateSent: "2024-03-13T16:45:00Z",
    audience: "non-subscribed",
    caption: "Don't miss out! Upgrade to premium and unlock unlimited searches, priority support, and more...",
    hasImage: true,
    status: "sent",
    recipientCount: 2274,
    deliveredCount: 2201,
  },
  {
    id: "4",
    dateSent: "2024-03-16T09:00:00Z",
    audience: "all",
    caption: "Scheduled maintenance tonight from 2-4 AM UTC. Service may be temporarily unavailable.",
    hasImage: false,
    status: "scheduled",
    recipientCount: 2847,
  },
  {
    id: "5",
    dateSent: "2024-03-12T12:00:00Z",
    audience: "subscribed",
    caption: "Weekly digest: Your search analytics and trending topics from the past week are ready!",
    hasImage: false,
    status: "failed",
    recipientCount: 573,
    deliveredCount: 0,
  },
]

export function BroadcastHistory() {
  const [broadcasts, setBroadcasts] = useState<Broadcast[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [audienceFilter, setAudienceFilter] = useState<string>("all")

  useEffect(() => {
    fetchHistory()
  }, [])

  const fetchHistory = async () => {
    try {
      const response = await api.get('/bot/history')
      const mappedBroadcasts = response.data.map((b: any) => ({
        id: b.id.toString(),
        dateSent: b.createdAt,
        audience: b.audience,
        caption: b.message,
        hasImage: !!b.imagePath,
        status: b.status,
        recipientCount: b.recipientCount,
        deliveredCount: b.deliveredCount,
      }))
      setBroadcasts(mappedBroadcasts)
    } catch (error) {
      console.error("Failed to fetch broadcast history", error)
    }
  }

  const filteredBroadcasts = broadcasts.filter((broadcast) => {
    const matchesSearch = broadcast.caption.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus =
      statusFilter === "all" ||
      (statusFilter === "sent" && broadcast.status === "sent") ||
      (statusFilter === "scheduled" && broadcast.status === "scheduled") ||
      (statusFilter === "failed" && broadcast.status === "failed")
    const matchesAudience =
      audienceFilter === "all" ||
      (audienceFilter === "all-users" && broadcast.audience === "all") ||
      (audienceFilter === "subscribed" && broadcast.audience === "subscribed") ||
      (audienceFilter === "non-subscribed" && broadcast.audience === "non-subscribed")

    return matchesSearch && matchesStatus && matchesAudience
  })

  const getAudienceInfo = (audience: string) => {
    switch (audience) {
      case "all":
        return { label: "All Users", icon: Users, color: "default" as const }
      case "subscribed":
        return { label: "Subscribed", icon: Crown, color: "default" as const }
      case "non-subscribed":
        return { label: "Non-Subscribed", icon: UserX, color: "secondary" as const }
      default:
        return { label: "Unknown", icon: Users, color: "secondary" as const }
    }
  }

  const getStatusInfo = (status: string) => {
    switch (status) {
      case "sent":
        return { label: "Sent", color: "default" as const }
      case "scheduled":
        return { label: "Scheduled", color: "secondary" as const }
      case "failed":
        return { label: "Failed", color: "destructive" as const }
      default:
        return { label: "Unknown", color: "secondary" as const }
    }
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return {
      date: date.toLocaleDateString(),
      time: date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    }
  }

  const truncateCaption = (caption: string, maxLength = 80) => {
    return caption.length > maxLength ? caption.substring(0, maxLength) + "..." : caption
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Broadcast History</CardTitle>
        <CardDescription>View and manage your sent and scheduled broadcast messages</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex items-center space-x-4 mb-6">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search broadcasts..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-8"
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[150px]">
              <Filter className="mr-2 h-4 w-4" />
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="sent">Sent</SelectItem>
              <SelectItem value="scheduled">Scheduled</SelectItem>
              <SelectItem value="failed">Failed</SelectItem>
            </SelectContent>
          </Select>
          <Select value={audienceFilter} onValueChange={setAudienceFilter}>
            <SelectTrigger className="w-[180px]">
              <Users className="mr-2 h-4 w-4" />
              <SelectValue placeholder="Audience" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Audiences</SelectItem>
              <SelectItem value="all-users">All Users</SelectItem>
              <SelectItem value="subscribed">Subscribed Users</SelectItem>
              <SelectItem value="non-subscribed">Non-Subscribed Users</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date Sent</TableHead>
                <TableHead>Audience</TableHead>
                <TableHead className="w-[40%]">Caption Preview</TableHead>
                <TableHead>Recipients</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Delivery Rate</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredBroadcasts.map((broadcast) => {
                const { date, time } = formatDate(broadcast.dateSent)
                const audienceInfo = getAudienceInfo(broadcast.audience)
                const statusInfo = getStatusInfo(broadcast.status)
                const deliveryRate =
                  broadcast.deliveredCount && broadcast.recipientCount
                    ? ((broadcast.deliveredCount / broadcast.recipientCount) * 100).toFixed(1)
                    : null

                return (
                  <TableRow key={broadcast.id}>
                    <TableCell>
                      <div className="flex flex-col">
                        <span className="font-medium">{date}</span>
                        <span className="text-xs text-muted-foreground">{time}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={audienceInfo.color} className="flex items-center gap-1 w-fit">
                        <audienceInfo.icon className="h-3 w-3" />
                        {audienceInfo.label}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-start gap-2">
                        {broadcast.hasImage && (
                          <ImageIcon className="h-4 w-4 text-muted-foreground mt-0.5 flex-shrink-0" />
                        )}
                        <span className="text-sm">{truncateCaption(broadcast.caption)}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">{broadcast.recipientCount.toLocaleString()}</Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant={statusInfo.color}>{statusInfo.label}</Badge>
                    </TableCell>
                    <TableCell>
                      {deliveryRate ? (
                        <div className="flex flex-col">
                          <span className="font-medium">{deliveryRate}%</span>
                          <span className="text-xs text-muted-foreground">
                            {broadcast.deliveredCount?.toLocaleString()} delivered
                          </span>
                        </div>
                      ) : broadcast.status === "scheduled" ? (
                        <Badge variant="secondary">
                          <Clock className="mr-1 h-3 w-3" />
                          Pending
                        </Badge>
                      ) : (
                        <span className="text-muted-foreground">—</span>
                      )}
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </div>

        {filteredBroadcasts.length === 0 && (
          <div className="text-center py-8 text-muted-foreground">
            {searchTerm || statusFilter !== "all" || audienceFilter !== "all"
              ? "No broadcasts found matching your criteria."
              : "No broadcasts sent yet."}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
