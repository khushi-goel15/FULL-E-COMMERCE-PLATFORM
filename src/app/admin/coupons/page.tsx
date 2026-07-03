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
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Separator } from "@/components/ui/separator"
import { motion } from "framer-motion"
import {
  Plus,
  Search,
  TicketPercent,
  Trash2,
  Edit,
  Copy,
  CheckCircle,
  XCircle,
  Calendar,
} from "lucide-react"

type DiscountType = "percentage" | "fixed"

interface Coupon {
  id: string
  code: string
  type: DiscountType
  value: number
  minPurchase: number
  usageCount: number
  maxUses: number
  expiry: string
  active: boolean
}

const mockCoupons: Coupon[] = [
  { id: "1", code: "SUMMER20", type: "percentage", value: 20, minPurchase: 50, usageCount: 145, maxUses: 500, expiry: "2026-08-31", active: true },
  { id: "2", code: "WELCOME10", type: "percentage", value: 10, minPurchase: 0, usageCount: 389, maxUses: 1000, expiry: "2026-12-31", active: true },
  { id: "3", code: "FLASH50", type: "fixed", value: 50, minPurchase: 200, usageCount: 23, maxUses: 100, expiry: "2026-07-15", active: true },
  { id: "4", code: "FREESHIP", type: "fixed", value: 0, minPurchase: 75, usageCount: 67, maxUses: 200, expiry: "2026-09-30", active: false },
  { id: "5", code: "VIP25", type: "percentage", value: 25, minPurchase: 100, usageCount: 52, maxUses: 100, expiry: "2026-08-15", active: true },
  { id: "6", code: "HOLIDAY15", type: "percentage", value: 15, minPurchase: 0, usageCount: 0, maxUses: 1000, expiry: "2026-12-25", active: false },
]

const ITEMS_PER_PAGE = 5

function CouponForm({ coupon, onSave, onCancel }: {
  coupon?: Coupon | null
  onSave: (data: Partial<Coupon>) => void
  onCancel: () => void
}) {
  const [code, setCode] = React.useState(coupon?.code || "")
  const [type, setType] = React.useState<DiscountType>(coupon?.type || "percentage")
  const [value, setValue] = React.useState(coupon?.value?.toString() || "")
  const [minPurchase, setMinPurchase] = React.useState(coupon?.minPurchase?.toString() || "0")
  const [maxUses, setMaxUses] = React.useState(coupon?.maxUses?.toString() || "100")
  const [expiry, setExpiry] = React.useState(coupon?.expiry || "")
  const [active, setActive] = React.useState(coupon?.active ?? true)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSave({
      code,
      type,
      value: parseFloat(value) || 0,
      minPurchase: parseFloat(minPurchase) || 0,
      maxUses: parseInt(maxUses) || 100,
      expiry,
      active,
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid gap-2">
        <Label htmlFor="code">Coupon Code</Label>
        <Input id="code" placeholder="e.g. SUMMER25" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} required />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="grid gap-2">
          <Label>Discount Type</Label>
          <Select value={type} onValueChange={(v) => setType(v as DiscountType)}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="percentage">Percentage</SelectItem>
              <SelectItem value="fixed">Fixed Amount</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="grid gap-2">
          <Label htmlFor="value">{type === "percentage" ? "Percentage Off" : "Amount Off"}</Label>
          <Input id="value" type="number" placeholder={type === "percentage" ? "20" : "10.00"} value={value} onChange={(e) => setValue(e.target.value)} required />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="grid gap-2">
          <Label htmlFor="minPurchase">Min Purchase ($)</Label>
          <Input id="minPurchase" type="number" placeholder="0" value={minPurchase} onChange={(e) => setMinPurchase(e.target.value)} />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="maxUses">Max Uses</Label>
          <Input id="maxUses" type="number" placeholder="100" value={maxUses} onChange={(e) => setMaxUses(e.target.value)} />
        </div>
      </div>
      <div className="grid gap-2">
        <Label htmlFor="expiry">Expiry Date</Label>
        <Input id="expiry" type="date" value={expiry} onChange={(e) => setExpiry(e.target.value)} required />
      </div>
      <div className="flex items-center justify-between rounded-lg border p-3">
        <div>
          <Label className="text-sm font-medium">Active</Label>
          <p className="text-xs text-zinc-500">Coupon can be used by customers</p>
        </div>
        <Switch checked={active} onCheckedChange={setActive} />
      </div>
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
        <Button type="submit">{coupon ? "Save Changes" : "Create Coupon"}</Button>
      </DialogFooter>
    </form>
  )
}

export default function CouponsPage() {
  const [loading, setLoading] = React.useState(true)
  const [coupons, setCoupons] = React.useState<Coupon[]>([])
  const [search, setSearch] = React.useState("")
  const [page, setPage] = React.useState(1)
  const [createOpen, setCreateOpen] = React.useState(false)
  const [editTarget, setEditTarget] = React.useState<Coupon | null>(null)
  const [deleteTarget, setDeleteTarget] = React.useState<Coupon | null>(null)

  React.useEffect(() => {
    const timer = setTimeout(() => { setCoupons(mockCoupons); setLoading(false) }, 800)
    return () => clearTimeout(timer)
  }, [])

  const filtered = React.useMemo(() => {
    let result = [...coupons]
    if (search) {
      const q = search.toLowerCase()
      result = result.filter((c) => c.code.toLowerCase().includes(q))
    }
    return result
  }, [coupons, search])

  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE)
  const paginated = filtered.slice((page - 1) * ITEMS_PER_PAGE, page * ITEMS_PER_PAGE)

  const handleCreate = (data: Partial<Coupon>) => {
    const newCoupon: Coupon = {
      id: Date.now().toString(),
      code: data.code || "",
      type: data.type || "percentage",
      value: data.value || 0,
      minPurchase: data.minPurchase || 0,
      usageCount: 0,
      maxUses: data.maxUses || 100,
      expiry: data.expiry || "",
      active: data.active ?? true,
    }
    setCoupons((prev) => [...prev, newCoupon])
    setCreateOpen(false)
  }

  const handleEdit = (data: Partial<Coupon>) => {
    if (!editTarget) return
    setCoupons((prev) => prev.map((c) =>
      c.id === editTarget.id ? { ...c, ...data } : c
    ))
    setEditTarget(null)
  }

  const handleDelete = () => {
    if (!deleteTarget) return
    setCoupons((prev) => prev.filter((c) => c.id !== deleteTarget.id))
    setDeleteTarget(null)
  }

  const toggleActive = (id: string) => {
    setCoupons((prev) => prev.map((c) => c.id === id ? { ...c, active: !c.active } : c))
  }

  const duplicateCoupon = (coupon: Coupon) => {
    const newCoupon: Coupon = { ...coupon, id: Date.now().toString(), code: `${coupon.code}-CPY`, usageCount: 0, active: false }
    setCoupons((prev) => [...prev, newCoupon])
  }

  const isExpired = (expiry: string) => new Date(expiry) < new Date()

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Coupons</h1>
          <p className="text-sm text-zinc-500 mt-1">{coupons.filter((c) => c.active).length} active coupons</p>
        </div>
        <Dialog open={createOpen} onOpenChange={setCreateOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              Create Coupon
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Create Coupon</DialogTitle>
              <DialogDescription>Set up a new discount coupon for customers.</DialogDescription>
            </DialogHeader>
            <CouponForm onSave={handleCreate} onCancel={() => setCreateOpen(false)} />
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardContent className="p-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <Input
              placeholder="Search by coupon code..."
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
                <Skeleton className="h-4 w-28" />
                <Skeleton className="h-4 w-20" />
                <Skeleton className="h-4 w-16" />
                <Skeleton className="h-4 w-20" />
                <Skeleton className="h-4 w-12" />
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-6 w-14 rounded-full" />
              </div>
            ))}
          </CardContent>
        ) : paginated.length === 0 ? (
          <CardContent className="flex flex-col items-center justify-center py-16">
            <TicketPercent className="h-12 w-12 text-zinc-300 dark:text-zinc-600 mb-4" />
            <h3 className="text-lg font-semibold mb-1">No coupons yet</h3>
            <p className="text-sm text-zinc-500 mb-4">Create your first coupon to start promoting.</p>
            <Button onClick={() => setCreateOpen(true)}>
              <Plus className="h-4 w-4 mr-2" /> Create Coupon
            </Button>
          </CardContent>
        ) : (
          <>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Code</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Value</TableHead>
                  <TableHead>Min Purchase</TableHead>
                  <TableHead className="text-right">Usage</TableHead>
                  <TableHead>Expiry</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="w-24 text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginated.map((coupon) => (
                  <TableRow key={coupon.id}>
                    <TableCell>
                      <code className="rounded bg-zinc-100 dark:bg-zinc-800 px-2 py-0.5 text-sm font-mono font-semibold">
                        {coupon.code}
                      </code>
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary" className="font-normal text-[11px]">
                        {coupon.type === "percentage" ? "%" : "$"}
                      </Badge>
                    </TableCell>
                    <TableCell className="font-medium">
                      {coupon.type === "percentage" ? `${coupon.value}%` : formatPrice(coupon.value)}
                    </TableCell>
                    <TableCell className="text-zinc-500">
                      {coupon.minPurchase > 0 ? formatPrice(coupon.minPurchase) : "None"}
                    </TableCell>
                    <TableCell className="text-right">
                      <span className="text-sm">
                        {coupon.usageCount}/{coupon.maxUses}
                      </span>
                    </TableCell>
                    <TableCell className={cn("text-sm", isExpired(coupon.expiry) && "text-red-500")}>
                      <div className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {formatDate(coupon.expiry)}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Switch checked={coupon.active} onCheckedChange={() => toggleActive(coupon.id)} />
                        <span className={cn("text-xs", coupon.active ? "text-emerald-600" : "text-zinc-400")}>
                          {coupon.active ? "Active" : "Inactive"}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center justify-end gap-1">
                        <Button variant="ghost" size="icon-sm" onClick={() => setEditTarget(coupon)}>
                          <Edit className="h-3.5 w-3.5" />
                        </Button>
                        <Button variant="ghost" size="icon-sm" onClick={() => duplicateCoupon(coupon)}>
                          <Copy className="h-3.5 w-3.5" />
                        </Button>
                        <Button variant="ghost" size="icon-sm" className="text-red-500" onClick={() => setDeleteTarget(coupon)}>
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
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

      <Dialog open={!!editTarget} onOpenChange={(o) => !o && setEditTarget(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Edit Coupon</DialogTitle>
            <DialogDescription>Update coupon details.</DialogDescription>
          </DialogHeader>
          {editTarget && (
            <CouponForm coupon={editTarget} onSave={handleEdit} onCancel={() => setEditTarget(null)} />
          )}
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteTarget} onOpenChange={(o) => !o && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Coupon</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete <strong>{deleteTarget?.code}</strong>? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-red-500 hover:bg-red-600">Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
