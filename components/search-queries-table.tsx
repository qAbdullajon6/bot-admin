"use client"

import { useState, useEffect } from "react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Search, Filter, Calendar, TrendingUp, TrendingDown } from "lucide-react"
import api from "@/lib/api"

interface SearchQuery {
  id: string
  queryText: string
  user: string
  userId: string
  timestamp: string
  resultsFound: boolean
  resultCount?: number
}

// Mock data
const mockQueries: SearchQuery[] = [
  {
    id: "1",
    queryText: "machine learning algorithms",
    user: "@alexj",
    userId: "123456789",
    timestamp: "2024-03-15T14:30:00Z",
    resultsFound: true,
    resultCount: 15,
  },
  {
    id: "2",
    queryText: "react hooks tutorial",
    user: "@sarahc",
    userId: "987654321",
    timestamp: "2024-03-15T14:25:00Z",
    resultsFound: true,
    resultCount: 8,
  },
  {
    id: "3",
    queryText: "blockchain technology basics",
    user: "@mikew",
    userId: "456789123",
    timestamp: "2024-03-15T14:20:00Z",
    resultsFound: false,
    resultCount: 0,
  },
  {
    id: "4",
    queryText: "python data analysis",
    user: "@emmad",
    userId: "789123456",
    timestamp: "2024-03-15T14:15:00Z",
    resultsFound: true,
    resultCount: 12,
  },
  {
    id: "5",
    queryText: "artificial intelligence ethics",
    user: "@tomb",
    userId: "321654987",
    timestamp: "2024-03-15T14:10:00Z",
    resultsFound: true,
    resultCount: 6,
  },
  {
    id: "6",
    queryText: "quantum computing principles",
    user: "@alexj",
    userId: "123456789",
    timestamp: "2024-03-15T14:05:00Z",
    resultsFound: false,
    resultCount: 0,
  },
  {
    id: "7",
    queryText: "web development best practices",
    user: "@sarahc",
    userId: "987654321",
    timestamp: "2024-03-15T14:00:00Z",
    resultsFound: true,
    resultCount: 20,
  },
  {
    id: "8",
    queryText: "database optimization techniques",
    user: "@mikew",
    userId: "456789123",
    timestamp: "2024-03-15T13:55:00Z",
    resultsFound: true,
    resultCount: 9,
  },
  {
    id: "9",
    queryText: "cybersecurity fundamentals",
    user: "@emmad",
    userId: "789123456",
    timestamp: "2024-03-15T13:50:00Z",
    resultsFound: true,
    resultCount: 14,
  },
  {
    id: "10",
    queryText: "cloud computing architecture",
    user: "@tomb",
    userId: "321654987",
    timestamp: "2024-03-15T13:45:00Z",
    resultsFound: false,
    resultCount: 0,
  },
]

export function SearchQueriesTable() {
  const [queries, setQueries] = useState<SearchQuery[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [resultFilter, setResultFilter] = useState<string>("all")
  const [dateFilter, setDateFilter] = useState<string>("all")

  useEffect(() => {
    fetchQueries(dateFilter)
  }, [dateFilter])

  const fetchQueries = async (period: string = 'all') => {
    try {
      const response = await api.get(`/search/history?period=${period}`)
      const mappedQueries = response.data.map((q: any) => ({
        id: q.id.toString(),
        queryText: q.queryText,
        user: q.username ? `@${q.username}` : (q.userId || "Anonymous"),
        userId: q.userId || "N/A",
        timestamp: q.createdAt,
        resultsFound: q.resultsFound,
        resultCount: q.resultCount
      }))
      setQueries(mappedQueries)
    } catch (error) {
      console.error("Failed to fetch search queries", error)
    }
  }

  const filteredQueries = queries.filter((query) => {
    const matchesSearch =
      query.queryText.toLowerCase().includes(searchTerm.toLowerCase()) ||
      query.user.toLowerCase().includes(searchTerm.toLowerCase())

    const matchesResult =
      resultFilter === "all" ||
      (resultFilter === "found" && query.resultsFound) ||
      (resultFilter === "not-found" && !query.resultsFound)

    return matchesSearch && matchesResult
  })

  const totalQueries = queries.length
  const successfulQueries = queries.filter((q) => q.resultsFound).length
  const failedQueries = totalQueries - successfulQueries
  const successRate = totalQueries > 0 ? ((successfulQueries / totalQueries) * 100).toFixed(1) : "0"

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp)
    return {
      date: date.toLocaleDateString(),
      time: date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    }
  }

  return (
    <div className="space-y-6">
      {/* Statistics Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Queries</CardTitle>
            <Search className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalQueries}</div>
            <p className="text-xs text-muted-foreground">All time searches</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Successful Queries</CardTitle>
            <TrendingUp className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{successfulQueries}</div>
            <p className="text-xs text-muted-foreground">Results found</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Failed Queries</CardTitle>
            <TrendingDown className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{failedQueries}</div>
            <p className="text-xs text-muted-foreground">No results found</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Success Rate</CardTitle>
            <Filter className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{successRate}%</div>
            <p className="text-xs text-muted-foreground">Query success rate</p>
          </CardContent>
        </Card>
      </div>

      {/* Main Table */}
      <Card>
        <CardHeader>
          <CardTitle>Search Queries</CardTitle>
          <CardDescription>Monitor user search queries and analyze search patterns</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center space-x-4 mb-6">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search queries or users..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-8"
              />
            </div>
            <Select value={resultFilter} onValueChange={setResultFilter}>
              <SelectTrigger className="w-[180px]">
                <Filter className="mr-2 h-4 w-4" />
                <SelectValue placeholder="Filter by results" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Queries</SelectItem>
                <SelectItem value="found">Results Found</SelectItem>
                <SelectItem value="not-found">No Results</SelectItem>
              </SelectContent>
            </Select>
            <Select value={dateFilter} onValueChange={setDateFilter}>
              <SelectTrigger className="w-[180px]">
                <Calendar className="mr-2 h-4 w-4" />
                <SelectValue placeholder="Filter by date" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Time</SelectItem>
                <SelectItem value="today">Today</SelectItem>
                <SelectItem value="week">This Week</SelectItem>
                <SelectItem value="month">This Month</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[40%]">Query Text</TableHead>
                  <TableHead>User</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Time</TableHead>
                  <TableHead>Results Found</TableHead>
                  <TableHead className="text-right">Result Count</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredQueries.map((query) => {
                  const { date, time } = formatTimestamp(query.timestamp)
                  return (
                    <TableRow key={query.id}>
                      <TableCell className="font-medium">
                        <div className="max-w-md truncate" title={query.queryText}>
                          {query.queryText}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col">
                          <span className="font-medium">{query.user}</span>
                          <span className="text-xs text-muted-foreground font-mono">{query.userId}</span>
                        </div>
                      </TableCell>
                      <TableCell>{date}</TableCell>
                      <TableCell>{time}</TableCell>
                      <TableCell>
                        <Badge variant={query.resultsFound ? "default" : "destructive"}>
                          {query.resultsFound ? "Yes" : "No"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        {query.resultsFound ? (
                          <Badge variant="outline">{query.resultCount}</Badge>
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

          {filteredQueries.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              {searchTerm || resultFilter !== "all"
                ? "No queries found matching your criteria."
                : "No search queries recorded yet."}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
