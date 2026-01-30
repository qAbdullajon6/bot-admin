"use client"

import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

interface User {
  id: string
  telegramId: string
  telegramName: string
  registrationDate: string
  freeSearchesUsed: number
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

interface UserDetailsModalProps {
  user: User | null
  isOpen: boolean
  onClose: () => void
}

export function UserDetailsModal({ user, isOpen, onClose }: UserDetailsModalProps) {
  if (!user) return null

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>User Details</DialogTitle>
          <DialogDescription>Complete information for {user.telegramName}</DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* User Information */}
          <Card>
            <CardHeader>
              <CardTitle>User Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Telegram ID</label>
                  <p className="text-sm font-mono">{user.telegramId}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Telegram Name</label>
                  <p className="text-sm">{user.telegramName}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Registration Date</label>
                  <p className="text-sm">{new Date(user.registrationDate).toLocaleDateString()}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Account Status</label>
                  <div className="flex gap-2 mt-1">
                    <Badge variant={user.isBlocked ? "destructive" : "default"}>
                      {user.isBlocked ? "Blocked" : "Active"}
                    </Badge>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Usage Statistics */}
          <Card>
            <CardHeader>
              <CardTitle>Usage Statistics</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-4">
                <div className="text-center">
                  <p className="text-2xl font-bold text-primary">{user.freeSearchesUsed}</p>
                  <p className="text-sm text-muted-foreground">Free Searches Used</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-primary">{user.totalSearches}</p>
                  <p className="text-sm text-muted-foreground">Total Searches</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-primary">{user.totalSearches - user.freeSearchesUsed}</p>
                  <p className="text-sm text-muted-foreground">Premium Searches</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Subscription Information */}
          <Card>
            <CardHeader>
              <CardTitle>Subscription Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Status</label>
                  <div className="mt-1">
                    <Badge variant={user.subscriptionStatus === "Active" ? "default" : "secondary"}>
                      {user.subscriptionStatus}
                    </Badge>
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">End Date</label>
                  <p className="text-sm">
                    {user.subscriptionEndDate
                      ? new Date(user.subscriptionEndDate).toLocaleDateString()
                      : "No active subscription"}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Payment History */}
          <Card>
            <CardHeader>
              <CardTitle>Payment History</CardTitle>
              <CardDescription>
                {user.paymentHistory.length === 0
                  ? "No payment history available"
                  : `${user.paymentHistory.length} payment(s) on record`}
              </CardDescription>
            </CardHeader>
            {user.paymentHistory.length > 0 && (
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Payment ID</TableHead>
                      <TableHead>Amount</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {user.paymentHistory.map((payment) => (
                      <TableRow key={payment.id}>
                        <TableCell className="font-mono text-sm">{payment.id}</TableCell>
                        <TableCell>${payment.amount.toFixed(2)}</TableCell>
                        <TableCell>{new Date(payment.date).toLocaleDateString()}</TableCell>
                        <TableCell>
                          <Badge variant={payment.status === "Success" ? "default" : "destructive"}>
                            {payment.status}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            )}
          </Card>
        </div>
      </DialogContent>
    </Dialog>
  )
}
