'use client';

import { useState, useMemo, useCallback, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import {
  ShoppingBag,
  Trash2,
  Heart,
  Tag,
  ArrowRight,
  Package,
  Shield,
  Truck,
  Plus,
  Minus,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  ArrowLeft,
  Bookmark,
  BookmarkCheck,
  ShoppingCart,
  Sparkles,
  Repeat,
  AlertCircle,
  Check,
  X,
  Loader2,
  Percent,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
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
} from '@/components/ui/alert-dialog';
import { useCartStore } from '@/store/cart-store';
import { useWishlistStore } from '@/store/wishlist-store';
import { useMediaQuery } from '@/hooks';
import { cn, formatPrice } from '@/utils';
import {
  FREE_SHIPPING_THRESHOLD,
  TAX_RATE,
  PRODUCT_PLACEHOLDER_IMAGE,
  DELIVERY_OPTIONS,
} from '@/constants';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.05, delayChildren: 0.1 },
  },
};

const itemVariants: any = {
  hidden: { opacity: 0, x: -20, height: 0 },
  visible: {
    opacity: 1,
    x: 0,
    transition: { type: 'spring' as const, stiffness: 200, damping: 25 },
  },
  exit: {
    opacity: 0,
    x: 20,
    height: 0,
    transition: { duration: 0.3, ease: 'easeInOut' },
  },
};

const recommendedProducts = [
  {
    id: 'rec-1',
    name: 'Premium Cashmere Scarf',
    price: 89.0,
    compareAtPrice: 129.0,
    image: null,
    rating: 4.8,
    reviewCount: 124,
  },
  {
    id: 'rec-2',
    name: 'Italian Leather Gloves',
    price: 129.0,
    compareAtPrice: null,
    image: null,
    rating: 4.9,
    reviewCount: 89,
  },
  {
    id: 'rec-3',
    name: 'Merino Wool Beanie',
    price: 45.0,
    compareAtPrice: 65.0,
    image: null,
    rating: 4.7,
    reviewCount: 256,
  },
  {
    id: 'rec-4',
    name: 'Silk Tie Collection',
    price: 59.0,
    compareAtPrice: null,
    image: null,
    rating: 4.6,
    reviewCount: 78,
  },
  {
    id: 'rec-5',
    name: 'Leather Belt - Dark Brown',
    price: 79.0,
    compareAtPrice: 99.0,
    image: null,
    rating: 4.8,
    reviewCount: 192,
  },
  {
    id: 'rec-6',
    name: 'Cashmere Sweater',
    price: 199.0,
    compareAtPrice: 279.0,
    image: null,
    rating: 4.9,
    reviewCount: 341,
  },
];

const recentlyViewedProducts = [
  { id: 'rv-1', name: 'Leather Weekender Bag', price: 349.0, image: null },
  { id: 'rv-2', name: 'Designer Sunglasses', price: 189.0, image: null },
  { id: 'rv-3', name: 'Wool Overcoat', price: 599.0, image: null },
];

function EmptyCart() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="flex flex-col items-center justify-center py-20 text-center"
    >
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ delay: 0.2, type: 'spring' as const, stiffness: 200, damping: 15 }}
        className="relative mb-8"
      >
        <div className="flex h-32 w-32 items-center justify-center rounded-full bg-gradient-to-br from-primary/10 via-purple-500/10 to-accent/10">
          <ShoppingBag className="h-14 w-14 text-muted-foreground/40" />
        </div>
        <motion.div
          animate={{
            y: [0, -8, 0],
            opacity: [0.4, 1, 0.4],
          }}
          transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute -right-2 -top-2"
        >
          <Sparkles className="h-6 w-6 text-primary/60" />
        </motion.div>
      </motion.div>

      <h2 className="mb-2 text-2xl font-bold">Your cart is empty</h2>
      <p className="mb-8 max-w-md text-muted-foreground">
        Looks like you haven&apos;t added anything to your cart yet. Browse our
        collection and discover something you&apos;ll love.
      </p>

      <div className="flex flex-col gap-3 sm:flex-row">
        <Button size="lg" asChild className="gap-2">
          <Link href="/products">
            <ShoppingBag className="h-4 w-4" />
            Continue Shopping
          </Link>
        </Button>
        <Button size="lg" variant="outline" asChild className="gap-2">
          <Link href="/products?sort=newest">
            <Sparkles className="h-4 w-4" />
            New Arrivals
          </Link>
        </Button>
      </div>

      <div className="mt-16 w-full max-w-2xl">
        <div className="mb-4 flex items-center gap-2">
          <Clock className="h-4 w-4 text-muted-foreground" />
          <h3 className="text-sm font-semibold text-muted-foreground">
            Recently Viewed
          </h3>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {recentlyViewedProducts.map((product, i) => (
            <motion.div
              key={product.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 + i * 0.1 }}
            >
              <Link
                href="/products"
                className="group flex items-center gap-3 rounded-xl border bg-card p-3 transition-all hover:shadow-md sm:flex-col sm:text-center"
              >
                <div className="h-16 w-16 shrink-0 rounded-lg bg-gradient-to-br from-primary/10 to-purple-500/10 sm:h-24 sm:w-full" />
                <div className="min-w-0 flex-1 sm:mt-2">
                  <p className="truncate text-sm font-medium group-hover:text-primary">
                    {product.name}
                  </p>
                  <p className="mt-0.5 text-sm font-semibold text-muted-foreground">
                    {formatPrice(product.price)}
                  </p>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}

function FreeShippingBar({ subtotal }: { subtotal: number }) {
  const progress = Math.min((subtotal / FREE_SHIPPING_THRESHOLD) * 100, 100);
  const remaining = FREE_SHIPPING_THRESHOLD - subtotal;
  const isFree = subtotal >= FREE_SHIPPING_THRESHOLD;

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-xl border bg-gradient-to-r from-primary/5 via-purple-500/5 to-accent/5 p-4"
    >
      <div className="mb-2 flex items-center gap-2 text-sm">
        <Truck
          className={cn(
            'h-4 w-4',
            isFree ? 'text-emerald-500' : 'text-primary'
          )}
        />
        {isFree ? (
          <span className="font-medium text-emerald-500">
            You&apos;ve earned free shipping!
          </span>
        ) : (
          <span className="text-muted-foreground">
            Add{' '}
            <span className="font-semibold text-foreground">
              {formatPrice(remaining)}
            </span>{' '}
            for free shipping
          </span>
        )}
      </div>
      <div className="relative h-2 w-full overflow-hidden rounded-full bg-muted">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          className={cn(
            'h-full rounded-full transition-colors',
            isFree
              ? 'bg-emerald-500'
              : 'bg-gradient-to-r from-primary via-purple-500 to-accent'
          )}
        />
        {!isFree && (
          <motion.div
            initial={{ left: `${progress}%` }}
            animate={{ left: `${progress}%` }}
            className="absolute top-1/2 h-3 w-3 -translate-y-1/2 rounded-full border-2 border-background bg-primary shadow-md"
          />
        )}
      </div>
    </motion.div>
  );
}

function CouponInput() {
  const { coupon, applyCoupon } = useCartStore();
  const [code, setCode] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const validCoupons = useMemo(
    () => ({
      SAVE10: { code: 'SAVE10', type: 'percentage' as const, value: 10, isActive: true, id: 'c1', expiresAt: '' },
      WELCOME20: { code: 'WELCOME20', type: 'percentage' as const, value: 20, isActive: true, id: 'c2', expiresAt: '' },
      FREESHIP: { code: 'FREESHIP', type: 'fixed' as const, value: 15, isActive: true, id: 'c3', expiresAt: '' },
    }),
    []
  );

  const handleApply = useCallback(async () => {
    const trimmed = code.trim().toUpperCase();
    if (!trimmed) {
      setError('Please enter a coupon code');
      return;
    }
    setIsLoading(true);
    setError('');

    await new Promise((r) => setTimeout(r, 800));

    const found = validCoupons[trimmed as keyof typeof validCoupons];
    if (found) {
      applyCoupon(found);
      toast.success(`Coupon "${trimmed}" applied!`);
      setCode('');
    } else {
      setError('Invalid or expired coupon code');
      applyCoupon(null);
    }
    setIsLoading(false);
  }, [code, validCoupons, applyCoupon]);

  const handleRemove = useCallback(() => {
    applyCoupon(null);
    toast.info('Coupon removed');
  }, [applyCoupon]);

  return (
    <div className="space-y-2">
      <label className="flex items-center gap-2 text-sm font-medium">
        <Tag className="h-4 w-4 text-muted-foreground" />
        Coupon Code
      </label>
      {coupon ? (
        <motion.div
          initial={{ opacity: 0, y: -5 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2.5 dark:border-emerald-900 dark:bg-emerald-950/50"
        >
          <div className="flex items-center gap-2">
            <Check className="h-4 w-4 text-emerald-500" />
            <span className="text-sm font-medium text-emerald-700 dark:text-emerald-400">
              {coupon.code}
            </span>
            <Badge variant="success" className="text-[10px]">
              {coupon.type === 'percentage'
                ? `${coupon.value}% OFF`
                : `$${coupon.value} OFF`}
            </Badge>
          </div>
          <button
            onClick={handleRemove}
            className="text-muted-foreground transition-colors hover:text-destructive"
            aria-label="Remove coupon"
          >
            <X className="h-4 w-4" />
          </button>
        </motion.div>
      ) : (
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Input
              placeholder="Enter coupon code"
              value={code}
              onChange={(e) => {
                setCode(e.target.value.toUpperCase());
                setError('');
              }}
              onKeyDown={(e) => e.key === 'Enter' && handleApply()}
              className={cn('h-10 pr-8', error && 'border-destructive')}
              disabled={isLoading}
            />
            {code && (
              <button
                onClick={() => {
                  setCode('');
                  setError('');
                }}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
          <Button
            variant="outline"
            onClick={handleApply}
            disabled={!code.trim() || isLoading}
            className="h-10 shrink-0 gap-1.5"
          >
            {isLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Percent className="h-4 w-4" />
            )}
            Apply
          </Button>
        </div>
      )}
      {error && (
        <motion.p
          initial={{ opacity: 0, y: -5 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-1 text-xs text-destructive"
        >
          <AlertCircle className="h-3 w-3" />
          {error}
        </motion.p>
      )}
      {!coupon && (
        <div className="flex flex-wrap gap-1.5">
          {Object.keys(validCoupons).map((key) => (
            <button
              key={key}
              onClick={() => setCode(key)}
              className="rounded-md border bg-muted/50 px-2 py-0.5 text-[11px] text-muted-foreground transition-colors hover:border-primary hover:text-primary"
            >
              {key}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function OrderSummary() {
  const { getSubtotal, getDiscount, getItemCount, coupon } = useCartStore();
  const subtotal = getSubtotal();
  const discount = getDiscount();
  const itemCount = getItemCount();
  const shipping = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : 9.99;
  const tax = (subtotal - discount) * TAX_RATE;
  const total = Math.max(0, subtotal + shipping + tax - discount);

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold">Order Summary</h3>

      <div className="space-y-3 text-sm">
        <div className="flex items-center justify-between">
          <span className="text-muted-foreground">Subtotal ({itemCount} items)</span>
          <span className="font-medium tabular-nums">{formatPrice(subtotal)}</span>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-muted-foreground">Shipping</span>
          <span
            className={cn(
              'font-medium tabular-nums',
              shipping === 0 && 'text-emerald-500'
            )}
          >
            {shipping === 0 ? (
              <span className="flex items-center gap-1">
                <Truck className="h-3.5 w-3.5" />
                Free
              </span>
            ) : (
              formatPrice(shipping)
            )}
          </span>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-muted-foreground">Estimated Tax</span>
          <span className="font-medium tabular-nums">{formatPrice(tax)}</span>
        </div>

        {coupon && discount > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -5 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center justify-between text-emerald-500"
          >
            <span className="flex items-center gap-1">
              <Tag className="h-3.5 w-3.5" />
              Discount ({coupon.code})
            </span>
            <span className="font-medium tabular-nums">
              -{formatPrice(discount)}
            </span>
          </motion.div>
        )}
      </div>

      <Separator />

      <div className="flex items-center justify-between">
        <span className="text-base font-semibold">Total</span>
        <span className="text-xl font-bold tabular-nums text-foreground">
          {formatPrice(total)}
        </span>
      </div>

      <p className="text-xs text-muted-foreground">
        Including {formatPrice(tax)} in taxes
      </p>

      <Button
        size="lg"
        className="w-full gap-2 bg-gradient-to-r from-primary via-purple-500 to-accent text-white shadow-lg shadow-primary/25 transition-all hover:opacity-90 hover:shadow-xl hover:shadow-primary/30"
        asChild
      >
        <Link href="/checkout">
          <ShoppingBag className="h-4 w-4" />
          Proceed to Checkout
          <ArrowRight className="h-4 w-4" />
        </Link>
      </Button>

      <div className="flex flex-wrap items-center justify-center gap-3 text-xs text-muted-foreground">
        <span className="flex items-center gap-1">
          <Shield className="h-3.5 w-3.5" />
          Secure checkout
        </span>
        <span className="flex items-center gap-1">
          <Package className="h-3.5 w-3.5" />
          Free returns
        </span>
        <span className="flex items-center gap-1">
          <CreditCard className="h-3.5 w-3.5" />
          SSL encrypted
        </span>
      </div>

      <div className="flex items-center justify-center gap-3">
        <div className="h-6 w-10 rounded border bg-muted/50" />
        <div className="h-6 w-10 rounded border bg-muted/50" />
        <div className="h-6 w-10 rounded border bg-muted/50" />
        <div className="h-6 w-10 rounded border bg-muted/50" />
      </div>
    </div>
  );
}

function CartItemRow({
  item,
  onRemove,
}: {
  item: ReturnType<typeof useCartStore.getState>['items'][number];
  onRemove: (id: string) => void;
}) {
  const { updateQuantity, saveForLater, moveToCart } = useCartStore();
  const { toggleItem, isInWishlist } = useWishlistStore();
  const [isSaving, setIsSaving] = useState(false);
  const [showConfirmDelete, setShowConfirmDelete] = useState(false);

  const price = item.variant?.price ?? item.product.price;
  const image = item.product.images[0]?.url ?? PRODUCT_PLACEHOLDER_IMAGE;
  const maxQty = 99;

  const handleSaveForLater = useCallback(() => {
    setIsSaving(true);
    setTimeout(() => {
      saveForLater(item.id);
      toast.success(`${item.product.name} saved for later`);
      setIsSaving(false);
    }, 400);
  }, [item.id, item.product.name, saveForLater]);

  const handleMoveToWishlist = useCallback(() => {
    toggleItem(item.product);
    onRemove(item.id);
    toast.success(`${item.product.name} moved to wishlist`);
  }, [item, toggleItem, onRemove]);

  const handleRemove = useCallback(() => {
    onRemove(item.id);
    toast.error(`${item.product.name} removed from cart`);
  }, [item.id, item.product.name, onRemove]);

  const inWishlist = isInWishlist(item.product.id);

  return (
    <motion.div
      layout
      variants={itemVariants}
      initial="hidden"
      animate="visible"
      exit="exit"
      className="group relative"
    >
      <div className="flex gap-4 rounded-xl border bg-card p-4 transition-all hover:shadow-md sm:gap-5 sm:p-5">
        <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-lg bg-muted sm:h-28 sm:w-28">
          <Image
            src={image}
            alt={item.product.name}
            fill
            className="object-cover"
            sizes="112px"
          />
          {item.product.discount && (
            <Badge
              variant="destructive"
              className="absolute left-1.5 top-1.5 text-[10px]"
            >
              -{item.product.discount}%
            </Badge>
          )}
        </div>

        <div className="flex flex-1 flex-col justify-between gap-2 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0 flex-1">
              <Link
                href={`/products/${item.product.slug}`}
                className="text-sm font-semibold leading-tight text-foreground transition-colors hover:text-primary line-clamp-2 sm:text-base"
              >
                {item.product.name}
              </Link>
              {item.variant && (
                <div className="mt-1 flex flex-wrap gap-1.5">
                  {item.variant.color && (
                    <span className="inline-flex items-center gap-1 rounded-md bg-muted px-1.5 py-0.5 text-[11px] text-muted-foreground">
                      <span
                        className="inline-block h-2.5 w-2.5 rounded-full border"
                        style={{ backgroundColor: item.variant.colorHex || '#ccc' }}
                      />
                      {item.variant.color}
                    </span>
                  )}
                  {item.variant.size && (
                    <span className="inline-flex items-center rounded-md bg-muted px-1.5 py-0.5 text-[11px] text-muted-foreground">
                      Size: {item.variant.size}
                    </span>
                  )}
                </div>
              )}
              <p className="mt-1.5 text-sm text-muted-foreground line-through hidden sm:block">
                {formatPrice(price)}
              </p>
            </div>
            <p className="shrink-0 text-base font-bold tabular-nums sm:text-lg">
              {formatPrice(price * item.quantity)}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <div className="inline-flex items-center rounded-lg border bg-background">
                <button
                  onClick={() => updateQuantity(item.id, item.quantity - 1)}
                  disabled={item.quantity <= 1}
                  className="flex h-8 w-8 items-center justify-center text-muted-foreground transition-colors hover:bg-accent hover:text-foreground disabled:opacity-30"
                  aria-label="Decrease quantity"
                >
                  <Minus className="h-3 w-3" />
                </button>
                <input
                  type="number"
                  value={item.quantity}
                  onChange={(e) => {
                    const val = parseInt(e.target.value, 10);
                    if (!isNaN(val)) {
                      updateQuantity(item.id, Math.max(1, Math.min(maxQty, val)));
                    }
                  }}
                  className="flex h-8 w-10 border-x bg-transparent text-center text-sm font-medium tabular-nums [appearance:textfield] focus:outline-none [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                  min={1}
                  max={maxQty}
                  aria-label="Quantity"
                />
                <button
                  onClick={() => updateQuantity(item.id, item.quantity + 1)}
                  disabled={item.quantity >= maxQty}
                  className="flex h-8 w-8 items-center justify-center text-muted-foreground transition-colors hover:bg-accent hover:text-foreground disabled:opacity-30"
                  aria-label="Increase quantity"
                >
                  <Plus className="h-3 w-3" />
                </button>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <motion.button
                whileTap={{ scale: 0.9 }}
                onClick={handleSaveForLater}
                disabled={isSaving}
                className="flex h-8 items-center gap-1 rounded-lg px-2.5 text-xs text-muted-foreground transition-colors hover:bg-accent hover:text-foreground disabled:opacity-50"
                aria-label="Save for later"
              >
                {isSaving ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Bookmark className="h-3.5 w-3.5" />
                )}
                <span className="hidden sm:inline">Save</span>
              </motion.button>

              <motion.button
                whileTap={{ scale: 0.9 }}
                onClick={handleMoveToWishlist}
                className={cn(
                  'flex h-8 items-center gap-1 rounded-lg px-2.5 text-xs transition-colors',
                  inWishlist
                    ? 'text-destructive hover:bg-destructive/10'
                    : 'text-muted-foreground hover:bg-accent hover:text-foreground'
                )}
                aria-label={inWishlist ? 'Remove from wishlist' : 'Move to wishlist'}
              >
                <Heart
                  className="h-3.5 w-3.5"
                  fill={inWishlist ? 'currentColor' : 'none'}
                />
                <span className="hidden sm:inline">
                  {inWishlist ? 'Saved' : 'Wishlist'}
                </span>
              </motion.button>

              <AlertDialog
                open={showConfirmDelete}
                onOpenChange={setShowConfirmDelete}
              >
                <AlertDialogTrigger asChild>
                  <motion.button
                    whileTap={{ scale: 0.9 }}
                    className="flex h-8 items-center gap-1 rounded-lg px-2.5 text-xs text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
                    aria-label="Remove item"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">Remove</span>
                  </motion.button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Remove item?</AlertDialogTitle>
                    <AlertDialogDescription>
                      Are you sure you want to remove{' '}
                      <span className="font-medium text-foreground">
                        {item.product.name}
                      </span>{' '}
                      from your cart? This action cannot be undone.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={handleRemove} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                      Remove
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function SavedItemRow({
  item,
}: {
  item: ReturnType<typeof useCartStore.getState>['items'][number];
}) {
  const { moveToCart, removeSaved } = useCartStore();
  const price = item.variant?.price ?? item.product.price;
  const image = item.product.images[0]?.url ?? PRODUCT_PLACEHOLDER_IMAGE;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="flex items-center gap-3 rounded-lg border bg-card/50 p-3 transition-all hover:bg-card hover:shadow-sm"
    >
      <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-muted">
        <Image
          src={image}
          alt={item.product.name}
          fill
          className="object-cover"
          sizes="64px"
        />
      </div>
      <div className="min-w-0 flex-1">
        <Link
          href={`/products/${item.product.slug}`}
          className="text-sm font-medium transition-colors hover:text-primary line-clamp-1"
        >
          {item.product.name}
        </Link>
        <p className="mt-0.5 text-sm font-semibold tabular-nums text-muted-foreground">
          {formatPrice(price)}
        </p>
      </div>
      <div className="flex shrink-0 items-center gap-1">
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            moveToCart(item.id);
            toast.success(`${item.product.name} moved to cart`);
          }}
          className="h-8 gap-1 text-xs"
        >
          <ShoppingCart className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Move to Cart</span>
        </Button>
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={() => {
            removeSaved(item.id);
            toast.info(`${item.product.name} removed`);
          }}
          className="h-8 w-8 text-muted-foreground hover:text-destructive"
          aria-label={`Remove ${item.product.name}`}
        >
          <X className="h-3.5 w-3.5" />
        </Button>
      </div>
    </motion.div>
  );
}

function Recommendations() {
  const addItem = useCartStore((state) => state.addItem);
  const scrollRef = useRef<HTMLDivElement>(null);
  const isMobile = useMediaQuery('(max-width: 640px)');

  const scroll = (direction: 'left' | 'right') => {
    if (!scrollRef.current) return;
    const amount = isMobile ? 200 : 300;
    scrollRef.current.scrollBy({
      left: direction === 'left' ? -amount : amount,
      behavior: 'smooth',
    });
  };

  return (
    <section>
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-primary" />
          <h2 className="text-lg font-semibold">You Might Also Like</h2>
        </div>
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={() => scroll('left')}
            className="h-8 w-8"
            aria-label="Scroll left"
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={() => scroll('right')}
            className="h-8 w-8"
            aria-label="Scroll right"
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div
        ref={scrollRef}
        className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide snap-x snap-mandatory"
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
      >
        {[...recommendedProducts, ...recommendedProducts].map((product, i) => (
          <motion.div
            key={`${product.id}-${i}`}
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="w-44 shrink-0 snap-start sm:w-52"
          >
            <div className="group relative overflow-hidden rounded-xl border bg-card transition-shadow hover:shadow-md">
              <div className="aspect-square overflow-hidden bg-gradient-to-br from-primary/10 via-purple-500/10 to-accent/10">
                <div className="flex h-full items-center justify-center text-muted-foreground/30">
                  <Package className="h-10 w-10" />
                </div>
                <div className="absolute inset-x-0 bottom-0 translate-y-full p-2 transition-transform duration-300 group-hover:translate-y-0">
                  <Button
                    size="sm"
                    className="w-full gap-1.5 shadow-lg text-xs"
                    onClick={() => {
                      addItem({
                        id: product.id,
                        name: product.name,
                        slug: product.name.toLowerCase().replace(/\s+/g, '-'),
                        price: product.price,
                        compareAtPrice: product.compareAtPrice ?? undefined,
                        currency: 'USD',
                        images: [],
                        variants: [],
                        rating: product.rating,
                        reviewCount: product.reviewCount,
                        stock: 10,
                        sku: '',
                        tags: [],
                        features: [],
                        specifications: [],
                        description: '',
                        shortDescription: '',
                        category: { id: '', name: '', slug: '' },
                        brand: { id: '', name: '', slug: '', logo: '' },
                        isNew: false,
                        isFeatured: false,
                        isTrending: false,
                        isBestSeller: false,
                        seo: { title: '', description: '', keywords: [] },
                        createdAt: new Date().toISOString(),
                      } as any);
                      toast.success(`${product.name} added to cart`);
                    }}
                  >
                    <ShoppingBag className="h-3.5 w-3.5" />
                    Quick Add
                  </Button>
                </div>
              </div>
              <div className="p-3">
                <p className="text-xs text-muted-foreground">Premium</p>
                <h3 className="mt-0.5 text-sm font-medium line-clamp-2">
                  {product.name}
                </h3>
                <div className="mt-1.5 flex items-baseline gap-1.5">
                  <span className="text-sm font-bold">
                    {formatPrice(product.price)}
                  </span>
                  {product.compareAtPrice && (
                    <span className="text-[11px] text-muted-foreground line-through">
                      {formatPrice(product.compareAtPrice)}
                    </span>
                  )}
                </div>
                <div className="mt-0.5 flex items-center gap-1">
                  <div className="flex">
                    {Array.from({ length: 5 }).map((_, j) => (
                      <svg
                        key={j}
                        className={cn(
                          'h-2.5 w-2.5',
                          j < Math.floor(product.rating)
                            ? 'fill-amber-400 text-amber-400'
                            : 'fill-muted text-muted'
                        )}
                        viewBox="0 0 20 20"
                      >
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                      </svg>
                    ))}
                  </div>
                  <span className="text-[10px] text-muted-foreground">
                    ({product.reviewCount})
                  </span>
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}

export default function CartPage() {
  const { items, removeItem, getSubtotal, getItemCount } = useCartStore();
  const isMobile = useMediaQuery('(max-width: 1023px)');

  const cartItems = useMemo(() => items.filter((i) => !i.isSaved), [items]);
  const savedItems = useMemo(() => items.filter((i) => i.isSaved), [items]);
  const subtotal = getSubtotal();
  const itemCount = getItemCount();
  const isEmpty = cartItems.length === 0;

  const handleRemove = useCallback(
    (id: string) => {
      removeItem(id);
    },
    [removeItem]
  );

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold sm:text-3xl">Shopping Cart</h1>
              {!isEmpty && (
                <Badge variant="secondary" className="text-sm font-normal">
                  {itemCount} {itemCount === 1 ? 'item' : 'items'}
                </Badge>
              )}
            </div>
            <div className="mt-1 flex items-center gap-2 text-sm text-muted-foreground">
              <Link
                href="/products"
                className="flex items-center gap-1 text-primary transition-colors hover:text-primary/80"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Continue Shopping
              </Link>
            </div>
          </div>
        </div>

        {isEmpty ? (
          <EmptyCart />
        ) : (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <div className="space-y-4">
                <FreeShippingBar subtotal={subtotal} />

                <AnimatePresence mode="popLayout">
                  <motion.div
                    key="cart-items"
                    variants={containerVariants}
                    initial="hidden"
                    animate="visible"
                    className="space-y-3"
                  >
                    {cartItems.map((item) => (
                      <CartItemRow
                        key={item.id}
                        item={item}
                        onRemove={handleRemove}
                      />
                    ))}
                  </motion.div>
                </AnimatePresence>

                {savedItems.length > 0 && (
                  <motion.section
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mt-8"
                  >
                    <div className="mb-4 flex items-center gap-2">
                      <BookmarkCheck className="h-5 w-5 text-muted-foreground" />
                      <h2 className="text-lg font-semibold">
                        Saved for Later ({savedItems.length})
                      </h2>
                    </div>
                    <AnimatePresence mode="popLayout">
                      <div className="space-y-2">
                        {savedItems.map((item) => (
                          <SavedItemRow key={item.id} item={item} />
                        ))}
                      </div>
                    </AnimatePresence>
                  </motion.section>
                )}

                <div className="mt-8">
                  <Recommendations />
                </div>

                <div className="flex items-center justify-center gap-4 rounded-xl border bg-card/50 p-4 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1.5">
                    <Shield className="h-4 w-4" />
                    Secure Shopping
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Repeat className="h-4 w-4" />
                    Free 30-Day Returns
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Truck className="h-4 w-4" />
                    Free Shipping over {formatPrice(FREE_SHIPPING_THRESHOLD)}
                  </span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-1">
              <div className="sticky top-24 rounded-xl border bg-card p-6 shadow-sm">
                <CouponInput />
                <Separator className="my-4" />
                <OrderSummary />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function Clock(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
  );
}
