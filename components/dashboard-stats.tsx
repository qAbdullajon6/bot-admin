"use client";

import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Users,
  DollarSign,
  Search,
  CreditCard,
  TrendingUp,
  TrendingDown,
  Activity,
} from "lucide-react";

interface StatCardProps {
  title: string;
  value: string | number;
  description: string;
  icon: React.ElementType;
  trend?: "up" | "down";
  trendValue?: string;
}

function StatCard({
  title,
  value,
  description,
  icon: Icon,
  trend,
  trendValue,
}: StatCardProps) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <Icon className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        <div className="flex items-center text-xs text-muted-foreground">
          {trend && trendValue && (
            <>
              {trend === "up" ? (
                <TrendingUp className="mr-1 h-3 w-3 text-green-500" />
              ) : (
                <TrendingDown className="mr-1 h-3 w-3 text-red-500" />
              )}
              <span
                className={trend === "up" ? "text-green-500" : "text-red-500"}
              >
                {trendValue}
              </span>
              <span className="ml-1">{description}</span>
            </>
          )}
          {!trend && description}
        </div>
      </CardContent>
    </Card>
  );
}

export function DashboardStats() {
  const [data, setData] = React.useState({
    totalUsers: 0,
    activeSubscriptions: 0,
    totalDocuments: 0,
    totalSearches: 0,
  });

  React.useEffect(() => {
    async function fetchData() {
      try {
        const { default: api } = await import("@/lib/api");
        const response = await api.get("/dashboard/stats");
        setData(response.data);
      } catch (error) {
        console.error("Failed to fetch dashboard stats", error);
      }
    }
    fetchData();
  }, []);

  const stats = [
    {
      title: "Total Users",
      value: data.totalUsers.toString(),
      description: "Registered users",
      icon: Users,
    },
    {
      title: "Active Subscriptions",
      value: data.activeSubscriptions.toString(),
      description: "Premium users",
      icon: CreditCard,
    },
    {
      title: "Total Documents",
      value: data.totalDocuments.toString(),
      description: "Uploaded files",
      icon: Search,
    },
    {
      title: "Total Searches",
      value: data.totalSearches.toString(),
      description: "All time queries",
      icon: Activity,
    },
  ]

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat) => (
        <StatCard key={stat.title} {...stat} />
      ))}
    </div>
  );
}
