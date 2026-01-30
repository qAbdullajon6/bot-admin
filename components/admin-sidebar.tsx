"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { toast } from "sonner";
import {
  BarChart3,
  Users,
  FileText,
  Search,
  BookOpen,
  Megaphone,
  CreditCard,
  Menu,
  Bot,
  Settings,
  Moon,
  Sun,
  LogOut,
} from "lucide-react";
import { useTheme } from "next-themes";

const navigation = [
  {
    name: "Dashboard",
    href: "/",
    icon: BarChart3,
  },
  {
    name: "User Management",
    href: "/users",
    icon: Users,
  },
  {
    name: "Documents",
    href: "/documents",
    icon: FileText,
  },
  {
    name: "Search Documents",
    href: "/search-documents",
    icon: Search,
  },
  {
    name: "Search Queries",
    href: "/queries",
    icon: BookOpen,
  },
  {
    name: "Synonyms",
    href: "/synonyms",
    icon: BookOpen,
  },
  {
    name: "Broadcasts",
    href: "/broadcasts",
    icon: Megaphone,
  },
  {
    name: "Payments",
    href: "/payments",
    icon: CreditCard,
  },
  {
    name: "Settings",
    href: "/settings",
    icon: Settings,
  },
];

interface SidebarProps {
  className?: string;
  onNavigate?: () => void;
}

export function AdminSidebar({ className, onNavigate }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { setTheme, theme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleThemeToggle = () => {
    if (!mounted) return;
    setTheme(theme === "dark" ? "light" : "dark");
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    toast.success("Logged out successfully");
    router.push("/login");
  };

  return (
    <div className={cn("flex flex-col h-full", className)}>
      <div className="space-y-4 py-4 flex flex-col flex-1">
        <div className="px-3 py-2 flex-1">
          <div className="flex items-center gap-2 px-4 py-2">
            <img
              src="/favicon.ico"
              alt="Bot Logo"
              className="h-8 w-8 object-cover rounded-xl border shadow-sm"
            />
            <h2 className="text-lg font-semibold tracking-tight">Bot Admin</h2>
          </div>
          <div className="space-y-1 mt-4">
            {navigation.map((item) => (
              <Button
                key={item.name}
                variant={pathname === item.href ? "secondary" : "ghost"}
                className={cn(
                  "w-full justify-start transition-colors",
                  pathname === item.href
                    ? "bg-primary text-accent-foreground hover:bg-primary hover:text-accent-foreground"
                    : "hover:!bg-primary/50 hover:text-accent-foreground",
                )}
                asChild
              >
                <Link href={item.href} onClick={onNavigate}>
                  <item.icon className="mr-2 h-4 w-4" />
                  {item.name}
                </Link>
              </Button>
            ))}
          </div>
        </div>

        <div className="px-3 py-2 border-t border-border mt-auto">
          <div className="space-y-1 pt-2">
            <Button
              variant="ghost"
              className="w-full justify-start hover:!bg-primary/50 hover:text-accent-foreground"
              onClick={handleThemeToggle}
              disabled={!mounted}
            >
              {!mounted ? (
                <Moon className="mr-2 h-4 w-4" />
              ) : theme === "dark" ? (
                <Sun className="mr-2 h-4 w-4" />
              ) : (
                <Moon className="mr-2 h-4 w-4" />
              )}
              Toggle Theme
            </Button>
            <Button
              variant="ghost"
              className="w-full justify-start hover:bg-destructive/10 hover:text-destructive text-destructive"
              onClick={handleLogout}
            >
              <LogOut className="mr-2 h-4 w-4" />
              Logout
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function MobileSidebar() {
  const [open, setOpen] = useState(false);

  const handleNavigate = () => {
    setOpen(false);
  };

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button
          variant="ghost"
          className="mr-2 px-0 text-base hover:bg-transparent focus-visible:bg-transparent focus-visible:ring-0 focus-visible:ring-offset-0 md:hidden"
        >
          <Menu className="h-6 w-6" />
          <span className="sr-only">Toggle Menu</span>
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="pr-0 bg-background border-r">
        <ScrollArea className="my-4 h-[calc(100vh-8rem)] pb-10 pl-6">
          <AdminSidebar onNavigate={handleNavigate} />
        </ScrollArea>
      </SheetContent>
    </Sheet>
  );
}
