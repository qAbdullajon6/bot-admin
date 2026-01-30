"use client"

import { usePathname } from "next/navigation"
import { AdminSidebar } from "@/components/admin-sidebar"

export function AppSidebarLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const isLoginPage = pathname === "/login" || pathname === "/register"

  if (isLoginPage) {
    return <main className="min-h-screen w-full">{children}</main>
  }

  return (
    <div className="flex min-h-screen">
      <div className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 bg-sidebar border-r border-sidebar-border z-50">
        <AdminSidebar />
      </div>
      <main className="flex-1 md:pl-64 bg-background">
        {children}
      </main>
    </div>
  )
}
