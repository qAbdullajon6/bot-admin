"use client"
import Link from "next/link"

import { useState } from "react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { MoreHorizontal, Search, Filter, Eye, Ban, UserCheck, Crown, CloudOff as CrownOff, Trash } from "lucide-react"
import { UserDetailsModal } from "./user-details-modal"
import api from "@/lib/api"
import { useEffect } from "react"

interface User {
  id: string
  telegramId: string
  telegramName: string
  registrationDate: string
  freeQueriesUsed: number
  paidQueriesUsed: number
  subscriptionStatus: "Active" | "Inactive"
  subscriptionEndDate: string | null
  isBlocked: boolean
  totalSearches: number
  paymentHistory: Array<{
    id: string
    amount: number
    date: string
    status: "Success" | "Failed"
  }>
}

// Mock data
// Mock data
const mockUsers: User[] = [
  {
    id: "1",
    telegramId: "123456789",
    telegramName: "Alex Johnson",
    registrationDate: "2024-01-15",
    freeQueriesUsed: 8,
    paidQueriesUsed: 50,
    subscriptionStatus: "Active",
    subscriptionEndDate: "2024-12-15",
    isBlocked: false,
    totalSearches: 156,
    paymentHistory: [
      { id: "p1", amount: 9.99, date: "2024-01-15", status: "Success" },
      { id: "p2", amount: 9.99, date: "2024-02-15", status: "Success" },
    ],
  },
  {
    id: "2",
    telegramId: "987654321",
    telegramName: "Sarah Chen",
    registrationDate: "2024-02-20",
    freeQueriesUsed: 10,
    paidQueriesUsed: 0,
    subscriptionStatus: "Inactive",
    subscriptionEndDate: null,
    isBlocked: false,
    totalSearches: 23,
    paymentHistory: [],
  },
]

export function UsersTable() {
  const [users, setUsers] = useState<User[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [selectedUser, setSelectedUser] = useState<User | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [freeQueryLimit, setFreeQueryLimit] = useState<number>(10)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    setIsLoading(true)
    try {
      const [usersResponse, settingsResponse] = await Promise.all([
        api.get('/users'),
        api.get('/settings')
      ])

      const mappedUsers = usersResponse.data.map((user: any) => ({
        id: user.id.toString(),
        telegramId: user.telegramId || "N/A",
        telegramName: user.username ? `@${user.username}` : (user.firstName || "N/A"),
        registrationDate: user.createdAt || new Date().toISOString(),
        freeQueriesUsed: user.freeQueriesUsed || 0,
        paidQueriesUsed: user.paidQueriesUsed || 0,
        subscriptionStatus: user.hasSubscription ? "Active" : "Inactive",
        subscriptionEndDate: user.subscriptionEnd,
        isBlocked: user.isBlocked || false,
        totalSearches: 0,
        paymentHistory: []
      }))
      setUsers(mappedUsers)

      const limitSetting = settingsResponse.data.find((s: any) => s.key === 'FREE_QUERY_LIMIT')
      if (limitSetting) {
        setFreeQueryLimit(parseInt(limitSetting.value, 10))
      }
    } catch (error) {
      console.error("Failed to fetch data", error)
    } finally {
      setIsLoading(false)
    }
  }

  const filteredUsers = users.filter((user) => {
    const matchesSearch =
      user.telegramName.toLowerCase().includes(searchTerm.toLowerCase()) || user.telegramId.includes(searchTerm)
    const matchesStatus =
      statusFilter === "all" ||
      (statusFilter === "active" && user.subscriptionStatus === "Active") ||
      (statusFilter === "inactive" && user.subscriptionStatus === "Inactive") ||
      (statusFilter === "blocked" && user.isBlocked)
    return matchesSearch && matchesStatus
  })

  const handleViewUser = (user: User) => {
    // Navigate to user details page
    window.location.href = `/users/${user.id}`;
  }

  const handleToggleBlock = async (userId: string) => {
    const user = users.find(u => u.id === userId);
    if (!user) return;

    try {
      await api.patch(`/users/${userId}`, { isBlocked: !user.isBlocked });
      setUsers(users.map((user) => (user.id === userId ? { ...user, isBlocked: !user.isBlocked } : user)))
    } catch (error) {
      console.error("Failed to toggle block", error)
    }
  }

  const handleToggleSubscription = async (userId: string) => {
    const user = users.find(u => u.id === userId);
    if (!user) return;
    
    const newStatus = user.subscriptionStatus === "Active" ? "Inactive" : "Active";
    // Set for 1 month by default if activating
    const newEndDate = newStatus === "Active" ? new Date(new Date().setMonth(new Date().getMonth() + 1)).toISOString() : null;

    try {
      await api.patch(`/users/${userId}`, { 
        hasSubscription: newStatus === "Active",
        subscriptionEnd: newEndDate
      });
      
      setUsers(
        users.map((user) =>
          user.id === userId
            ? {
                ...user,
                subscriptionStatus: newStatus,
                subscriptionEndDate: newEndDate,
              }
            : user,
        ),
      )
    } catch (error) {
      console.error("Failed to toggle subscription", error)
    }
  }

  const handleDeleteUser = async (userId: string) => {
    if (!confirm("Are you sure you want to delete this user? This action cannot be undone.")) return;

    try {
      await api.delete(`/users/${userId}`);
      setUsers(users.filter((user) => user.id !== userId));
    } catch (error) {
      console.error("Failed to delete user", error);
    }
  }

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>Users</CardTitle>
          <CardDescription>Manage your bot users, their subscriptions, and access permissions</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center space-x-4 mb-6">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search users..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-8"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[180px]">
                <Filter className="mr-2 h-4 w-4" />
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Users</SelectItem>
                <SelectItem value="active">Active Subscription</SelectItem>
                <SelectItem value="inactive">No Subscription</SelectItem>
                <SelectItem value="blocked">Blocked Users</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>User ID</TableHead>
                  <TableHead>Telegram Name</TableHead>
                  <TableHead>Registration Date</TableHead>
                  <TableHead>Query Usage</TableHead>
                  <TableHead>Subscription Status</TableHead>
                  <TableHead>Subscription End Date</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredUsers.map((user) => (
                  <TableRow key={user.id}>
                    <TableCell className="font-medium">{user.telegramId}</TableCell>
                    <TableCell>{user.telegramName}</TableCell>
                    <TableCell>{new Date(user.registrationDate).toLocaleDateString()}</TableCell>
                    <TableCell>
                      <div className="flex flex-col gap-1">
                        <span className="text-xs text-muted-foreground whitespace-nowrap">
                           Free: <b>{user.freeQueriesUsed}/{freeQueryLimit}</b>
                        </span>
                        {user.paidQueriesUsed > 0 && (
                          <span className="text-xs text-primary font-medium whitespace-nowrap">
                             Pro: <b>{user.paidQueriesUsed}</b>
                          </span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={user.subscriptionStatus === "Active" ? "default" : "secondary"}>
                        {user.subscriptionStatus}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {user.subscriptionEndDate ? new Date(user.subscriptionEndDate).toLocaleDateString() : "—"}
                    </TableCell>
                    <TableCell>
                      <Badge variant={user.isBlocked ? "destructive" : "default"}>
                        {user.isBlocked ? "Blocked" : "Active"}
                      </Badge>
                    </TableCell>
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
                          <DropdownMenuItem asChild>
                            <Link href={`/users/${user.id}`} className="cursor-pointer flex items-center">
                              <Eye className="mr-2 h-4 w-4" />
                              View Details
                            </Link>
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem onClick={() => handleToggleBlock(user.id)}>
                            {user.isBlocked ? (
                              <>
                                <UserCheck className="mr-2 h-4 w-4" />
                                Unblock User
                              </>
                            ) : (
                              <>
                                <Ban className="mr-2 h-4 w-4" />
                                Block User
                              </>
                            )}
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleToggleSubscription(user.id)}>
                            {user.subscriptionStatus === "Active" ? (
                              <>
                                <CrownOff className="mr-2 h-4 w-4" />
                                Remove Subscription
                              </>
                            ) : (
                              <>
                                <Crown className="mr-2 h-4 w-4" />
                                Add Subscription
                              </>
                            )}
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem onClick={() => handleDeleteUser(user.id)} className="text-destructive focus:text-destructive">
                             <Trash className="mr-2 h-4 w-4" />
                             Delete User
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {filteredUsers.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">No users found matching your criteria.</div>
          )}
        </CardContent>
      </Card>

    </>
  )
}
