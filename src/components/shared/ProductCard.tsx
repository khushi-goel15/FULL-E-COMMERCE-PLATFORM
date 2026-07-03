'use client';

import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Heart, ShoppingBag, Eye, Star } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { useWishlistStore } from '@/store/wishlist-store';
import { useCartStore } from '@/store/cart-store';
import { cn, formatPrice, calculateDiscount } from '@/utils';
import type { Product } from '@/types';

interface ProductCardProps {
  product: Product;
  variant?: 'grid' | 'list' | 'compact';
  index?: number;
}

const badgeConfig: Record<string, { label: string; variant: 'default' | 'secondary' | 'destructive' | 'premium' | 'success' | 'warning' | 'outline' }> = {
  isNew: { label: 'New', variant: 'default' },
  isBestSeller: { label: 'Best Seller', variant: 'premium' },
  isTrending: { label: 'Trending', variant: 'success' },
  isFeatured: { label: 'Featured', variant: 'secondary' },
};

export function ProductCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-xl border bg-card">
      <Skeleton className="aspect-square w-full" />
      <div className="space-y-3 p-4">
        <Skeleton className="h-3 w-16" />
        <Skeleton className="h-5 w-3/4" />
        <Skeleton className="h-4 w-1/3" />
        <Skeleton className="h-10 w-full" />
      </div>
    </div>
  );
}

export function ProductCard({ product, variant = 'grid', index = 0 }: ProductCardProps) {
  const { isInWishlist, toggleItem } = useWishlistStore();
  const addItem = useCartStore((state) => state.addItem);

  const primaryImage = product.images.find((img) => img.isPrimary) || product.images[0];
  const hasDiscount = product.compareAtPrice && product.compareAtPrice > product.price;
  const discountPercent = hasDiscount ? calculateDiscount(product.price, product.compareAtPrice!) : 0;

  const activeBadge = Object.entries(badgeConfig).find(
    ([key]) => product[key as keyof Product]
  );

  const colors = product.variants.filter((v) => v.color && v.colorHex).map((v) => ({
    name: v.color!,
    hex: v.colorHex!,
    available: v.stock > 0,
  }));

  const uniqueColors = colors.filter(
    (c, i, arr) => arr.findIndex((x) => x.name === c.name) === i
  );

  const sizes = product.variants.filter((v) => v.size).map((v) => ({
    label: v.size!,
    value: v.size!,
    available: v.stock > 0,
  }));

  const uniqueSizes = sizes.filter(
    (s, i, arr) => arr.findIndex((x) => x.value === s.value) === i
  );

  const inWishlist = isInWishlist(product.id);

  if (variant === 'compact') {
    return (
      <motion.div
        initial={{ opacity: 0, x: -10 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.3, delay: index * 0.03 }}
      >
        <Link
          href={`/products/${product.slug}`}
          className="group flex items-center gap-3 rounded-lg p-2 transition-colors hover:bg-accent/50"
        >
          <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-muted">
            {primaryImage && (
              <Image
                src={primaryImage.url}
                alt={primaryImage.alt}
                fill
                className="object-cover"
                sizes="56px"
              />
            )}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-foreground">{product.name}</p>
            <p className="text-sm font-semibold text-foreground">{formatPrice(product.price, product.currency)}</p>
          </div>
          {hasDiscount && (
            <Badge variant="destructive" className="shrink-0">-{discountPercent}%</Badge>
          )}
        </Link>
      </motion.div>
    );
  }

  if (variant === 'list') {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-30px' }}
        transition={{ duration: 0.4, delay: index * 0.05 }}
      >
        <Link
          href={`/products/${product.slug}`}
          className="group flex gap-5 rounded-xl border bg-card p-4 transition-shadow hover:shadow-md"
        >
          <div className="relative aspect-square h-40 w-40 shrink-0 overflow-hidden rounded-lg bg-muted">
            {primaryImage && (
              <Image
                src={primaryImage.url}
                alt={primaryImage.alt}
                fill
                className="object-cover transition-transform duration-500 group-hover:scale-105"
                sizes="160px"
              />
            )}
            {activeBadge && (
              <Badge
                variant={activeBadge[1].variant}
                className="absolute left-2 top-2"
              >
                {activeBadge[1].label}
              </Badge>
            )}
            {hasDiscount && (
              <Badge
                variant="destructive"
                className="absolute right-2 top-2"
              >
                -{discountPercent}%
              </Badge>
            )}
          </div>

          <div className="flex flex-1 flex-col justify-between py-1">
            <div>
              <p className="text-xs text-muted-foreground">{product.brand.name}</p>
              <h3 className="mt-1 text-lg font-semibold text-foreground group-hover:text-primary transition-colors">
                {product.name}
              </h3>
              <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                {product.shortDescription}
              </p>
              <div className="mt-2 flex items-center gap-1">
                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                <span className="text-sm font-medium text-foreground">{product.rating}</span>
                <span className="text-sm text-muted-foreground">({product.reviewCount})</span>
              </div>
            </div>

            <div className="mt-3 flex items-center justify-between">
              <div className="flex items-baseline gap-2">
                <span className="text-xl font-bold text-foreground">
                  {formatPrice(product.price, product.currency)}
                </span>
                {hasDiscount && (
                  <span className="text-sm text-muted-foreground line-through">
                    {formatPrice(product.compareAtPrice!, product.currency)}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    toggleItem(product);
                  }}
                  className="flex h-9 w-9 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-accent hover:text-destructive"
                  aria-label={inWishlist ? 'Remove from wishlist' : 'Add to wishlist'}
                >
                  <Heart className="h-4 w-4" fill={inWishlist ? 'currentColor' : 'none'} />
                </button>
                <Button size="sm" onClick={(e) => { e.preventDefault(); addItem(product); }}>
                  <ShoppingBag className="mr-1.5 h-4 w-4" />
                  Add to Cart
                </Button>
              </div>
            </div>
          </div>
        </Link>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-30px' }}
      transition={{ duration: 0.4, delay: index * 0.05 }}
      className="group"
    >
      <div className="relative overflow-hidden rounded-xl border bg-card transition-shadow duration-300 hover:shadow-lg">
        <Link
          href={`/products/${product.slug}`}
          className="block"
        >
          <div className="relative aspect-square overflow-hidden bg-muted">
            {primaryImage ? (
              <Image
                src={primaryImage.url}
                alt={primaryImage.alt}
                fill
                className="object-cover transition-transform duration-500 group-hover:scale-110"
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
              />
            ) : (
              <div className="flex h-full items-center justify-center text-muted-foreground/40">
                <ShoppingBag className="h-12 w-12" />
              </div>
            )}

            <div className="absolute left-2 top-2 flex flex-col gap-1">
              {activeBadge && (
                <Badge variant={activeBadge[1].variant}>
                  {activeBadge[1].label}
                </Badge>
              )}
              {hasDiscount && (
                <Badge variant="destructive">
                  -{discountPercent}%
                </Badge>
              )}
            </div>

            <div className="absolute right-2 top-2 flex flex-col gap-1.5">
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  toggleItem(product);
                }}
                className={cn(
                  'flex items-center justify-center rounded-full bg-background/80 p-2 shadow-sm backdrop-blur-sm transition-all hover:bg-background',
                  inWishlist
                    ? 'text-destructive'
                    : 'text-muted-foreground opacity-0 group-hover:opacity-100'
                )}
                aria-label={inWishlist ? 'Remove from wishlist' : 'Add to wishlist'}
              >
                <Heart className="h-4 w-4" fill={inWishlist ? 'currentColor' : 'none'} />
              </button>

              <Link
                href={`/products/${product.slug}`}
                className="flex items-center justify-center rounded-full bg-background/80 p-2 text-muted-foreground opacity-0 shadow-sm backdrop-blur-sm transition-all hover:bg-background hover:text-foreground group-hover:opacity-100"
                aria-label="Quick view"
              >
                <Eye className="h-4 w-4" />
              </Link>
            </div>

            <div className="absolute inset-x-0 bottom-0 translate-y-full p-3 transition-transform duration-300 group-hover:translate-y-0">
              <Button
                size="sm"
                className="w-full gap-1.5 shadow-lg"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  addItem(product);
                }}
              >
                <ShoppingBag className="h-4 w-4" />
                Quick Add
              </Button>
            </div>
          </div>
        </Link>

        <div className="p-4">
          <p className="text-xs text-muted-foreground">{product.brand.name}</p>

          <Link href={`/products/${product.slug}`}>
            <h3 className="mt-1 text-sm font-semibold text-foreground transition-colors hover:text-primary line-clamp-2">
              {product.name}
            </h3>
          </Link>

          <div className="mt-1.5 flex items-center gap-1">
            <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
            <span className="text-xs font-medium text-foreground">{product.rating}</span>
            <span className="text-xs text-muted-foreground">({product.reviewCount})</span>
          </div>

          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-base font-bold text-foreground">
              {formatPrice(product.price, product.currency)}
            </span>
            {hasDiscount && (
              <span className="text-xs text-muted-foreground line-through">
                {formatPrice(product.compareAtPrice!, product.currency)}
              </span>
            )}
          </div>

          {uniqueColors.length > 0 && (
            <div className="mt-2 flex items-center gap-1">
              {uniqueColors.slice(0, 4).map((color) => (
                <span
                  key={color.name}
                  className="inline-block h-3.5 w-3.5 rounded-full border border-black/10"
                  style={{ backgroundColor: color.hex }}
                  title={color.name}
                />
              ))}
              {uniqueColors.length > 4 && (
                <span className="text-[10px] text-muted-foreground">+{uniqueColors.length - 4}</span>
              )}
            </div>
          )}

          <div className="mt-3">
            <Button
              size="sm"
              className="w-full gap-1.5"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                addItem(product);
              }}
            >
              <ShoppingBag className="h-4 w-4" />
              Add to Cart
            </Button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
