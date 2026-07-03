"use client"

import * as React from "react"
import { cn, formatPrice, formatDate } from "@/utils"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Checkbox } from "@/components/ui/checkbox"
import { Separator } from "@/components/ui/separator"
import { ScrollArea } from "@/components/ui/scroll-area"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog"
import {
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Search,
  Download,
  Users,
  Mail,
  ShoppingCart,
  Calendar,
  MapPin,
  Phone,
} from "lucide-react"

type SortField = "name" | "email" | "orders" | "spent" | "joined"
type SortDir = "asc" | "desc"

interface Customer {
  id: string
  name: string
  email: string
  avatar: string
  orders: number
  spent: number
  joined: string
  status: "Active" | "Inactive" | "Blocked"
  location: string
  phone: string
}

interface CustomerOrder {
  id: string
  date: string
  total: number
  status: string
  items: number
}

const mockCustomers: Customer[] = [
  { id: "1", name: "Alice Johnson", email: "alice@example.com", avatar: "", orders: 12, spent: 2849.50, joined: "2025-11-15", status: "Active", location: "New York, US", phone: "+1 (555) 123-4567" },
  { id: "2", name: "Bob Smith", email: "bob@example.com", avatar: "", orders: 8, spent: 1299.99, joined: "2026-01-20", status: "Active", location: "Los Angeles, US", phone: "+1 (555) 234-5678" },
  { id: "3", name: "Carol White", email: "carol@example.com", avatar: "", orders: 5, spent: 849.75, joined: "2026-03-05", status: "Active", location: "Chicago, US", phone: "+1 (555) 345-6789" },
  { id: "4", name: "David Lee", email: "david@example.com", avatar: "", orders: 3, spent: 459.99, joined: "2026-04-12", status: "Inactive", location: "Houston, US", phone: "+1 (555) 456-7890" },
  { id: "5", name: "Eve Davis", email: "eve@example.com", avatar: "", orders: 15, spent: 3899.00, joined: "2025-09-01", status: "Active", location: "Seattle, US", phone: "+1 (555) 567-8901" },
  { id: "6", name: "Frank Miller", email: "frank@example.com", avatar: "", orders: 1, spent: 44.99, joined: "2026-06-28", status: "Active", location: "Miami, US", phone: "+1 (555) 678-9012" },
  { id: "7", name: "Grace Wilson", email: "grace@example.com", avatar: "", orders: 0, spent: 0, joined: "2026-07-01", status: "Inactive", location: "Denver, US", phone: "+1 (555) 789-0123" },
  { id: "8", name: "Henry Brown", email: "henry@example.com", avatar: "", orders: 7, spent: 1875.50, joined: "2025-12-10", status: "Blocked", location: "Boston, US", phone: "+1 (555) 890-1234" },
]

const mockCustomerOrders: Record<string, CustomerOrder[]> = {
  "1": [
    { id: "#ORD-3821", date: "2026-07-01", total: 239.98, status: "Delivered", items: 2 },
    { id: "#ORD-3799", date: "2026-06-25", total: 149.99, status: "Delivered", items: 1 },
    { id: "#ORD-3770", date: "2026-06-15", total: 89.97, status: "Delivered", items: 3 },
  ],
  "2": [
    { id: "#ORD-3820", date: "2026-07-01", total: 89.97, status: "Processing", items: 1 },
    { id: "#ORD-3785", date: "2026-06-20", total: 199.99, status: "Delivered", items: 2 },
  ],
}

const ITEMS_PER_PAGE = 5

function getStatusVariant(status: Customer["status"]): "success" | "secondary" | "destructive" {
  if (status === "Active") return "success"
  if (status === "Inactive") return "secondary"
  return "destructive"
}

function getInitials(name: string) {
  return name.split(" ").map((n) => n[0]).join("").toUpperCase()
}

export default function CustomersPage() {
  const [loading, setLoading] = React.useState(true)
  const [customers, setCustomers] = React.useState<Customer[]>([])
  const [search, setSearch] = React.useState("")
  const [sortField, setSortField] = React.useState<SortField>("name")
  const [sortDir, setSortDir] = React.useState<SortDir>("asc")
  const [page, setPage] = React.useState(1)
  const [selectedCustomer, setSelectedCustomer] = React.useState<Customer | null>(null)

  React.useEffect(() => {
    const timer = setTimeout(() => { setCustomers(mockCustomers); setLoading(false) }, 800)
    return () => clearTimeout(timer)
  }, [])

  const filtered = React.useMemo(() => {
    let result = [...customers]
    if (search) {
      const q = search.toLowerCase()
      result = result.filter((c) => c.name.toLowerCase().includes(q) || c.email.toLowerCase().includes(q))
    }
    result.sort((a, b) => {
      let cmp = 0
      if (sortField === "name") cmp = a.name.localeCompare(b.name)
      else if (sortField === "email") cmp = a.email.localeCompare(b.email)
      else if (sortField === "orders") cmp = a.orders - b.orders
      else if (sortField === "spent") cmp = a.spent - b.spent
      else if (sortField === "joined") cmp = new Date(a.joined).getTime() - new Date(b.joined).getTime()
      return sortDir === "asc" ? cmp : -cmp
    })
    return result
  }, [customers, search, sortField, sortDir])

  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE)
  const paginated = filtered.slice((page - 1) * ITEMS_PER_PAGE, page * ITEMS_PER_PAGE)

  const handleSort = (field: SortField) => {
    if (sortField === field) setSortDir((d) => (d === "asc" ? "desc" : "asc"))
    else { setSortField(field); setSortDir("asc") }
  }

  const SortIcon = ({ field }: { field: SortField }) => {
    if (sortField !== field) return <ArrowUpDown className="h-3 w-3 ml-1 opacity-30" />
    return sortDir === "asc" ? <ArrowUp className="h-3 w-3 ml-1" /> : <ArrowDown className="h-3 w-3 ml-1" />
  }

  const colClass = "cursor-pointer select-none hover:text-foreground transition-colors"

  const customerOrders = selectedCustomer ? mockCustomerOrders[selectedCustomer.id] || [] : []

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Customers</h1>
          <p className="text-sm text-zinc-500 mt-1">{customers.length} registered customers</p>
        </div>
        <Button variant="outline" className="gap-2">
          <Download className="h-4 w-4" />
          Export CSV
        </Button>
      </div>

      <Card>
        <CardContent className="p-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <Input
              placeholder="Search by name or email..."
              className="h-9 pl-9"
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1) }}
            />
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
                  <Skeleton className="h-4 w-36" />
                  <Skeleton className="h-3 w-48" />
                </div>
                <Skeleton className="h-4 w-12" />
                <Skeleton className="h-4 w-20" />
                <Skeleton className="h-6 w-16 rounded-full" />
              </div>
            ))}
          </CardContent>
        ) : paginated.length === 0 ? (
          <CardContent className="flex flex-col items-center justify-center py-16">
            <Users className="h-12 w-12 text-zinc-300 dark:text-zinc-600 mb-4" />
            <h3 className="text-lg font-semibold mb-1">No customers found</h3>
            <p className="text-sm text-zinc-500">Try adjusting your search.</p>
          </CardContent>
        ) : (
          <>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-12">Avatar</TableHead>
                  <TableHead className={colClass} onClick={() => handleSort("name")}>
                    <span className="inline-flex items-center">Name <SortIcon field="name" /></span>
                  </TableHead>
                  <TableHead className={colClass} onClick={() => handleSort("email")}>
                    <span className="inline-flex items-center">Email <SortIcon field="email" /></span>
                  </TableHead>
                  <TableHead className={colClass + " text-right"} onClick={() => handleSort("orders")}>
                    <span className="inline-flex items-center justify-end">Orders <SortIcon field="orders" /></span>
                  </TableHead>
                  <TableHead className={colClass + " text-right"} onClick={() => handleSort("spent")}>
                    <span className="inline-flex items-center justify-end">Total Spent <SortIcon field="spent" /></span>
                  </TableHead>
                  <TableHead className={colClass} onClick={() => handleSort("joined")}>
                    <span className="inline-flex items-center">Joined <SortIcon field="joined" /></span>
                  </TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginated.map((customer) => (
                  <TableRow
                    key={customer.id}
                    className="cursor-pointer"
                    onClick={() => setSelectedCustomer(customer)}
                  >
                    <TableCell>
                      <Avatar className="h-9 w-9">
                        <AvatarImage src={customer.avatar} />
                        <AvatarFallback className="text-xs bg-indigo-100 text-indigo-700 dark:bg-indigo-900 dark:text-indigo-300">
                          {getInitials(customer.name)}
                        </AvatarFallback>
                      </Avatar>
                    </TableCell>
                    <TableCell className="font-medium">{customer.name}</TableCell>
                    <TableCell className="text-zinc-500">{customer.email}</TableCell>
                    <TableCell className="text-right">{customer.orders}</TableCell>
                    <TableCell className="text-right font-medium">{formatPrice(customer.spent)}</TableCell>
                    <TableCell className="text-zinc-500 text-sm">{formatDate(customer.joined)}</TableCell>
                    <TableCell>
                      <Badge variant={getStatusVariant(customer.status)} className="font-normal text-[11px]">
                        {customer.status}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>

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

      <Dialog open={!!selectedCustomer} onOpenChange={(o) => !o && setSelectedCustomer(null)}>
        <DialogContent className="sm:max-w-xl max-h-[85vh] overflow-hidden flex flex-col">
          <DialogHeader>
            <DialogTitle>Customer Details</DialogTitle>
            <DialogDescription>View customer information and order history.</DialogDescription>
          </DialogHeader>
          {selectedCustomer && (
            <ScrollArea className="flex-1 pr-4">
              <div className="space-y-6">
                <div className="flex items-start gap-4">
                  <Avatar className="h-16 w-16">
                    <AvatarImage src={selectedCustomer.avatar} />
                    <AvatarFallback className="text-lg bg-indigo-100 text-indigo-700 dark:bg-indigo-900 dark:text-indigo-300">
                      {getInitials(selectedCustomer.name)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold">{selectedCustomer.name}</h3>
                    <div className="flex items-center gap-1 text-sm text-zinc-500 mt-0.5">
                      <Mail className="h-3.5 w-3.5" />
                      {selectedCustomer.email}
                    </div>
                    <div className="flex items-center gap-1 text-sm text-zinc-500 mt-0.5">
                      <MapPin className="h-3.5 w-3.5" />
                      {selectedCustomer.location}
                    </div>
                    <div className="flex items-center gap-1 text-sm text-zinc-500 mt-0.5">
                      <Phone className="h-3.5 w-3.5" />
                      {selectedCustomer.phone}
                    </div>
                  </div>
                  <Badge variant={getStatusVariant(selectedCustomer.status)} className="font-normal">
                    {selectedCustomer.status}
                  </Badge>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <Card className="p-3 text-center">
                    <p className="text-2xl font-bold">{selectedCustomer.orders}</p>
                    <p className="text-xs text-zinc-500">Total Orders</p>
                  </Card>
                  <Card className="p-3 text-center">
                    <p className="text-2xl font-bold">{formatPrice(selectedCustomer.spent)}</p>
                    <p className="text-xs text-zinc-500">Total Spent</p>
                  </Card>
                  <Card className="p-3 text-center">
                    <p className="text-2xl font-bold">{selectedCustomer.orders > 0 ? formatPrice(selectedCustomer.spent / selectedCustomer.orders) : formatPrice(0)}</p>
                    <p className="text-xs text-zinc-500">Avg Order</p>
                  </Card>
                </div>

                <Separator />

                <div>
                  <h4 className="text-sm font-semibold mb-3">Order History</h4>
                  {customerOrders.length === 0 ? (
                    <div className="text-center py-8 text-zinc-500 text-sm">
                      <ShoppingCart className="h-8 w-8 mx-auto mb-2 text-zinc-300" />
                      No orders yet
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {customerOrders.map((order) => (
                        <div key={order.id} className="flex items-center justify-between rounded-lg border p-3">
                          <div>
                            <p className="text-sm font-medium">{order.id}</p>
                            <p className="text-xs text-zinc-500">{formatDate(order.date)} &middot; {order.items} item{order.items > 1 ? "s" : ""}</p>
                          </div>
                          <div className="text-right">
                            <p className="text-sm font-medium">{formatPrice(order.total)}</p>
                            <Badge
                              variant={order.status === "Delivered" ? "success" : "warning"}
                              className="font-normal text-[10px]"
                            >
                              {order.status}
                            </Badge>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </ScrollArea>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
