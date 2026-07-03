"use client"

import * as React from "react"
import { cn, formatDate } from "@/utils"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Separator } from "@/components/ui/separator"
import { ScrollArea } from "@/components/ui/scroll-area"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog"
import { motion } from "framer-motion"
import {
  Search,
  Headphones,
  Send,
  AlertCircle,
  Clock,
  CheckCircle2,
  XCircle,
  Filter,
} from "lucide-react"

type TicketStatus = "Open" | "In Progress" | "Resolved" | "Closed"
type TicketPriority = "Low" | "Medium" | "High" | "Urgent"
type TicketCategory = "General" | "Order" | "Payment" | "Technical" | "Account"

interface Reply {
  id: string
  author: string
  role: "admin" | "customer"
  message: string
  timestamp: string
}

interface Ticket {
  id: string
  subject: string
  customer: string
  email: string
  avatar: string
  status: TicketStatus
  priority: TicketPriority
  category: TicketCategory
  created: string
  lastUpdated: string
  messages: Reply[]
}

const priorityColors: Record<TicketPriority, string> = {
  Low: "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400",
  Medium: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
  High: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
  Urgent: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
}

const statusColors: Record<TicketStatus, "warning" | "default" | "success" | "secondary"> = {
  Open: "warning",
  "In Progress": "default",
  Resolved: "success",
  Closed: "secondary",
}

const mockTickets: Ticket[] = [
  {
    id: "TKT-1001", subject: "Order not delivered yet", customer: "Alice Johnson", email: "alice@example.com",
    avatar: "", status: "Open", priority: "High", category: "Order",
    created: "2026-07-01T10:30:00", lastUpdated: "2026-07-01T14:20:00",
    messages: [
      { id: "m1", author: "Alice Johnson", role: "customer", message: "I placed an order #ORD-3821 on June 30th and it still hasn't arrived.", timestamp: "2026-07-01T10:30:00" },
    ],
  },
  {
    id: "TKT-1002", subject: "Can't apply discount code", customer: "Bob Smith", email: "bob@example.com",
    avatar: "", status: "In Progress", priority: "Medium", category: "Technical",
    created: "2026-07-01T09:00:00", lastUpdated: "2026-07-01T13:00:00",
    messages: [
      { id: "m2", author: "Bob Smith", role: "customer", message: "The coupon SUMMER20 doesn't apply at checkout.", timestamp: "2026-07-01T09:00:00" },
      { id: "m3", author: "Support Agent", role: "admin", message: "Let me check the coupon configuration.", timestamp: "2026-07-01T11:00:00" },
      { id: "m4", author: "Bob Smith", role: "customer", message: "My cart total is \.97", timestamp: "2026-07-01T12:00:00" },
    ],
  },
  {
    id: "TKT-1003", subject: "Refund request for damaged item", customer: "Carol White", email: "carol@example.com",
    avatar: "", status: "Resolved", priority: "Urgent", category: "Order",
    created: "2026-06-30T16:00:00", lastUpdated: "2026-07-01T10:00:00",
    messages: [
      { id: "m5", author: "Carol White", role: "customer", message: "Received my desk lamp but it's cracked.", timestamp: "2026-06-30T16:00:00" },
      { id: "m6", author: "Support Agent", role: "admin", message: "I've processed a full refund of \.99.", timestamp: "2026-06-30T18:00:00" },
    ],
  },
  {
    id: "TKT-1004", subject: "Change shipping address", customer: "David Lee", email: "david@example.com",
    avatar: "", status: "Closed", priority: "Low", category: "Order",
    created: "2026-06-28T14:00:00", lastUpdated: "2026-06-28T15:30:00",
    messages: [
      { id: "m7", author: "David Lee", role: "customer", message: "Need to change shipping address for #ORD-3818.", timestamp: "2026-06-28T14:00:00" },
      { id: "m8", author: "Support Agent", role: "admin", message: "Address has been updated.", timestamp: "2026-06-28T15:30:00" },
    ],
  },
  {
    id: "TKT-1005", subject: "Account login issue", customer: "Eve Davis", email: "eve@example.com",
    avatar: "", status: "Open", priority: "High", category: "Account",
    created: "2026-07-01T15:00:00", lastUpdated: "2026-07-01T15:00:00",
    messages: [
      { id: "m9", author: "Eve Davis", role: "customer", message: "Can't log in. Not receiving reset email.", timestamp: "2026-07-01T15:00:00" },
    ],
  },
  {
    id: "TKT-1006", subject: "Payment method not accepted", customer: "Frank Miller", email: "frank@example.com",
    avatar: "", status: "In Progress", priority: "Medium", category: "Payment",
    created: "2026-06-29T11:00:00", lastUpdated: "2026-06-30T09:00:00",
    messages: [
      { id: "m10", author: "Frank Miller", role: "customer", message: "My Amex card is being declined.", timestamp: "2026-06-29T11:00:00" },
      { id: "m11", author: "Support Agent", role: "admin", message: "Amex issue should be resolved now.", timestamp: "2026-06-30T09:00:00" },
    ],
  },
]

const ITEMS_PER_PAGE = 5

export default function SupportPage() {
  const [loading, setLoading] = React.useState(true)
  const [tickets, setTickets] = React.useState<Ticket[]>([])
  const [search, setSearch] = React.useState("")
  const [statusFilter, setStatusFilter] = React.useState("All")
  const [priorityFilter, setPriorityFilter] = React.useState("All")
  const [categoryFilter, setCategoryFilter] = React.useState("All")
  const [page, setPage] = React.useState(1)
  const [selectedTicket, setSelectedTicket] = React.useState<Ticket | null>(null)
  const [replyText, setReplyText] = React.useState("")

  React.useEffect(() => {
    const timer = setTimeout(() => { setTickets(mockTickets); setLoading(false) }, 800)
    return () => clearTimeout(timer)
  }, [])

  const filtered = React.useMemo(() => {
    let result = [...tickets]
    if (search) {
      const q = search.toLowerCase()
      result = result.filter((t) => t.subject.toLowerCase().includes(q) || t.customer.toLowerCase().includes(q) || t.id.toLowerCase().includes(q))
    }
    if (statusFilter !== "All") result = result.filter((t) => t.status === statusFilter)
    if (priorityFilter !== "All") result = result.filter((t) => t.priority === priorityFilter)
    if (categoryFilter !== "All") result = result.filter((t) => t.category === categoryFilter)
    return result
  }, [tickets, search, statusFilter, priorityFilter, categoryFilter])

  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE)
  const paginated = filtered.slice((page - 1) * ITEMS_PER_PAGE, page * ITEMS_PER_PAGE)

  const stats = React.useMemo(() => ({
    open: tickets.filter((t) => t.status === "Open").length,
    inProgress: tickets.filter((t) => t.status === "In Progress").length,
    resolved: tickets.filter((t) => t.status === "Resolved").length,
    closed: tickets.filter((t) => t.status === "Closed").length,
  }), [tickets])

  const handleSendReply = () => {
    if (!replyText.trim() || !selectedTicket) return
    const reply: Reply = {
      id: Date.now().toString(),
      author: "Support Agent",
      role: "admin",
      message: replyText.trim(),
      timestamp: new Date().toISOString(),
    }
    setTickets((prev) => prev.map((t) =>
      t.id === selectedTicket.id
        ? { ...t, messages: [...t.messages, reply], lastUpdated: new Date().toISOString(), status: t.status === "Closed" ? "In Progress" as TicketStatus : t.status }
        : t
    ))
    setSelectedTicket((prev) => prev ? {
      ...prev,
      messages: [...prev.messages, reply],
      lastUpdated: new Date().toISOString(),
      status: prev.status === "Closed" ? "In Progress" as TicketStatus : prev.status,
    } : null)
    setReplyText("")
  }

  const handleStatusChange = (ticketId: string, newStatus: TicketStatus) => {
    setTickets((prev) => prev.map((t) => t.id === ticketId ? { ...t, status: newStatus } : t))
    setSelectedTicket((prev) => prev && prev.id === ticketId ? { ...prev, status: newStatus } : prev)
  }

  const getInitials = (name: string) => name.split(" ").map((n) => n[0]).join("").toUpperCase()

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Support Tickets</h1>
          <p className="text-sm text-zinc-500 mt-1">{tickets.length} total tickets</p>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: "Open", value: stats.open, icon: AlertCircle, color: "text-amber-600" },
          { label: "In Progress", value: stats.inProgress, icon: Clock, color: "text-blue-600" },
          { label: "Resolved", value: stats.resolved, icon: CheckCircle2, color: "text-emerald-600" },
          { label: "Closed", value: stats.closed, icon: XCircle, color: "text-zinc-500" },
        ].map((stat) => {
          const Icon = stat.icon
          return (
            <Card key={stat.label} className="py-2 px-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-zinc-500">{stat.label}</p>
                  <p className="text-lg font-bold">{stat.value}</p>
                </div>
                <Icon className={cn("h-5 w-5 opacity-60", stat.color)} />
              </div>
            </Card>
          )
        })}
      </div>

      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
              <Input
                placeholder="Search tickets..."
                className="h-9 pl-9"
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1) }}
              />
            </div>
            <Select value={statusFilter} onValueChange={(v) => { setStatusFilter(v); setPage(1) }}>
              <SelectTrigger className="w-32 h-9"><Filter className="h-3.5 w-3.5 mr-2" /><SelectValue placeholder="Status" /></SelectTrigger>
              <SelectContent>
                {["All", "Open", "In Progress", "Resolved", "Closed"].map((s) => (
                  <SelectItem key={s} value={s}>{s}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={priorityFilter} onValueChange={(v) => { setPriorityFilter(v); setPage(1) }}>
              <SelectTrigger className="w-32 h-9"><Filter className="h-3.5 w-3.5 mr-2" /><SelectValue placeholder="Priority" /></SelectTrigger>
              <SelectContent>
                {["All", "Low", "Medium", "High", "Urgent"].map((p) => (
                  <SelectItem key={p} value={p}>{p}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={categoryFilter} onValueChange={(v) => { setCategoryFilter(v); setPage(1) }}>
              <SelectTrigger className="w-32 h-9"><Filter className="h-3.5 w-3.5 mr-2" /><SelectValue placeholder="Category" /></SelectTrigger>
              <SelectContent>
                {["All", "General", "Order", "Payment", "Technical", "Account"].map((c) => (
                  <SelectItem key={c} value={c}>{c}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <Card>
        {loading ? (
          <CardContent className="p-6 space-y-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="flex items-center gap-4">
                <Skeleton className="h-10 w-10 rounded-full" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-56" />
                  <Skeleton className="h-3 w-32" />
                </div>
                <Skeleton className="h-5 w-16 rounded-full" />
                <Skeleton className="h-5 w-14 rounded-full" />
              </div>
            ))}
          </CardContent>
        ) : paginated.length === 0 ? (
          <CardContent className="flex flex-col items-center justify-center py-16">
            <Headphones className="h-12 w-12 text-zinc-300 dark:text-zinc-600 mb-4" />
            <h3 className="text-lg font-semibold mb-1">No tickets found</h3>
            <p className="text-sm text-zinc-500">No tickets match your current filters.</p>
          </CardContent>
        ) : (
          <>
            <div className="divide-y">
              {paginated.map((ticket) => (
                <div
                  key={ticket.id}
                  className="flex items-start gap-4 p-4 cursor-pointer hover:bg-zinc-50 dark:hover:bg-zinc-900/50 transition-colors"
                  onClick={() => setSelectedTicket(ticket)}
                >
                  <Avatar className="h-9 w-9 mt-0.5">
                    <AvatarImage src={ticket.avatar} />
                    <AvatarFallback className="text-xs bg-zinc-200 dark:bg-zinc-700">{getInitials(ticket.customer)}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="font-medium text-sm truncate">{ticket.subject}</p>
                      {ticket.priority === "Urgent" && <span className="text-[10px] font-bold uppercase text-red-500 shrink-0">URGENT</span>}
                    </div>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-xs text-zinc-500">{ticket.customer}</span>
                      <span className="text-zinc-300">|</span>
                      <span className="text-xs text-zinc-500">{ticket.id}</span>
                      <span className="text-zinc-300">|</span>
                      <span className="text-xs text-zinc-500">{formatDate(ticket.lastUpdated)}</span>
                    </div>
                    <p className="text-xs text-zinc-400 mt-1 line-clamp-1">
                      {ticket.messages[ticket.messages.length - 1]?.message}
                    </p>
                  </div>
                  <div className="flex flex-col items-end gap-1.5 shrink-0">
                    <span className={cn("text-[11px] font-medium px-2 py-0.5 rounded-full", priorityColors[ticket.priority])}>
                      {ticket.priority}
                    </span>
                    <Badge variant={statusColors[ticket.status]} className="font-normal text-[10px]">
                      {ticket.status}
                    </Badge>
                    <span className="text-[11px] text-zinc-400">{ticket.category}</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between border-t px-4 py-3">
              <p className="text-sm text-zinc-500">
                Showing {(page - 1) * ITEMS_PER_PAGE + 1}-{Math.min(page * ITEMS_PER_PAGE, filtered.length)} of {filtered.length}
              </p>
              <div className="flex items-center gap-1">
                <Button variant="outline" size="sm" disabled={page === 1} onClick={() => setPage(page - 1)}>Previous</Button>
                {Array.from({ length: totalPages }).map((_, i) => (
                  <Button key={i} variant={page === i + 1 ? "default" : "outline"} size="sm" className="w-8 h-8 p-0" onClick={() => setPage(i + 1)}>{i + 1}</Button>
                ))}
                <Button variant="outline" size="sm" disabled={page === totalPages || totalPages === 0} onClick={() => setPage(page + 1)}>Next</Button>
              </div>
            </div>
          </>
        )}
      </Card>

      <Dialog open={!!selectedTicket} onOpenChange={(o) => !o && setSelectedTicket(null)}>
        <DialogContent className="sm:max-w-xl max-h-[85vh] overflow-hidden flex flex-col">
          <DialogHeader>
            <DialogTitle>{selectedTicket?.subject}</DialogTitle>
            <DialogDescription>
              {selectedTicket?.id} &middot; {selectedTicket?.customer} &middot; {selectedTicket?.email}
            </DialogDescription>
          </DialogHeader>
          {selectedTicket && (
            <div className="flex-1 flex flex-col min-h-0">
              <div className="flex items-center gap-2 mb-3">
                <Select value={selectedTicket.status} onValueChange={(v) => handleStatusChange(selectedTicket.id, v as TicketStatus)}>
                  <SelectTrigger className="h-8 w-36 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {(["Open", "In Progress", "Resolved", "Closed"] as TicketStatus[]).map((s) => (
                      <SelectItem key={s} value={s}>{s}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <span className={cn("text-[11px] font-medium px-2 py-0.5 rounded-full", priorityColors[selectedTicket.priority])}>
                  {selectedTicket.priority}
                </span>
                <Badge variant="secondary" className="text-[10px]">{selectedTicket.category}</Badge>
              </div>

              <ScrollArea className="flex-1 pr-4 mb-3 max-h-64">
                <div className="space-y-3">
                  {selectedTicket.messages.map((msg) => (
                    <div key={msg.id} className={cn("flex gap-3", msg.role === "admin" && "flex-row-reverse")}>
                      <div className={cn(
                        "rounded-lg px-3 py-2 max-w-[80%] text-sm",
                        msg.role === "admin"
                          ? "bg-indigo-100 dark:bg-indigo-900/40 text-indigo-900 dark:text-indigo-100"
                          : "bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100"
                      )}>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-xs font-medium">{msg.author}</span>
                          <span className="text-[10px] opacity-50">{formatDate(msg.timestamp, "MMM d, h:mm a")}</span>
                        </div>
                        <p className="text-sm">{msg.message}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>

              <Separator className="my-2" />

              <div className="flex gap-2 pt-2">
                <textarea
                  className="flex min-h-[80px] w-full rounded-lg border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 resize-none"
                  placeholder="Type your reply..."
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSendReply() } }}
                />
              </div>
              <div className="flex justify-end mt-2">
                <Button size="sm" className="gap-1.5" onClick={handleSendReply} disabled={!replyText.trim()}>
                  <Send className="h-3.5 w-3.5" />
                  Send Reply
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
