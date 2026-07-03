"use client"

import * as React from "react"
import { cn, formatPrice, formatDate } from "@/utils"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ScrollArea } from "@/components/ui/scroll-area"
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  Area,
  AreaChart,
  ResponsiveContainer,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts"
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  ShoppingCart,
  Users,
  Percent,
  Wallet,
  ArrowUpRight,
  Globe,
  Activity,
} from "lucide-react"

const dateRanges = ["Today", "7 Days", "30 Days", "90 Days", "1 Year", "All Time"]

const metricCards = [
  {
    title: "Total Revenue",
    value: 284590,
    change: 12.5,
    prefix: "$",
    icon: DollarSign,
    color: "text-emerald-600 dark:text-emerald-400",
    bgColor: "bg-emerald-50 dark:bg-emerald-950/30",
  },
  {
    title: "Total Orders",
    value: 3847,
    change: 8.2,
    icon: ShoppingCart,
    color: "text-blue-600 dark:text-blue-400",
    bgColor: "bg-blue-50 dark:bg-blue-950/30",
  },
  {
    title: "Total Customers",
    value: 12543,
    change: 16.1,
    icon: Users,
    color: "text-violet-600 dark:text-violet-400",
    bgColor: "bg-violet-50 dark:bg-violet-950/30",
  },
  {
    title: "Conversion Rate",
    value: 3.42,
    change: -0.8,
    suffix: "%",
    icon: Percent,
    color: "text-amber-600 dark:text-amber-400",
    bgColor: "bg-amber-50 dark:bg-amber-950/30",
  },
  {
    title: "Avg Order Value",
    value: 74.32,
    change: 4.3,
    prefix: "$",
    icon: Wallet,
    color: "text-rose-600 dark:text-rose-400",
    bgColor: "bg-rose-50 dark:bg-rose-950/30",
  },
]

const revenueData = [
  { name: "Mon", revenue: 8400, orders: 120 },
  { name: "Tue", revenue: 9200, orders: 135 },
  { name: "Wed", revenue: 7800, orders: 110 },
  { name: "Thu", revenue: 10300, orders: 148 },
  { name: "Fri", revenue: 11900, orders: 172 },
  { name: "Sat", revenue: 8500, orders: 98 },
  { name: "Sun", revenue: 7200, orders: 85 },
]

const dailyOrdersData = [
  { name: "Mon", orders: 120 },
  { name: "Tue", orders: 135 },
  { name: "Wed", orders: 110 },
  { name: "Thu", orders: 148 },
  { name: "Fri", orders: 172 },
  { name: "Sat", orders: 98 },
  { name: "Sun", orders: 85 },
]

const topProducts = [
  { rank: 1, name: "Wireless Bluetooth Headphones", sku: "WH-1000", category: "Electronics", price: 149.99, sold: 342, revenue: 51295 },
  { rank: 2, name: "Organic Cotton T-Shirt", sku: "CT-200", category: "Fashion", price: 29.99, sold: 289, revenue: 8667 },
  { rank: 3, name: "Smart Water Bottle", sku: "SW-300", category: "Lifestyle", price: 39.99, sold: 215, revenue: 8598 },
  { rank: 4, name: "Minimalist Desk Lamp", sku: "DL-150", category: "Home", price: 59.99, sold: 178, revenue: 10678 },
  { rank: 5, name: "Leather Journal Set", sku: "LJ-080", category: "Stationery", price: 24.99, sold: 156, revenue: 3898 },
]

const recentOrders = [
  { id: "#ORD-3821", customer: "Alice Johnson", date: "2026-07-01", status: "Delivered", total: 239.98, payment: "Visa" },
  { id: "#ORD-3820", customer: "Bob Smith", date: "2026-07-01", status: "Processing", total: 89.97, payment: "PayPal" },
  { id: "#ORD-3819", customer: "Carol White", date: "2026-06-30", status: "Shipped", total: 149.99, payment: "Mastercard" },
  { id: "#ORD-3818", customer: "David Lee", date: "2026-06-30", status: "Pending", total: 459.99, payment: "Amex" },
  { id: "#ORD-3817", customer: "Eve Davis", date: "2026-06-29", status: "Delivered", total: 34.99, payment: "Visa" },
]

const categoryRevenue = [
  { name: "Electronics", value: 125000, color: "#6366f1" },
  { name: "Fashion", value: 85000, color: "#f59e0b" },
  { name: "Home & Living", value: 42000, color: "#10b981" },
  { name: "Lifestyle", value: 18000, color: "#ef4444" },
  { name: "Stationery", value: 9500, color: "#8b5cf6" },
]

const sparklineData = [
  { value: 10 }, { value: 25 }, { value: 15 }, { value: 40 }, { value: 30 }, { value: 55 }, { value: 45 }, { value: 70 }, { value: 60 }, { value: 85 }, { value: 75 }, { value: 95 },
]

function MetricSkeleton() {
  return (
    <Card className="overflow-hidden">
      <CardContent className="p-4">
        <div className="flex items-start justify-between">
          <div className="space-y-2">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="h-7 w-28" />
            <Skeleton className="h-3 w-16" />
          </div>
          <Skeleton className="h-8 w-8 rounded-lg" />
        </div>
        <Skeleton className="mt-2 h-8 w-full rounded" />
      </CardContent>
    </Card>
  )
}

function ChartSkeleton({ height = 300 }: { height?: number }) {
  return <Skeleton className={`w-full rounded-xl`} style={{ height }} />
}

export default function AnalyticsPage() {
  const [loading, setLoading] = React.useState(true)
  const [selectedRange, setSelectedRange] = React.useState("7 Days")
  const [chartTab, setChartTab] = React.useState("7d")

  React.useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 1000)
    return () => clearTimeout(timer)
  }, [])

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Good morning, Admin</h1>
          <p className="text-sm text-zinc-500 mt-1">Here&apos;s what&apos;s happening with your store today.</p>
        </div>
        <Select value={selectedRange} onValueChange={setSelectedRange}>
          <SelectTrigger className="w-40">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {dateRanges.map((r) => (
              <SelectItem key={r} value={r}>{r}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {Array.from({ length: 5 }).map((_, i) => <MetricSkeleton key={i} />)}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {metricCards.map((metric) => {
            const Icon = metric.icon
            const isPositive = metric.change >= 0
            return (
              <Card key={metric.title} className="overflow-hidden group hover:shadow-md transition-shadow">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="space-y-1">
                      <p className="text-xs font-medium text-zinc-500 uppercase tracking-wider">{metric.title}</p>
                      <p className="text-2xl font-bold">
                        {metric.prefix}{typeof metric.value === "number" ? metric.value.toLocaleString() : metric.value}{metric.suffix}
                      </p>
                      <div className={cn("flex items-center gap-1 text-xs font-medium", isPositive ? "text-emerald-600" : "text-red-500")}>
                        {isPositive ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
                        <span>{isPositive ? "+" : ""}{metric.change}% vs last period</span>
                      </div>
                    </div>
                    <div className={cn("p-2 rounded-lg", metric.bgColor)}>
                      <Icon className={cn("h-5 w-5", metric.color)} />
                    </div>
                  </div>
                  <div className="mt-2 h-8">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={sparklineData}>
                        <defs>
                          <linearGradient id={`sparkline-${metric.title}`} x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor={isPositive ? "#10b981" : "#ef4444"} stopOpacity={0.3} />
                            <stop offset="100%" stopColor={isPositive ? "#10b981" : "#ef4444"} stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <Area type="monotone" dataKey="value" stroke={isPositive ? "#10b981" : "#ef4444"} strokeWidth={1.5} fill={`url(#sparkline-${metric.title})`} dot={false} />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <div>
              <CardTitle className="text-base">Revenue Overview</CardTitle>
              <CardDescription>Daily revenue for the current period</CardDescription>
            </div>
            <Tabs value={chartTab} onValueChange={setChartTab}>
              <TabsList className="h-8">
                <TabsTrigger value="7d" className="text-xs px-2">7D</TabsTrigger>
                <TabsTrigger value="30d" className="text-xs px-2">30D</TabsTrigger>
                <TabsTrigger value="90d" className="text-xs px-2">90D</TabsTrigger>
                <TabsTrigger value="1y" className="text-xs px-2">1Y</TabsTrigger>
              </TabsList>
            </Tabs>
          </CardHeader>
          <CardContent>
            {loading ? (
              <ChartSkeleton height={280} />
            ) : (
              <ResponsiveContainer width="100%" height={280}>
                <LineChart data={revenueData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" strokeOpacity={0.5} />
                  <XAxis dataKey="name" tick={{ fontSize: 12 }} stroke="var(--muted-foreground)" />
                  <YAxis tick={{ fontSize: 12 }} stroke="var(--muted-foreground)" tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`} />
                  <Tooltip
                    contentStyle={{
                      background: "var(--popover)",
                      border: "1px solid var(--border)",
                      borderRadius: "8px",
                      boxShadow: "var(--shadow-md)",
                    }}
                    formatter={(value: number) => [`$${value.toLocaleString()}`, "Revenue"]}
                  />
                  <Line type="monotone" dataKey="revenue" stroke="#6366f1" strokeWidth={2.5} dot={{ r: 3, fill: "#6366f1" }} activeDot={{ r: 5, fill: "#6366f1" }} />
                </LineChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Daily Orders</CardTitle>
            <CardDescription>Orders placed per day</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <ChartSkeleton height={280} />
            ) : (
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={dailyOrdersData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" strokeOpacity={0.5} />
                  <XAxis dataKey="name" tick={{ fontSize: 12 }} stroke="var(--muted-foreground)" />
                  <YAxis tick={{ fontSize: 12 }} stroke="var(--muted-foreground)" />
                  <Tooltip
                    contentStyle={{
                      background: "var(--popover)",
                      border: "1px solid var(--border)",
                      borderRadius: "8px",
                    }}
                  />
                  <Bar dataKey="orders" fill="#6366f1" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-7">
        <Card className="lg:col-span-4">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Top Selling Products</CardTitle>
            <CardDescription>Best performing products by revenue</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <ChartSkeleton height={200} />
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-8">#</TableHead>
                    <TableHead>Product</TableHead>
                    <TableHead>SKU</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead className="text-right">Price</TableHead>
                    <TableHead className="text-right">Sold</TableHead>
                    <TableHead className="text-right">Revenue</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {topProducts.map((p) => (
                    <TableRow key={p.sku}>
                      <TableCell className="text-zinc-500 font-medium">{p.rank}</TableCell>
                      <TableCell className="font-medium">{p.name}</TableCell>
                      <TableCell className="text-zinc-500">{p.sku}</TableCell>
                      <TableCell><Badge variant="secondary" className="font-normal">{p.category}</Badge></TableCell>
                      <TableCell className="text-right">{formatPrice(p.price)}</TableCell>
                      <TableCell className="text-right">{p.sold}</TableCell>
                      <TableCell className="text-right font-medium">{formatPrice(p.revenue)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-3">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Revenue by Category</CardTitle>
            <CardDescription>Distribution across categories</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <ChartSkeleton height={240} />
            ) : (
              <div className="flex flex-col items-center">
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart>
                    <Pie data={categoryRevenue} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={3} dataKey="value">
                      {categoryRevenue.map((entry, i) => (
                        <Cell key={i} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        background: "var(--popover)",
                        border: "1px solid var(--border)",
                        borderRadius: "8px",
                      }}
                      formatter={(value: number, name: string) => [formatPrice(value), name]}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="mt-4 w-full space-y-2">
                  {categoryRevenue.map((cat) => (
                    <div key={cat.name} className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">
                        <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: cat.color }} />
                        <span className="text-zinc-600 dark:text-zinc-400">{cat.name}</span>
                      </div>
                      <span className="font-medium">{formatPrice(cat.value)}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Recent Orders</CardTitle>
            <CardDescription>Latest orders across the store</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <ChartSkeleton height={200} />
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Order</TableHead>
                    <TableHead>Customer</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Total</TableHead>
                    <TableHead>Payment</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {recentOrders.map((o) => (
                    <TableRow key={o.id}>
                      <TableCell className="font-medium">{o.id}</TableCell>
                      <TableCell>{o.customer}</TableCell>
                      <TableCell className="text-zinc-500">{formatDate(o.date)}</TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            o.status === "Delivered" ? "success" :
                            o.status === "Shipped" ? "default" :
                            o.status === "Processing" ? "warning" :
                            "secondary"
                          }
                          className="font-normal text-[11px]"
                        >
                          {o.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right font-medium">{formatPrice(o.total)}</TableCell>
                      <TableCell className="text-zinc-500">{o.payment}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Traffic Sources</CardTitle>
            <CardDescription>Where visitors come from</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <ChartSkeleton height={200} />
            ) : (
              <div className="space-y-4">
                {[
                  { source: "Organic Search", value: 45, color: "#6366f1" },
                  { source: "Direct", value: 22, color: "#10b981" },
                  { source: "Social Media", value: 18, color: "#f59e0b" },
                  { source: "Referral", value: 10, color: "#8b5cf6" },
                  { source: "Email", value: 5, color: "#ef4444" },
                ].map((item) => (
                  <div key={item.source}>
                    <div className="flex items-center justify-between text-sm mb-1">
                      <span className="text-zinc-600 dark:text-zinc-400">{item.source}</span>
                      <span className="font-medium">{item.value}%</span>
                    </div>
                    <div className="h-2 rounded-full bg-zinc-100 dark:bg-zinc-800">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{ width: `${item.value}%`, backgroundColor: item.color }}
                      />
                    </div>
                  </div>
                ))}
                <Button variant="outline" size="sm" className="w-full mt-2">
                  <Activity className="h-3.5 w-3.5 mr-2" />
                  View Analytics
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Sales by Country</CardTitle>
          <CardDescription>Geographic distribution of sales</CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <ChartSkeleton height={200} />
          ) : (
            <div className="flex items-center justify-center h-48 rounded-lg border-2 border-dashed border-zinc-200 dark:border-zinc-700">
              <div className="text-center">
                <Globe className="h-10 w-10 text-zinc-300 dark:text-zinc-600 mx-auto mb-2" />
                <p className="text-sm text-zinc-500">Map visualization loading...</p>
                <p className="text-xs text-zinc-400 mt-1">Connect a mapping service to display sales by country</p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
