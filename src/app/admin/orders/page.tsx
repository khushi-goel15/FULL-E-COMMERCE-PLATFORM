"use client"

import * as React from "react"
import { cn, formatPrice, formatDate } from "@/utils"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Separator } from "@/components/ui/separator"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ScrollArea } from "@/components/ui/scroll-area"
import { motion } from "framer-motion"
import {
  Search,
  MoreHorizontal,
  Eye,
  Truck,
  XCircle,
  ChevronDown,
  ChevronRight,
  ShoppingCart,
  Package,
  ArrowUpDown,
} from "lucide-react"

type OrderStatus = "Pending" | "Processing" | "Shipped" | "Delivered" | "Cancelled"
type PaymentMethod = "Visa" | "Mastercard" | "Amex" | "PayPal"

interface OrderItem {
  product: string
  sku: string
  qty: number
  price: number
}

interface Order {
  id: string
  customer: string
  email: string
  date: string
  status: OrderStatus
  total: number
  payment: PaymentMethod
  items: OrderItem[]
  shipping: { address: string; city: string; country: string; method: string }
}

const statusTabs = ["All", "Pending", "Processing", "Shipped", "Delivered", "Cancelled"]

const statusVariants: Record<OrderStatus, "warning" | "default" | "secondary" | "success" | "destructive"> = {
  Pending: "warning",
  Processing: "default",
  Shipped: "secondary",
  Delivered: "success",
  Cancelled: "destructive",
}

const mockOrders: Order[] = [
  {
    id: "#ORD-3821", customer: "Alice Johnson", email: "alice@example.com", date: "2026-07-01T10:30:00",
    status: "Delivered", total: 239.98, payment: "Visa",
    items: [
      { product: "Wireless Bluetooth Headphones", sku: "WH-1000", qty: 1, price: 149.99 },
      { product: "Organic Cotton T-Shirt", sku: "CT-200", qty: 3, price: 29.99 },
    ],
    shipping: { address: "123 Main St", city: "New York", country: "US", method: "Express" },
  },
  {
    id: "#ORD-3820", customer: "Bob Smith", email: "bob@example.com", date: "2026-07-01T09:15:00",
    status: "Processing", total: 89.97, payment: "PayPal",
    items: [{ product: "Smart Water Bottle", sku: "SW-300", qty: 2, price: 39.99 }],
    shipping: { address: "456 Oak Ave", city: "Los Angeles", country: "US", method: "Standard" },
  },
  {
    id: "#ORD-3819", customer: "Carol White", email: "carol@example.com", date: "2026-06-30T16:45:00",
    status: "Shipped", total: 149.99, payment: "Mastercard",
    items: [{ product: "Minimalist Desk Lamp", sku: "DL-150", qty: 1, price: 59.99 }, { product: "Leather Journal Set", sku: "LJ-080", qty: 2, price: 24.99 }],
    shipping: { address: "789 Pine Rd", city: "Chicago", country: "US", method: "Express" },
  },
  {
    id: "#ORD-3818", customer: "David Lee", email: "david@example.com", date: "2026-06-30T14:20:00",
    status: "Pending", total: 459.99, payment: "Amex",
    items: [{ product: "Portable Charger 10000mAh", sku: "PC-400", qty: 3, price: 49.99 }, { product: "Wireless Bluetooth Headphones", sku: "WH-1000", qty: 2, price: 149.99 }],
    shipping: { address: "321 Elm St", city: "Houston", country: "US", method: "Overnight" },
  },
  {
    id: "#ORD-3817", customer: "Eve Davis", email: "eve@example.com", date: "2026-06-29T11:00:00",
    status: "Delivered", total: 34.99, payment: "Visa",
    items: [{ product: "Ceramic Coffee Mug Set", sku: "CM-120", qty: 1, price: 34.99 }],
    shipping: { address: "654 Maple Dr", city: "Seattle", country: "US", method: "Standard" },
  },
  {
    id: "#ORD-3816", customer: "Frank Miller", email: "frank@example.com", date: "2026-06-29T08:30:00",
    status: "Cancelled", total: 199.99, payment: "PayPal",
    items: [{ product: "Yoga Mat Premium", sku: "YM-050", qty: 2, price: 44.99 }],
    shipping: { address: "987 Cedar Ln", city: "Miami", country: "US", method: "Standard" },
  },
]

const ITEMS_PER_PAGE = 5

export default function OrdersPage() {
  const [loading, setLoading] = React.useState(true)
  const [orders, setOrders] = React.useState<Order[]>([])
  const [search, setSearch] = React.useState("")
  const [statusTab, setStatusTab] = React.useState("All")
  const [page, setPage] = React.useState(1)
  const [selected, setSelected] = React.useState<string[]>([])
  const [expanded, setExpanded] = React.useState<string | null>(null)
  const [detailOrder, setDetailOrder] = React.useState<Order | null>(null)
  const [statusDialog, setStatusDialog] = React.useState<{ order: Order; status: OrderStatus } | null>(null)

  React.useEffect(() => {
    const timer = setTimeout(() => { setOrders(mockOrders); setLoading(false) }, 800)
    return () => clearTimeout(timer)
  }, [])

  const filtered = React.useMemo(() => {
    let result = [...orders]
    if (search) {
      const q = search.toLowerCase()
      result = result.filter((o) => o.id.toLowerCase().includes(q) || o.customer.toLowerCase().includes(q) || o.email.toLowerCase().includes(q))
    }
    if (statusTab !== "All") result = result.filter((o) => o.status === statusTab)
    return result
  }, [orders, search, statusTab])

  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE)
  const paginated = filtered.slice((page - 1) * ITEMS_PER_PAGE, page * ITEMS_PER_PAGE)

  const toggleSelect = (id: string) => setSelected((p) => p.includes(id) ? p.filter((x) => x !== id) : [...p, id])
  const toggleSelectAll = () => setSelected((p) => p.length === paginated.length ? [] : paginated.map((o) => o.id))

  const handleStatusChange = () => {
    if (!statusDialog) return
    setOrders((prev) => prev.map((o) => o.id === statusDialog.order.id ? { ...o, status: statusDialog.status } : o))
    setStatusDialog(null)
    setDetailOrder((prev) => prev && prev.id === statusDialog.order.id ? { ...prev, status: statusDialog.status } : prev)
  }

  const handleCancel = (order: Order) => {
    setOrders((prev) => prev.map((o) => o.id === order.id ? { ...o, status: "Cancelled" as OrderStatus } : o))
  }

  const stats = React.useMemo(() => ({
    total: orders.length,
    pending: orders.filter((o) => o.status === "Pending").length,
    processing: orders.filter((o) => o.status === "Processing").length,
    shipped: orders.filter((o) => o.status === "Shipped").length,
    delivered: orders.filter((o) => o.status === "Delivered").length,
    cancelled: orders.filter((o) => o.status === "Cancelled").length,
  }), [orders])

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Orders</h1>
          <p className="text-sm text-zinc-500 mt-1">{orders.length} total orders</p>
        </div>
      </div>

      <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
        {Object.entries(stats).map(([key, value]) => (
          <Card key={key} className="py-2 px-3">
            <p className="text-xs text-zinc-500 capitalize">{key}</p>
            <p className="text-lg font-bold">{value}</p>
          </Card>
        ))}
      </div>

      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
              <Input
                placeholder="Search by order # or customer..."
                className="h-9 pl-9"
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1) }}
              />
            </div>
            <Tabs value={statusTab} onValueChange={(v) => { setStatusTab(v); setPage(1) }}>
              <TabsList className="h-9 flex-wrap">
                {statusTabs.map((tab) => (
                  <TabsTrigger key={tab} value={tab} className="text-xs px-3">{tab} {tab !== "All" && `(${orders.filter((o) => o.status === tab).length})`}</TabsTrigger>
                ))}
              </TabsList>
            </Tabs>
          </div>
        </CardContent>
      </Card>

      {selected.length > 0 && (
        <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="flex items-center gap-3 px-1">
          <p className="text-sm text-zinc-500">{selected.length} selected</p>
          <Button variant="outline" size="sm" className="h-8" onClick={() => {
            setOrders((prev) => prev.map((o) => selected.includes(o.id) ? { ...o, status: "Processing" as OrderStatus } : o))
            setSelected([])
          }}>Mark Processing</Button>
          <Button variant="outline" size="sm" className="h-8" onClick={() => {
            setOrders((prev) => prev.map((o) => selected.includes(o.id) ? { ...o, status: "Shipped" as OrderStatus } : o))
            setSelected([])
          }}>Mark Shipped</Button>
        </motion.div>
      )}

      <Card>
        {loading ? (
          <CardContent className="p-6 space-y-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="flex items-center gap-4">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-4 w-20" />
                <Skeleton className="h-6 w-20 rounded-full" />
                <Skeleton className="h-4 w-16 ml-auto" />
              </div>
            ))}
          </CardContent>
        ) : paginated.length === 0 ? (
          <CardContent className="flex flex-col items-center justify-center py-16">
            <ShoppingCart className="h-12 w-12 text-zinc-300 dark:text-zinc-600 mb-4" />
            <h3 className="text-lg font-semibold mb-1">No orders found</h3>
            <p className="text-sm text-zinc-500">No orders match your current filters.</p>
          </CardContent>
        ) : (
          <div>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-10"><Checkbox checked={paginated.length > 0 && selected.length === paginated.length} onCheckedChange={toggleSelectAll} /></TableHead>
                  <TableHead className="w-8"></TableHead>
                  <TableHead>Order #</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Total</TableHead>
                  <TableHead>Payment</TableHead>
                  <TableHead className="w-12"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginated.map((order) => (
                  <React.Fragment key={order.id}>
                    <TableRow
                      className={cn("cursor-pointer", selected.includes(order.id) && "bg-muted/50")}
                      onClick={() => setExpanded(expanded === order.id ? null : order.id)}
                    >
                      <TableCell onClick={(e) => e.stopPropagation()}>
                        <Checkbox checked={selected.includes(order.id)} onCheckedChange={() => toggleSelect(order.id)} />
                      </TableCell>
                      <TableCell>
                        {expanded === order.id ? <ChevronDown className="h-4 w-4 text-zinc-400" /> : <ChevronRight className="h-4 w-4 text-zinc-400" />}
                      </TableCell>
                      <TableCell className="font-medium">{order.id}</TableCell>
                      <TableCell>
                        <div>
                          <p className="font-medium">{order.customer}</p>
                          <p className="text-xs text-zinc-500">{order.email}</p>
                        </div>
                      </TableCell>
                      <TableCell className="text-zinc-500 text-sm">{formatDate(order.date, "MMM d, yyyy")}</TableCell>
                      <TableCell>
                        <Badge variant={statusVariants[order.status]} className="font-normal text-[11px]">{order.status}</Badge>
                      </TableCell>
                      <TableCell className="text-right font-medium">{formatPrice(order.total)}</TableCell>
                      <TableCell><span className="text-xs text-zinc-500">{order.payment}</span></TableCell>
                      <TableCell onClick={(e) => e.stopPropagation()}>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon-sm"><MoreHorizontal className="h-4 w-4" /></Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-44">
                            <DropdownMenuItem onClick={() => setDetailOrder(order)}><Eye className="h-3.5 w-3.5 mr-2" /> View Details</DropdownMenuItem>
                            <DropdownMenuItem onClick={() => setStatusDialog({ order, status: "Processing" })}><Package className="h-3.5 w-3.5 mr-2" /> Mark Processing</DropdownMenuItem>
                            <DropdownMenuItem onClick={() => setStatusDialog({ order, status: "Shipped" })}><Truck className="h-3.5 w-3.5 mr-2" /> Mark Shipped</DropdownMenuItem>
                            {order.status !== "Cancelled" && order.status !== "Delivered" && (
                              <DropdownMenuItem className="text-red-500" onClick={() => handleCancel(order)}>
                                <XCircle className="h-3.5 w-3.5 mr-2" /> Cancel Order
                              </DropdownMenuItem>
                            )}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                    {expanded === order.id && (
                      <TableRow>
                        <TableCell colSpan={9} className="p-0">
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            className="bg-zinc-50 dark:bg-zinc-900/50 px-6 py-4"
                          >
                            <div className="grid gap-4 sm:grid-cols-2">
                              <div>
                                <h4 className="text-xs font-semibold uppercase text-zinc-500 mb-2">Order Items</h4>
                                <div className="space-y-2">
                                  {order.items.map((item, idx) => (
                                    <div key={idx} className="flex items-center justify-between text-sm">
                                      <div>
                                        <p className="font-medium">{item.product}</p>
                                        <p className="text-xs text-zinc-500">{item.sku} × {item.qty}</p>
                                      </div>
                                      <p className="font-medium">{formatPrice(item.price * item.qty)}</p>
                                    </div>
                                  ))}
                                </div>
                                <Separator className="my-2" />
                                <div className="flex justify-between text-sm font-bold">
                                  <span>Total</span>
                                  <span>{formatPrice(order.total)}</span>
                                </div>
                              </div>
                              <div>
                                <h4 className="text-xs font-semibold uppercase text-zinc-500 mb-2">Shipping</h4>
                                <div className="text-sm space-y-1">
                                  <p>{order.shipping.address}</p>
                                  <p>{order.shipping.city}, {order.shipping.country}</p>
                                  <p className="text-zinc-500">Method: {order.shipping.method}</p>
                                </div>
                                <div className="mt-3 flex gap-2">
                                  <Button size="sm" variant="outline" onClick={() => setDetailOrder(order)}>
                                    <Eye className="h-3.5 w-3.5 mr-1.5" /> View Full Details
                                  </Button>
                                </div>
                              </div>
                            </div>
                          </motion.div>
                        </TableCell>
                      </TableRow>
                    )}
                  </React.Fragment>
                ))}
              </TableBody>
            </Table>
            <div className="flex items-center justify-between border-t px-4 py-3">
              <p className="text-sm text-zinc-500">Showing {(page - 1) * ITEMS_PER_PAGE + 1}-{Math.min(page * ITEMS_PER_PAGE, filtered.length)} of {filtered.length}</p>
              <div className="flex items-center gap-1">
                <Button variant="outline" size="sm" disabled={page === 1} onClick={() => setPage(page - 1)}>Previous</Button>
                {Array.from({ length: totalPages }).map((_, i) => (
                  <Button key={i} variant={page === i + 1 ? "default" : "outline"} size="sm" className="w-8 h-8 p-0" onClick={() => setPage(i + 1)}>{i + 1}</Button>
                ))}
                <Button variant="outline" size="sm" disabled={page === totalPages || totalPages === 0} onClick={() => setPage(page + 1)}>Next</Button>
              </div>
            </div>
          </div>
        )}
      </Card>

      <Dialog open={!!detailOrder} onOpenChange={(o) => !o && setDetailOrder(null)}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>Order {detailOrder?.id}</DialogTitle>
            <DialogDescription>Full order details and management.</DialogDescription>
          </DialogHeader>
          {detailOrder && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-xs text-zinc-500">Customer</Label>
                  <p className="text-sm font-medium">{detailOrder.customer}</p>
                  <p className="text-xs text-zinc-500">{detailOrder.email}</p>
                </div>
                <div>
                  <Label className="text-xs text-zinc-500">Status</Label>
                  <div className="flex items-center gap-2 mt-0.5">
                    <Badge variant={statusVariants[detailOrder.status]}>{detailOrder.status}</Badge>
                    <Select
                      value={detailOrder.status}
                      onValueChange={(v) => setStatusDialog({ order: detailOrder, status: v as OrderStatus })}
                    >
                      <SelectTrigger className="h-7 w-32 text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {statusTabs.filter((s) => s !== "All").map((s) => (
                          <SelectItem key={s} value={s}>{s}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div>
                  <Label className="text-xs text-zinc-500">Date</Label>
                  <p className="text-sm">{formatDate(detailOrder.date, "MMM d, yyyy h:mm a")}</p>
                </div>
                <div>
                  <Label className="text-xs text-zinc-500">Payment</Label>
                  <p className="text-sm">{detailOrder.payment}</p>
                </div>
              </div>

              <Separator />

              <div>
                <h4 className="text-sm font-semibold mb-2">Order Items</h4>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Product</TableHead>
                      <TableHead>SKU</TableHead>
                      <TableHead className="text-right">Qty</TableHead>
                      <TableHead className="text-right">Price</TableHead>
                      <TableHead className="text-right">Total</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {detailOrder.items.map((item, idx) => (
                      <TableRow key={idx}>
                        <TableCell className="font-medium">{item.product}</TableCell>
                        <TableCell className="text-zinc-500">{item.sku}</TableCell>
                        <TableCell className="text-right">{item.qty}</TableCell>
                        <TableCell className="text-right">{formatPrice(item.price)}</TableCell>
                        <TableCell className="text-right font-medium">{formatPrice(item.price * item.qty)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h4 className="text-sm font-semibold mb-1">Shipping Address</h4>
                  <p className="text-sm text-zinc-500">{detailOrder.shipping.address}</p>
                  <p className="text-sm text-zinc-500">{detailOrder.shipping.city}, {detailOrder.shipping.country}</p>
                  <p className="text-sm text-zinc-500">Method: {detailOrder.shipping.method}</p>
                </div>
                <div className="flex flex-col items-end justify-end">
                  <div className="space-y-1 text-right">
                    <div className="flex justify-between gap-8 text-sm">
                      <span className="text-zinc-500">Subtotal</span>
                      <span>{formatPrice(detailOrder.total)}</span>
                    </div>
                    <div className="flex justify-between gap-8 text-sm">
                      <span className="text-zinc-500">Shipping</span>
                      <span className="text-emerald-600">Free</span>
                    </div>
                    <Separator />
                    <div className="flex justify-between gap-8 text-sm font-bold">
                      <span>Total</span>
                      <span>{formatPrice(detailOrder.total)}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setDetailOrder(null)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!statusDialog && !detailOrder} onOpenChange={(o) => !o && setStatusDialog(null)}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Update Order Status</DialogTitle>
            <DialogDescription>Change status of {statusDialog?.order.id} to {statusDialog?.status}?</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setStatusDialog(null)}>Cancel</Button>
            <Button onClick={handleStatusChange}>Confirm</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
