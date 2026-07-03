'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X, ShoppingBag, Plus, Star, ArrowLeft,
  Scale, Package, Check, Minus, AlertCircle
} from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/services/api';
import { useCartStore } from '@/store/cart-store';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { EmptyState } from '@/components/shared/EmptyState';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogClose,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { cn, formatPrice, calculateDiscount } from '@/utils';
import type { Product } from '@/types';

interface CompareProduct {
  id: string;
  name: string;
  slug: string;
  image: string;
  price: number;
  compareAtPrice?: number;
  rating: number;
  reviewCount: number;
  brand: { name: string; slug: string };
  category: { name: string; slug: string };
  specifications: { label: string; value: string }[];
  features: string[];
  stock: number;
  currency: string;
  discount?: number;
}

const MOCK_COMPARE_IDS = ['prod-1', 'prod-6', 'prod-11'];

export default function ComparePage() {
  const addItem = useCartStore((s) => s.addItem);
  const [compareIds, setCompareIds] = useState<string[]>(MOCK_COMPARE_IDS);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const { data: allProducts } = useQuery({
    queryKey: ['products', { sort: 'newest' }],
    queryFn: () => api.getProducts({ sortBy: 'newest' }),
  });

  const compareProducts = useMemo(() => {
    if (!allProducts?.data) return [];
    return allProducts.data.filter((p) => compareIds.includes(p.id));
  }, [allProducts, compareIds]);

  const availableProducts = useMemo(() => {
    if (!allProducts?.data) return [];
    return allProducts.data.filter(
      (p) => !compareIds.includes(p.id) &&
        (!searchQuery || p.name.toLowerCase().includes(searchQuery.toLowerCase()))
    );
  }, [allProducts, compareIds, searchQuery]);

  const handleRemove = (id: string) => {
    setCompareIds((prev) => prev.filter((pid) => pid !== id));
  };

  const handleAdd = (id: string) => {
    setCompareIds((prev) => [...prev, id]);
    setIsAddDialogOpen(false);
    setSearchQuery('');
  };

  const handleAddToCart = (product: Product) => {
    addItem(product);
  };

  const allSpecs = useMemo(() => {
    const specSet = new Set<string>();
    compareProducts.forEach((p) => {
      p.specifications.forEach((s) => specSet.add(s.label));
    });
    return Array.from(specSet);
  }, [compareProducts]);

  const allFeatures = useMemo(() => {
    const featureSet = new Set<string>();
    compareProducts.forEach((p) => {
      p.features.forEach((f) => featureSet.add(f));
    });
    return Array.from(featureSet);
  }, [compareProducts]);

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
              <Link href="/" className="hover:text-foreground transition-colors">Home</Link>
              <span>/</span>
              <span className="font-medium text-foreground">Compare Products</span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
              <Scale className="h-6 w-6" />
              Compare Products
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Compare up to 4 products side by side
            </p>
          </div>

          {compareProducts.length < 4 && compareProducts.length > 0 && (
            <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
              <DialogTrigger asChild>
                <Button className="gap-1.5">
                  <Plus className="h-4 w-4" />
                  Add More Products
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-md">
                <DialogHeader>
                  <DialogTitle>Add Product to Compare</DialogTitle>
                </DialogHeader>
                <div className="space-y-3 pt-4">
                  <Input
                    placeholder="Search products..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    autoFocus
                  />
                  <div className="max-h-60 overflow-y-auto space-y-1">
                    {availableProducts.length === 0 ? (
                      <p className="py-6 text-center text-sm text-muted-foreground">
                        {searchQuery ? 'No products found' : 'All products added'}
                      </p>
                    ) : (
                      availableProducts.slice(0, 10).map((p) => (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => handleAdd(p.id)}
                          className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm transition-colors hover:bg-accent"
                        >
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground/40">
                            <Package className="h-5 w-5" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="font-medium text-foreground truncate">{p.name}</p>
                            <p className="text-xs text-muted-foreground">{formatPrice(p.price)}</p>
                          </div>
                          <Plus className="h-4 w-4 shrink-0 text-muted-foreground" />
                        </button>
                      ))
                    )}
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          )}
        </div>

        {compareProducts.length === 0 ? (
          <EmptyState
            icon={<Scale className="h-10 w-10 text-muted-foreground/60" />}
            title="No products to compare"
            description="Add products to compare their features, prices, and specifications side by side."
            actionLabel="Browse Products"
            actionHref="/products"
          />
        ) : (
          <div className="overflow-x-auto -mx-4 px-4 sm:mx-0 sm:px-0">
            <div className="min-w-[640px]">
              <div className="grid gap-6" style={{ gridTemplateColumns: `180px repeat(${compareProducts.length}, 1fr)` }}>
                {/* Header row with product info */}
                <div className="sticky left-0 bg-background z-10" />

                {compareProducts.map((product) => (
                  <div key={product.id} className="relative">
                    <motion.div
                      layout
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      className="space-y-3"
                    >
                      <div className="relative aspect-square overflow-hidden rounded-xl bg-muted">
                        <div className="flex h-full items-center justify-center text-muted-foreground/40">
                          <Package className="h-16 w-16" />
                        </div>
                        {product.compareAtPrice && product.compareAtPrice > product.price && (
                          <Badge variant="destructive" className="absolute left-2 top-2">
                            -{calculateDiscount(product.price, product.compareAtPrice)}%
                          </Badge>
                        )}
                        <button
                          type="button"
                          onClick={() => handleRemove(product.id)}
                          className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-background/80 text-muted-foreground shadow-sm backdrop-blur-sm transition-all hover:bg-background hover:text-destructive"
                          aria-label="Remove from comparison"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <div className="text-center">
                        <Link href={`/products/${product.slug}`}>
                          <h3 className="text-sm font-semibold text-foreground hover:text-primary transition-colors line-clamp-2">
                            {product.name}
                          </h3>
                        </Link>
                        <p className="text-xs text-muted-foreground mt-0.5">{product.brand.name}</p>
                      </div>

                      <div className="text-center">
                        <div className="flex items-baseline justify-center gap-1.5">
                          <span className="text-lg font-bold text-foreground">
                            {formatPrice(product.price, product.currency)}
                          </span>
                          {product.compareAtPrice && product.compareAtPrice > product.price && (
                            <span className="text-xs text-muted-foreground line-through">
                              {formatPrice(product.compareAtPrice, product.currency)}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center justify-center gap-1">
                        <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                        <span className="text-sm font-medium text-foreground">{product.rating}</span>
                        <span className="text-xs text-muted-foreground">({product.reviewCount})</span>
                      </div>

                      <Button
                        size="sm"
                        className="w-full gap-1.5"
                        onClick={() => handleAddToCart(product)}
                        disabled={product.stock <= 0}
                      >
                        <ShoppingBag className="h-3.5 w-3.5" />
                        {product.stock > 0 ? 'Add to Cart' : 'Out of Stock'}
                      </Button>
                    </motion.div>
                  </div>
                ))}

                {compareProducts.length < 4 && (
                  <div className="flex items-center justify-center">
                    <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
                      <DialogTrigger asChild>
                        <button
                          type="button"
                          className="flex aspect-square w-full items-center justify-center rounded-xl border-2 border-dashed border-muted-foreground/30 bg-muted/30 text-muted-foreground transition-all hover:border-primary/50 hover:bg-muted/50 hover:text-primary"
                        >
                          <div className="text-center">
                            <Plus className="mx-auto h-8 w-8" />
                            <p className="mt-2 text-xs font-medium">Add Product</p>
                          </div>
                        </button>
                      </DialogTrigger>
                    </Dialog>
                  </div>
                )}
              </div>

              <Separator className="my-8" />

              {/* Brand row */}
              <div className="grid gap-6" style={{ gridTemplateColumns: `180px repeat(${compareProducts.length}, 1fr)` }}>
                <div className="sticky left-0 bg-background">
                  <p className="py-3 text-sm font-semibold text-foreground">Brand</p>
                </div>
                {compareProducts.map((product) => (
                  <div key={product.id} className="py-3 text-center">
                    <span className="text-sm text-muted-foreground">{product.brand.name}</span>
                  </div>
                ))}
              </div>

              <Separator />

              {/* Category row */}
              <div className="grid gap-6" style={{ gridTemplateColumns: `180px repeat(${compareProducts.length}, 1fr)` }}>
                <div className="sticky left-0 bg-background">
                  <p className="py-3 text-sm font-semibold text-foreground">Category</p>
                </div>
                {compareProducts.map((product) => (
                  <div key={product.id} className="py-3 text-center">
                    <span className="text-sm text-muted-foreground">{product.category.name}</span>
                  </div>
                ))}
              </div>

              <Separator />

              {/* Availability row */}
              <div className="grid gap-6" style={{ gridTemplateColumns: `180px repeat(${compareProducts.length}, 1fr)` }}>
                <div className="sticky left-0 bg-background">
                  <p className="py-3 text-sm font-semibold text-foreground">Availability</p>
                </div>
                {compareProducts.map((product) => (
                  <div key={product.id} className="py-3 text-center">
                    <span className={cn(
                      'inline-flex items-center gap-1 text-sm',
                      product.stock > 0 ? 'text-emerald-600' : 'text-red-500'
                    )}>
                      {product.stock > 0 ? (
                        <><Check className="h-3.5 w-3.5" /> In Stock</>
                      ) : (
                        <><Minus className="h-3.5 w-3.5" /> Out of Stock</>
                      )}
                    </span>
                  </div>
                ))}
              </div>

              <Separator />

              {/* Specifications */}
              <div className="space-y-0">
                <div className="py-4">
                  <h3 className="text-sm font-bold text-foreground">Specifications</h3>
                </div>
                {allSpecs.map((spec) => (
                  <div key={spec}>
                    <div className="grid gap-6" style={{ gridTemplateColumns: `180px repeat(${compareProducts.length}, 1fr)` }}>
                      <div className="sticky left-0 bg-background py-3">
                        <p className="text-sm font-medium text-foreground">{spec}</p>
                      </div>
                      {compareProducts.map((product) => {
                        const match = product.specifications.find((s) => s.label === spec);
                        return (
                          <div key={product.id} className="py-3 text-center">
                            <span className={cn(
                              'text-sm',
                              match ? 'text-foreground' : 'text-muted-foreground/50 italic'
                            )}>
                              {match?.value || '—'}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                    <Separator />
                  </div>
                ))}
              </div>

              {/* Features */}
              <div className="space-y-0">
                <div className="py-4">
                  <h3 className="text-sm font-bold text-foreground">Features</h3>
                </div>
                {allFeatures.map((feature) => (
                  <div key={feature}>
                    <div className="grid gap-6" style={{ gridTemplateColumns: `180px repeat(${compareProducts.length}, 1fr)` }}>
                      <div className="sticky left-0 bg-background py-3">
                        <p className="text-sm text-muted-foreground">{feature}</p>
                      </div>
                      {compareProducts.map((product) => {
                        const hasFeature = product.features.includes(feature);
                        return (
                          <div key={product.id} className="py-3 text-center">
                            {hasFeature ? (
                              <span className="inline-flex items-center justify-center rounded-full bg-emerald-100 p-1 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-400">
                                <Check className="h-3.5 w-3.5" />
                              </span>
                            ) : (
                              <span className="inline-flex items-center justify-center text-muted-foreground/30">
                                <Minus className="h-3.5 w-3.5" />
                              </span>
                            )}
                          </div>
                        );
                      })}
                    </div>
                    <Separator />
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
