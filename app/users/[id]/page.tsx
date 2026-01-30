"use client";

import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  CreditCard,
  History,
  User,
  Calendar,
  Shield,
  Search,
  ArrowLeft,
  Trash,
  Crown,
} from "lucide-react";
import api from "@/lib/api";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { AdminLayout } from "@/components/admin-layout";

interface UserDetails {
  id: number;
  telegramId: string;
  username: string;
  firstName: string;
  lastName: string;
  photoUrl: string;
  freeQueriesUsed: number;
  paidQueriesUsed: number;
  hasSubscription: boolean;
  subscriptionEnd: string | null;
  isBlocked: boolean;
  createdAt: string;
  freeLimit?: number;
  payments: Array<{
    id: number;
    amount: number;
    currency: string;
    status: string;
    createdAt: string;
  }>;
  searchHistory: Array<{
    id: number;
    queryText: string;
    resultCount: number;
    resultsFound: boolean;
    createdAt: string;
  }>;
}

import { useParams } from "next/navigation";

export default function UserDetailsPage() {
  const params = useParams();
  const id = params?.id as string;

  const [user, setUser] = useState<UserDetails | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUserDetails = async () => {
      try {
        const response = await api.get(`/users/${id}/details`);
        setUser(response.data);
      } catch (error) {
        console.error("Failed to fetch user details", error);
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchUserDetails();
    }
  }, [id]);

  const handleDelete = async () => {
    if (
      !confirm(
        "Are you sure you want to delete this user? This action cannot be undone.",
      )
    )
      return;

    try {
      await api.delete(`/users/${id}`);
      window.location.href = "/users";
    } catch (error) {
      console.error("Failed to delete user", error);
    }
  };

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center h-full">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      </AdminLayout>
    );
  }

  if (!user) {
    return (
      <AdminLayout>
        <div className="flex flex-col items-center justify-center h-full space-y-4">
          <h1 className="text-2xl font-bold">User Not Found</h1>
          <Button asChild>
            <Link href="/users">Back to Users</Link>
          </Button>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="space-y-6 animate-in fade-in duration-500">
        <div className="flex items-center space-x-4">
          <Button variant="ghost" size="icon" asChild>
            <Link href="/users">
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>
          <div className="space-y-1">
            <h1 className="text-2xl font-bold tracking-tight">User Details</h1>
            <p className="text-sm text-muted-foreground">
              Viewing information for {user.firstName} {user.lastName}
            </p>
          </div>
          <div className="ml-auto">
            <Button variant="destructive" onClick={handleDelete}>
              <Trash className="mr-2 h-4 w-4" />
              Delete User
            </Button>
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {/* User Profile Card */}
          <Card className="md:col-span-1 border-t-4 border-t-primary shadow-sm hover:shadow-md transition-shadow">
            <CardHeader className="flex flex-row items-center space-x-4 pb-2">
              <Avatar className="h-20 w-20 border-2 border-border">
                <AvatarImage
                  src={user.photoUrl}
                  alt={user.firstName}
                  referrerPolicy="no-referrer"
                  className="object-cover"
                />
                <AvatarFallback className="bg-secondary text-secondary-foreground">
                  <User className="h-10 w-10" />
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 overflow-hidden space-y-1">
                <CardTitle className="truncate text-lg">
                  {user.firstName} {user.lastName}
                </CardTitle>
                <CardDescription className="truncate">
                  @{user.username || "No username"}
                </CardDescription>
                <Badge
                  variant={user.isBlocked ? "destructive" : "outline"}
                  className="mt-1"
                >
                  {user.isBlocked ? "Blocked" : "Active"}
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <Separator className="my-4" />
              <div className="space-y-4 text-sm">
                <div className="flex items-center">
                  <User className="mr-2 h-4 w-4 text-muted-foreground" />
                  <span className="font-medium mr-2">Telegram ID:</span>
                  <span className="text-muted-foreground">
                    {user.telegramId}
                  </span>
                </div>
                <div className="flex items-center">
                  <Calendar className="mr-2 h-4 w-4 text-muted-foreground" />
                  <span className="font-medium mr-2">Registered:</span>
                  <span className="text-muted-foreground">
                    {new Date(user.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <div className="flex items-center">
                  <Shield className="mr-2 h-4 w-4 text-muted-foreground" />
                  <span className="font-medium mr-2">Subscription:</span>
                  {user.hasSubscription ? (
                    <div className="flex flex-col">
                      <Badge variant="default" className="w-fit">
                        Premium
                      </Badge>
                      <span className="text-xs text-muted-foreground mt-1">
                        Ends:{" "}
                        {new Date(user.subscriptionEnd!).toLocaleDateString()}
                      </span>
                    </div>
                  ) : (
                    <Badge variant="secondary">Free</Badge>
                  )}
                </div>
                <div className="flex items-center">
                  <Search className="mr-2 h-4 w-4 text-muted-foreground" />
                  <span className="font-medium mr-2">Free Queries:</span>
                  <span className="text-muted-foreground">
                    {user.freeQueriesUsed} / {user.freeLimit || 10}
                  </span>
                </div>
                <div className="flex items-center">
                  <Crown className="mr-2 h-4 w-4 text-muted-foreground" />
                  <span className="font-medium mr-2">Pro Queries:</span>
                  <span className="text-muted-foreground">
                    {user.paidQueriesUsed}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Stats Cards */}
          <div className="md:col-span-1 lg:col-span-2 grid gap-4 grid-cols-2">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Total Searches
                </CardTitle>
                <Search className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {user.searchHistory.length}
                </div>
                <p className="text-xs text-muted-foreground">
                  Lifetime search queries
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Total Spent
                </CardTitle>
                <CreditCard className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {user.payments
                    .reduce((acc, curr) => acc + curr.amount, 0)
                    .toLocaleString("en-US")}{" "}
                  UZS
                </div>
                <p className="text-xs text-muted-foreground">
                  Total payments volume
                </p>
              </CardContent>
            </Card>
          </div>
        </div>

        <Tabs defaultValue="search_history" className="w-full">
          <TabsList className="grid w-full grid-cols-2 max-w-[400px]">
            <TabsTrigger value="search_history">
              <History className="mr-2 h-4 w-4" />
              Search History
            </TabsTrigger>
            <TabsTrigger value="payments">
              <CreditCard className="mr-2 h-4 w-4" />
              Payments
            </TabsTrigger>
          </TabsList>

          <TabsContent value="search_history" className="mt-4">
            <Card>
              <CardHeader>
                <CardTitle>Search History</CardTitle>
                <CardDescription>
                  Recent queries made by this user
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[400px] w-full rounded-md border p-4">
                  {user.searchHistory.length > 0 ? (
                    <div className="space-y-4">
                      {user.searchHistory.map((query) => (
                        <div
                          key={query.id}
                          className="flex items-start justify-between border-b pb-4 last:border-0 last:pb-0"
                        >
                          <div className="space-y-1">
                            <p className="text-sm font-medium leading-none">
                              "{query.queryText}"
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {new Date(query.createdAt).toLocaleString()}
                            </p>
                          </div>
                          <Badge
                            variant={
                              query.resultsFound ? "default" : "secondary"
                            }
                          >
                            {query.resultCount} results
                          </Badge>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="flex h-full items-center justify-center text-muted-foreground">
                      No search history available
                    </div>
                  )}
                </ScrollArea>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="payments" className="mt-4">
            <Card>
              <CardHeader>
                <CardTitle>Payment History</CardTitle>
                <CardDescription>
                  All transactions for this user
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>ID</TableHead>
                      <TableHead>Amount</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {user.payments.length > 0 ? (
                      user.payments.map((payment) => (
                        <TableRow key={payment.id}>
                          <TableCell className="font-medium">
                            #{payment.id}
                          </TableCell>
                          <TableCell>
                            {payment.amount.toLocaleString()} {payment.currency}
                          </TableCell>
                          <TableCell>
                            {new Date(payment.createdAt).toLocaleDateString()}
                          </TableCell>
                          <TableCell>
                            <Badge
                              variant={
                                payment.status === "completed"
                                  ? "default"
                                  : "destructive"
                              }
                            >
                              {payment.status}
                            </Badge>
                          </TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={4} className="h-24 text-center">
                          No payments found.
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </AdminLayout>
  );
}
