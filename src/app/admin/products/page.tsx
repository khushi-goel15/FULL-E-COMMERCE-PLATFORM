"use client"

import * as React from "react"
import Image from "next/image"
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
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import {
  Plus,
  Search,
  Filter,
  MoreHorizontal,
  Edit,
  Trash2,
  Copy,
  ToggleLeft,
  ToggleRight,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Package,
  AlertCircle,
  X,
  Loader2,
} from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"

type ProductStatus = "Active" | "Draft" | "Archived"
type SortField = "name" | "price" | "stock" | "category"
type SortDir = "asc" | "desc"

interface Product {
  id: string
  name: string
  sku: string
  category: string
  price: number
  stock: number
  status: ProductStatus
  image: string
  createdAt: string
}

const mockProducts: Product[] = [
  { id: "1", name: "Wireless Bluetooth Headphones", sku: "WH-1000", category: "Electronics", price: 149.99, stock: 45, status: "Active", image: "", createdAt: "2026-06-15" },
  { id: "2", name: "Organic Cotton T-Shirt", sku: "CT-200", category: "Fashion", price: 29.99, stock: 200, status: "Active", image: "", createdAt: "2026-06-10" },
  { id: "3", name: "Smart Water Bottle", sku: "SW-300", category: "Lifestyle", price: 39.99, stock: 78, status: "Active", image: "", createdAt: "2026-05-28" },
  { id: "4", name: "Minimalist Desk Lamp", sku: "DL-150", category: "Home", price: 59.99, stock: 32, status: "Draft", image: "", createdAt: "2026-05-20" },
  { id: "5", name: "Leather Journal Set", sku: "LJ-080", category: "Stationery", price: 24.99, stock: 0, status: "Archived", image: "", createdAt: "2026-05-15" },
  { id: "6", name: "Portable Charger 10000mAh", sku: "PC-400", category: "Electronics", price: 49.99, stock: 120, status: "Active", image: "", createdAt: "2026-05-10" },
  { id: "7", name: "Yoga Mat Premium", sku: "YM-050", category: "Fitness", price: 44.99, stock: 65, status: "Active", image: "", createdAt: "2026-05-05" },
  { id: "8", name: "Ceramic Coffee Mug Set", sku: "CM-120", category: "Home", price: 34.99, stock: 0, status: "Draft", image: "", createdAt: "2026-04-28" },
]

const categories = ["All", "Electronics", "Fashion", "Home", "Lifestyle", "Stationery", "Fitness"]
const statuses = ["All", "Active", "Draft", "Archived"]
const stockFilters = ["All", "In Stock", "Low Stock", "Out of Stock"]
const ITEMS_PER_PAGE = 5

function getStockStatus(stock: number): { label: string; variant: "success" | "warning" | "destructive" } {
  if (stock === 0) return { label: "Out of Stock", variant: "destructive" }
  if (stock < 20) return { label: "Low Stock", variant: "warning" }
  return { label: "In Stock", variant: "success" }
}

export default function ProductsPage() {
  const [loading, setLoading] = React.useState(true)
  const [products, setProducts] = React.useState<Product[]>([])
  const [search, setSearch] = React.useState("")
  const [categoryFilter, setCategoryFilter] = React.useState("All")
  const [statusFilter, setStatusFilter] = React.useState("All")
  const [stockFilter, setStockFilter] = React.useState("All")
  const [sortField, setSortField] = React.useState<SortField>("name")
  const [sortDir, setSortDir] = React.useState<SortDir>("asc")
  const [page, setPage] = React.useState(1)
  const [selected, setSelected] = React.useState<string[]>([])
  const [deleteTarget, setDeleteTarget] = React.useState<Product | null>(null)
  const [addDialogOpen, setAddDialogOpen] = React.useState(false)
  const [editTarget, setEditTarget] = React.useState<Product | null>(null)

  React.useEffect(() => {
    const timer = setTimeout(() => {
      setProducts(mockProducts)
      setLoading(false)
    }, 800)
    return () => clearTimeout(timer)
  }, [])

  const filtered = React.useMemo(() => {
    let result = [...products]
    if (search) {
      const q = search.toLowerCase()
      result = result.filter((p) => p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q))
    }
    if (categoryFilter !== "All") result = result.filter((p) => p.category === categoryFilter)
    if (statusFilter !== "All") result = result.filter((p) => p.status === statusFilter)
    if (stockFilter === "In Stock") result = result.filter((p) => p.stock >= 20)
    else if (stockFilter === "Low Stock") result = result.filter((p) => p.stock > 0 && p.stock < 20)
    else if (stockFilter === "Out of Stock") result = result.filter((p) => p.stock === 0)

    result.sort((a, b) => {
      let cmp = 0
      if (sortField === "name") cmp = a.name.localeCompare(b.name)
      else if (sortField === "price") cmp = a.price - b.price
      else if (sortField === "stock") cmp = a.stock - b.stock
      else if (sortField === "category") cmp = a.category.localeCompare(b.category)
      return sortDir === "asc" ? cmp : -cmp
    })
    return result
  }, [products, search, categoryFilter, statusFilter, stockFilter, sortField, sortDir])

  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE)
  const paginated = filtered.slice((page - 1) * ITEMS_PER_PAGE, page * ITEMS_PER_PAGE)

  const handleSort = (field: SortField) => {
    if (sortField === field) setSortDir((d) => (d === "asc" ? "desc" : "asc"))
    else { setSortField(field); setSortDir("asc") }
  }

  const toggleSelect = (id: string) => {
    setSelected((prev) => prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id])
  }

  const toggleSelectAll = () => {
    if (selected.length === paginated.length) setSelected([])
    else setSelected(paginated.map((p) => p.id))
  }

  const handleDelete = () => {
    if (!deleteTarget) return
    setProducts((prev) => prev.filter((p) => p.id !== deleteTarget.id))
    setSelected((prev) => prev.filter((id) => id !== deleteTarget.id))
    setDeleteTarget(null)
  }

  const handleBulkDelete = () => {
    setProducts((prev) => prev.filter((p) => !selected.includes(p.id)))
    setSelected([])
  }

  const toggleStatus = (id: string) => {
    setProducts((prev) => prev.map((p) =>
      p.id === id ? { ...p, status: p.status === "Active" ? "Draft" : "Active" as ProductStatus } : p
    ))
  }

  const duplicateProduct = (product: Product) => {
    const newProduct: Product = { ...product, id: Date.now().toString(), name: `${product.name} (Copy)`, sku: `${product.sku}-CPY`, status: "Draft" }
    setProducts((prev) => [...prev, newProduct])
  }

  const SortIcon = ({ field }: { field: SortField }) => {
    if (sortField !== field) return <ArrowUpDown className="h-3 w-3 ml-1 opacity-30" />
    return sortDir === "asc" ? <ArrowUp className="h-3 w-3 ml-1" /> : <ArrowDown className="h-3 w-3 ml-1" />
  }

  const colClass = "cursor-pointer select-none hover:text-foreground transition-colors"

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Products</h1>
          <p className="text-sm text-zinc-500 mt-1">{products.length} total products</p>
        </div>
        <Dialog open={addDialogOpen} onOpenChange={setAddDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              Add Product
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-lg">
            <DialogHeader>
              <DialogTitle>Add New Product</DialogTitle>
              <DialogDescription>Fill in the details below to create a new product.</DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="name">Product Name</Label>
                <Input id="name" placeholder="Enter product name" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="sku">SKU</Label>
                  <Input id="sku" placeholder="e.g. PRD-001" />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="price">Price</Label>
                  <Input id="price" type="number" step="0.01" placeholder="0.00" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label>Category</Label>
                  <Select>
                    <SelectTrigger><SelectValue placeholder="Select category" /></SelectTrigger>
                    <SelectContent>
                      {categories.filter((c) => c !== "All").map((c) => (
                        <SelectItem key={c} value={c}>{c}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="stock">Stock</Label>
                  <Input id="stock" type="number" placeholder="0" />
                </div>
              </div>
              <div className="grid gap-2">
                <Label>Status</Label>
                <Select defaultValue="Draft">
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Active">Active</SelectItem>
                    <SelectItem value="Draft">Draft</SelectItem>
                    <SelectItem value="Archived">Archived</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setAddDialogOpen(false)}>Cancel</Button>
              <Button onClick={() => setAddDialogOpen(false)}>Create Product</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
              <Input
                placeholder="Search products by name or SKU..."
                className="h-9 pl-9"
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1) }}
              />
            </div>
            <Select value={categoryFilter} onValueChange={(v) => { setCategoryFilter(v); setPage(1) }}>
              <SelectTrigger className="w-36 h-9"><Filter className="h-3.5 w-3.5 mr-2" /> <SelectValue /></SelectTrigger>
              <SelectContent>
                {categories.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
              </SelectContent>
            </Select>
            <Select value={statusFilter} onValueChange={(v) => { setStatusFilter(v); setPage(1) }}>
              <SelectTrigger className="w-32 h-9"><SelectValue placeholder="Status" /></SelectTrigger>
              <SelectContent>
                {statuses.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
              </SelectContent>
            </Select>
            <Select value={stockFilter} onValueChange={(v) => { setStockFilter(v); setPage(1) }}>
              <SelectTrigger className="w-32 h-9"><SelectValue placeholder="Stock" /></SelectTrigger>
              <SelectContent>
                {stockFilters.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {selected.length > 0 && (
        <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="flex items-center gap-3 px-1">
          <p className="text-sm text-zinc-500">{selected.length} selected</p>
          <Button variant="outline" size="sm" className="h-8 text-red-500 border-red-200 hover:bg-red-50 dark:hover:bg-red-950" onClick={handleBulkDelete}>
            <Trash2 className="h-3.5 w-3.5 mr-1.5" /> Delete Selected
          </Button>
          <Button variant="outline" size="sm" className="h-8" onClick={() => {
            setProducts((prev) => prev.map((p) => selected.includes(p.id) ? { ...p, status: "Active" as ProductStatus } : p))
            setSelected([])
          }}>
            <ToggleRight className="h-3.5 w-3.5 mr-1.5" /> Activate
          </Button>
          <Button variant="outline" size="sm" className="h-8" onClick={() => {
            setProducts((prev) => prev.map((p) => selected.includes(p.id) ? { ...p, status: "Draft" as ProductStatus } : p))
            setSelected([])
          }}>
            <ToggleLeft className="h-3.5 w-3.5 mr-1.5" /> Deactivate
          </Button>
        </motion.div>
      )}

      <Card>
        {loading ? (
          <CardContent className="p-6 space-y-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="flex items-center gap-4">
                <Skeleton className="h-10 w-10 rounded" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-48" />
                  <Skeleton className="h-3 w-24" />
                </div>
                <Skeleton className="h-4 w-16" />
                <Skeleton className="h-4 w-20" />
                <Skeleton className="h-6 w-16 rounded-full" />
                <Skeleton className="h-8 w-8" />
              </div>
            ))}
          </CardContent>
        ) : paginated.length === 0 ? (
          <CardContent className="flex flex-col items-center justify-center py-16">
            <Package className="h-12 w-12 text-zinc-300 dark:text-zinc-600 mb-4" />
            <h3 className="text-lg font-semibold mb-1">No products yet</h3>
            <p className="text-sm text-zinc-500 mb-4">Get started by adding your first product.</p>
            <Button onClick={() => setAddDialogOpen(true)}>
              <Plus className="h-4 w-4 mr-2" /> Add Product
            </Button>
          </CardContent>
        ) : (
          <>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-10">
                    <Checkbox
                      checked={paginated.length > 0 && selected.length === paginated.length}
                      onCheckedChange={toggleSelectAll}
                    />
                  </TableHead>
                  <TableHead className="w-12">Image</TableHead>
                  <TableHead className={colClass} onClick={() => handleSort("name")}>
                    <span className="inline-flex items-center">Name <SortIcon field="name" /></span>
                  </TableHead>
                  <TableHead>SKU</TableHead>
                  <TableHead className={colClass} onClick={() => handleSort("category")}>
                    <span className="inline-flex items-center">Category <SortIcon field="category" /></span>
                  </TableHead>
                  <TableHead className={colClass + " text-right"} onClick={() => handleSort("price")}>
                    <span className="inline-flex items-center justify-end">Price <SortIcon field="price" /></span>
                  </TableHead>
                  <TableHead className={colClass + " text-right"} onClick={() => handleSort("stock")}>
                    <span className="inline-flex items-center justify-end">Stock <SortIcon field="stock" /></span>
                  </TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="w-12"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginated.map((product) => {
                  const stockInfo = getStockStatus(product.stock)
                  return (
                    <TableRow key={product.id} className={cn(selected.includes(product.id) && "bg-muted/50")}>
                      <TableCell>
                        <Checkbox checked={selected.includes(product.id)} onCheckedChange={() => toggleSelect(product.id)} />
                      </TableCell>
                      <TableCell>
                        <div className="h-10 w-10 rounded-lg border bg-zinc-50 dark:bg-zinc-800 flex items-center justify-center overflow-hidden">
                          <Package className="h-5 w-5 text-zinc-400" />
                        </div>
                      </TableCell>
                      <TableCell className="font-medium">{product.name}</TableCell>
                      <TableCell className="text-zinc-500 text-xs font-mono">{product.sku}</TableCell>
                      <TableCell><Badge variant="secondary" className="font-normal">{product.category}</Badge></TableCell>
                      <TableCell className="text-right font-medium">{formatPrice(product.price)}</TableCell>
                      <TableCell className="text-right">
                        <Badge variant={stockInfo.variant} className="font-normal text-[11px]">{stockInfo.label} ({product.stock})</Badge>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={product.status === "Active" ? "success" : product.status === "Draft" ? "warning" : "secondary"}
                          className="font-normal text-[11px]"
                        >
                          {product.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon-sm">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-44">
                            <DropdownMenuItem onClick={() => setEditTarget(product)}>
                              <Edit className="h-3.5 w-3.5 mr-2" /> Edit
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => duplicateProduct(product)}>
                              <Copy className="h-3.5 w-3.5 mr-2" /> Duplicate
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => toggleStatus(product.id)}>
                              {product.status === "Active" ? <ToggleLeft className="h-3.5 w-3.5 mr-2" /> : <ToggleRight className="h-3.5 w-3.5 mr-2" />}
                              {product.status === "Active" ? "Deactivate" : "Activate"}
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem className="text-red-500" onClick={() => setDeleteTarget(product)}>
                              <Trash2 className="h-3.5 w-3.5 mr-2" /> Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>

            <div className="flex items-center justify-between border-t px-4 py-3">
              <p className="text-sm text-zinc-500">
                Showing {(page - 1) * ITEMS_PER_PAGE + 1}-{Math.min(page * ITEMS_PER_PAGE, filtered.length)} of {filtered.length}
              </p>
              <div className="flex items-center gap-1">
                <Button variant="outline" size="sm" disabled={page === 1} onClick={() => setPage(page - 1)}>
                  Previous
                </Button>
                {Array.from({ length: totalPages }).map((_, i) => (
                  <Button
                    key={i}
                    variant={page === i + 1 ? "default" : "outline"}
                    size="sm"
                    className="w-8 h-8 p-0"
                    onClick={() => setPage(i + 1)}
                  >
                    {i + 1}
                  </Button>
                ))}
                <Button variant="outline" size="sm" disabled={page === totalPages || totalPages === 0} onClick={() => setPage(page + 1)}>
                  Next
                </Button>
              </div>
            </div>
          </>
        )}
      </Card>

      <AlertDialog open={!!deleteTarget} onOpenChange={(o) => !o && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Product</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete <strong>{deleteTarget?.name}</strong>? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-red-500 hover:bg-red-600">Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Dialog open={!!editTarget} onOpenChange={(o) => !o && setEditTarget(null)}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Edit Product</DialogTitle>
            <DialogDescription>Update the product details.</DialogDescription>
          </DialogHeader>
          {editTarget && (
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="edit-name">Product Name</Label>
                <Input id="edit-name" defaultValue={editTarget.name} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="edit-sku">SKU</Label>
                  <Input id="edit-sku" defaultValue={editTarget.sku} />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="edit-price">Price</Label>
                  <Input id="edit-price" type="number" defaultValue={editTarget.price} />
                </div>
              </div>
              <div className="grid gap-2">
                <Label>Category</Label>
                <Select defaultValue={editTarget.category}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {categories.filter((c) => c !== "All").map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label>Status</Label>
                <Select defaultValue={editTarget.status}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Active">Active</SelectItem>
                    <SelectItem value="Draft">Draft</SelectItem>
                    <SelectItem value="Archived">Archived</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditTarget(null)}>Cancel</Button>
            <Button onClick={() => setEditTarget(null)}>Save Changes</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
