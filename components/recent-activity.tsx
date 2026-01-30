"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import api from "@/lib/api"
import { formatDistanceToNow } from "date-fns"

export function RecentActivity() {
  const [data, setData] = useState({
    recentUsers: [],
    recentSearches: [],
  })

  useEffect(() => {
    async function fetchData() {
      try {
        const response = await api.get("/dashboard/recent-activity")
        setData(response.data)
      } catch (error) {
        console.error("Failed to fetch recent activity", error)
      }
    }
    fetchData()
  }, [])

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Recent Users</CardTitle>
          <CardDescription>Latest user registrations</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {data.recentUsers.map((user: any) => (
            <div key={user.id} className="flex items-center space-x-4">
              <Avatar className="h-8 w-8">
                <AvatarImage src={user.avatar} />
                <AvatarFallback>{user.initials}</AvatarFallback>
              </Avatar>
              <div className="flex-1 space-y-1">
                <p className="text-sm font-medium leading-none">{user.name}</p>
                <p className="text-sm text-muted-foreground">{user.email}</p>
              </div>
              <div className="flex items-center space-x-2">
                <div className="text-xs text-muted-foreground">
                  {/* Since user doesn't have joinedAt field in API response yet, using createdAt if available or mock */}
                  Joined
                </div>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Recent Searches</CardTitle>
          <CardDescription>Latest search queries from users</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {data.recentSearches.map((search: any) => (
            <div key={search.id} className="flex items-center justify-between space-x-4">
              <div className="flex-1 space-y-1">
                <p className="text-sm font-medium leading-none truncate">{search.query}</p>
                <p className="text-sm text-muted-foreground">
                  by {search.user} • {formatDistanceToNow(new Date(search.time), { addSuffix: true })}
                </p>
              </div>
              {/* <Badge variant={search.resultsFound ? "default" : "destructive"}>
                {search.resultsFound ? "Found" : "No Results"}
              </Badge> */}
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  )
}
