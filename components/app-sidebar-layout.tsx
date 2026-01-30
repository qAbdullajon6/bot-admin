"use client";

import { usePathname, useRouter } from "next/navigation";
import { AdminSidebar } from "@/components/admin-sidebar";
import { useEffect, useState } from "react";

export function AppSidebarLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const isLoginPage = pathname === "/login" || pathname === "/register";

  const [authorized, setAuthorized] = useState(false);
  const [isChecking, setIsChecking] = useState(true);

  useEffect(() => {
    // If it's a public page, no need to check token
    if (isLoginPage) {
      setIsChecking(false);
      return;
    }

    const token = localStorage.getItem("token");
    if (!token) {
      router.push("/login");
    } else {
      setAuthorized(true);
    }
    setIsChecking(false);
  }, [pathname, isLoginPage, router]);

  // While checking auth status for protected routes, show nothing or a spinner
  // This prevents the sidebar from flashing for a split second
  if (!isLoginPage && (isChecking || !authorized)) {
    return null; // Or a loading spinner
  }

  if (isLoginPage) {
    return <main className="min-h-screen w-full">{children}</main>;
  }

  return (
    <div className="flex min-h-screen">
      <div className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 bg-sidebar border-r border-sidebar-border z-50">
        <AdminSidebar />
      </div>
      <main className="flex-1 md:pl-64 bg-background">{children}</main>
    </div>
  );
}
