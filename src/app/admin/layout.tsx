"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/utils"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import { Input } from "@/components/ui/input"
import { motion, AnimatePresence } from "framer-motion"
import {
  BarChart3,
  ShoppingCart,
  Package,
  Layers,
  Users,
  TicketPercent,
  Warehouse,
  Star,
  Headphones,
  Settings,
  Search,
  Bell,
  ChevronLeft,
  ChevronRight,
  Menu,
  X,
  LayoutDashboard,
} from "lucide-react"

const navItems = [
  { href: "/admin", label: "Analytics", icon: BarChart3 },
  { href: "/admin/orders", label: "Orders", icon: ShoppingCart },
  { href: "/admin/products", label: "Products", icon: Package },
  { href: "/admin/categories", label: "Categories", icon: Layers },
  { href: "/admin/customers", label: "Customers", icon: Users },
  { href: "/admin/coupons", label: "Coupons", icon: TicketPercent },
  { href: "/admin/inventory", label: "Inventory", icon: Warehouse },
  { href: "/admin/reviews", label: "Reviews", icon: Star },
  { href: "/admin/support", label: "Support", icon: Headphones },
  { href: "/admin/settings", label: "Settings", icon: Settings },
]

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const [sidebarOpen, setSidebarOpen] = React.useState(true)
  const [mobileOpen, setMobileOpen] = React.useState(false)

  return (
    <div className="flex h-screen overflow-hidden bg-zinc-50 dark:bg-zinc-950">
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex flex-col border-r bg-zinc-900 text-zinc-100 transition-all duration-300 dark:bg-zinc-950 dark:border-zinc-800",
          sidebarOpen ? "w-64" : "w-16",
          "hidden lg:flex"
        )}
      >
        <div className={cn("flex h-16 items-center border-b border-zinc-800 px-4", sidebarOpen ? "justify-between" : "justify-center")}>
          {sidebarOpen && (
            <Link href="/admin" className="flex items-center gap-2">
              <LayoutDashboard className="h-6 w-6 text-indigo-400" />
              <span className="text-lg font-bold tracking-tight">NovaAdmin</span>
            </Link>
          )}
          {!sidebarOpen && (
            <Link href="/admin">
              <LayoutDashboard className="h-6 w-6 text-indigo-400" />
            </Link>
          )}
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="text-zinc-400 hover:text-white hover:bg-zinc-800"
          >
            {sidebarOpen ? <ChevronLeft className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
          </Button>
        </div>

        <ScrollArea className="flex-1 py-2">
          <nav className="flex flex-col gap-1 px-2">
            {navItems.map((item) => {
              const isActive = pathname === item.href || (item.href !== "/admin" && pathname.startsWith(item.href))
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all",
                    isActive
                      ? "bg-indigo-600/20 text-indigo-300 shadow-sm"
                      : "text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100"
                  )}
                >
                  <item.icon className={cn("h-5 w-5 shrink-0", isActive && "text-indigo-400")} />
                  {sidebarOpen && <span>{item.label}</span>}
                  {isActive && sidebarOpen && (
                    <motion.div
                      layoutId="activeTab"
                      className="ml-auto h-1.5 w-1.5 rounded-full bg-indigo-400"
                    />
                  )}
                </Link>
              )
            })}
          </nav>
        </ScrollArea>

        <div className={cn("border-t border-zinc-800 p-3", sidebarOpen ? "block" : "flex justify-center")}>
          <div className={cn("flex items-center gap-3", !sidebarOpen && "flex-col")}>
            <Avatar className="h-8 w-8 ring-2 ring-indigo-500/50">
              <AvatarImage src="/avatars/admin.png" />
              <AvatarFallback className="bg-indigo-600 text-xs text-white">AD</AvatarFallback>
            </Avatar>
            {sidebarOpen && (
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">Admin User</p>
                <Badge variant="outline" className="mt-0.5 border-indigo-500/30 bg-indigo-500/10 text-[10px] text-indigo-300 px-1.5 py-0">
                  Super Admin
                </Badge>
              </div>
            )}
          </div>
        </div>
      </aside>

      <div
        className={cn(
          "fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden",
          mobileOpen ? "block" : "hidden"
        )}
        onClick={() => setMobileOpen(false)}
      />

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r bg-zinc-900 text-zinc-100 transition-transform duration-300 dark:bg-zinc-950 dark:border-zinc-800 lg:hidden",
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex h-16 items-center justify-between border-b border-zinc-800 px-4">
          <Link href="/admin" className="flex items-center gap-2">
            <LayoutDashboard className="h-6 w-6 text-indigo-400" />
            <span className="text-lg font-bold tracking-tight">NovaAdmin</span>
          </Link>
          <Button variant="ghost" size="icon-sm" onClick={() => setMobileOpen(false)} className="text-zinc-400 hover:text-white">
            <X className="h-5 w-5" />
          </Button>
        </div>
        <ScrollArea className="flex-1 py-2">
          <nav className="flex flex-col gap-1 px-2">
            {navItems.map((item) => {
              const isActive = pathname === item.href || (item.href !== "/admin" && pathname.startsWith(item.href))
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all",
                    isActive
                      ? "bg-indigo-600/20 text-indigo-300"
                      : "text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100"
                  )}
                >
                  <item.icon className={cn("h-5 w-5 shrink-0", isActive && "text-indigo-400")} />
                  <span>{item.label}</span>
                </Link>
              )
            })}
          </nav>
        </ScrollArea>
        <div className="border-t border-zinc-800 p-4">
          <div className="flex items-center gap-3">
            <Avatar className="h-8 w-8 ring-2 ring-indigo-500/50">
              <AvatarImage src="/avatars/admin.png" />
              <AvatarFallback className="bg-indigo-600 text-xs text-white">AD</AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">Admin User</p>
              <p className="text-[11px] text-indigo-300">Super Admin</p>
            </div>
          </div>
        </div>
      </aside>

      <div className={cn("flex flex-1 flex-col transition-all duration-300", sidebarOpen ? "lg:ml-64" : "lg:ml-16")}>
        <header className="flex h-16 shrink-0 items-center gap-4 border-b bg-white px-4 dark:bg-zinc-950 dark:border-zinc-800 lg:px-6">
          <Button variant="ghost" size="icon-sm" onClick={() => setMobileOpen(true)} className="lg:hidden text-zinc-500">
            <Menu className="h-5 w-5" />
          </Button>

          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <Input
              placeholder="Search anything..."
              className="h-9 pl-9 rounded-lg border-zinc-200 bg-zinc-50 text-sm dark:bg-zinc-900 dark:border-zinc-700"
            />
          </div>

          <div className="flex items-center gap-2 ml-auto">
            <Button variant="ghost" size="icon-sm" className="relative text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300">
              <Bell className="h-5 w-5" />
              <span className="absolute -top-0.5 -right-0.5 h-4 w-4 rounded-full bg-red-500 text-[10px] font-bold text-white flex items-center justify-center">3</span>
            </Button>
            <Separator orientation="vertical" className="h-6 mx-1" />
            <div className="flex items-center gap-2 pl-1">
              <Avatar className="h-8 w-8 cursor-pointer ring-2 ring-indigo-200 dark:ring-indigo-800">
                <AvatarImage src="/avatars/admin.png" />
                <AvatarFallback className="bg-indigo-100 text-indigo-700 dark:bg-indigo-900 dark:text-indigo-300 text-xs">AD</AvatarFallback>
              </Avatar>
              <div className="hidden md:block">
                <p className="text-sm font-medium leading-tight">Admin User</p>
                <p className="text-[11px] text-zinc-500">admin@novacommerce.com</p>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-auto p-4 lg:p-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={pathname}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.15 }}
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  )
}
