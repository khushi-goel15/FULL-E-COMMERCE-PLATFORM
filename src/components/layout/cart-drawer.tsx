'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ShoppingBag,
  X,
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
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { useCartStore } from '@/store/cart-store';
import { cn, formatPrice } from '@/utils';
import { FREE_SHIPPING_THRESHOLD, PRODUCT_PLACEHOLDER_IMAGE } from '@/constants';

const recommendedProducts = [
  { name: 'Cashmere Scarf', price: 89.00, image: null },
  { name: 'Leather Gloves', price: 129.00, image: null },
  { name: 'Wool Beanie', price: 45.00, image: null },
];

const overlayVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.2 } },
  exit: { opacity: 0, transition: { duration: 0.15 } },
};

const drawerVariants = {
  hidden: { x: '100%' },
  visible: {
    x: 0,
    transition: { type: 'spring' as const, stiffness: 300, damping: 30 },
  },
  exit: {
    x: '100%',
    transition: { type: 'spring' as const, stiffness: 300, damping: 30 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, x: 20 },
  visible: { opacity: 1, x: 0 },
  exit: { opacity: 0, x: -20 },
};

function EmptyCart() {
  return (
    <div className="flex flex-col items-center justify-center py-16">
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: 'spring' as const, stiffness: 200, damping: 15 }}
        className="mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-muted"
      >
        <ShoppingBag className="h-10 w-10 text-muted-foreground/50" />
      </motion.div>
      <h3 className="mb-1 text-lg font-semibold">Your cart is empty</h3>
      <p className="mb-6 text-sm text-muted-foreground">
        Looks like you haven&apos;t added anything yet.
      </p>
      <Button asChild>
        <Link href="/products">
          Browse Products
          <ArrowRight className="ml-2 h-4 w-4" />
        </Link>
      </Button>
    </div>
  );
}

function CartItem({
  item,
}: {
  item: ReturnType<typeof useCartStore.getState>['items'][number];
}) {
  const { updateQuantity, removeItem, saveForLater } = useCartStore();
  const price = item.variant?.price ?? item.product.price;
  const image = item.product.images[0]?.url ?? PRODUCT_PLACEHOLDER_IMAGE;

  return (
    <motion.div
      layout
      variants={itemVariants}
      initial="hidden"
      animate="visible"
      exit="exit"
      className="group flex gap-4 rounded-xl p-3 transition-colors hover:bg-muted/50"
    >
      <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-muted">
        <Image
          src={image}
          alt={item.product.name}
          fill
          className="object-cover"
          sizes="80px"
        />
      </div>
      <div className="flex flex-1 flex-col justify-between gap-1">
        <div className="flex items-start justify-between gap-2">
          <div>
            <Link
              href={`/products/${item.product.slug}`}
              className="text-sm font-medium leading-tight transition-colors hover:text-primary"
            >
              {item.product.name}
            </Link>
            {item.variant && (
              <p className="mt-0.5 text-xs text-muted-foreground">
                {item.variant.color && `${item.variant.color}`}
                {item.variant.color && item.variant.size && ' / '}
                {item.variant.size && `Size ${item.variant.size}`}
              </p>
            )}
          </div>
          <button
            onClick={() => removeItem(item.id)}
            className="shrink-0 opacity-0 transition-all hover:text-destructive group-hover:opacity-100"
            aria-label={`Remove ${item.product.name} from cart`}
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex items-center rounded-lg border">
              <button
                onClick={() => updateQuantity(item.id, item.quantity - 1)}
                className="flex h-7 w-7 items-center justify-center text-muted-foreground transition-colors hover:text-foreground"
                aria-label="Decrease quantity"
              >
                <Minus className="h-3 w-3" />
              </button>
              <span className="flex h-7 w-8 items-center justify-center text-xs font-medium tabular-nums">
                {item.quantity}
              </span>
              <button
                onClick={() => updateQuantity(item.id, item.quantity + 1)}
                className="flex h-7 w-7 items-center justify-center text-muted-foreground transition-colors hover:text-foreground"
                aria-label="Increase quantity"
                disabled={item.quantity >= 99}
              >
                <Plus className="h-3 w-3" />
              </button>
            </div>
            <button
              onClick={() => saveForLater(item.id)}
              className="flex h-7 w-7 items-center justify-center text-muted-foreground transition-colors hover:text-foreground"
              aria-label={`Save ${item.product.name} for later`}
            >
              <Heart className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={() => removeItem(item.id)}
              className="flex h-7 w-7 items-center justify-center text-muted-foreground transition-colors hover:text-destructive"
              aria-label={`Remove ${item.product.name}`}
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
          <p className="text-sm font-semibold tabular-nums">
            {formatPrice(price * item.quantity)}
          </p>
        </div>
      </div>
    </motion.div>
  );
}

export function CartDrawer() {
  const { items, isOpen, setIsOpen, getSubtotal, getItemCount, coupon, applyCoupon } = useCartStore();
  const [couponCode, setCouponCode] = useState('');
  const [couponApplied, setCouponApplied] = useState(false);

  const subtotal = getSubtotal();
  const itemCount = getItemCount();
  const shipping = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : 9.99;
  const progress = Math.min((subtotal / FREE_SHIPPING_THRESHOLD) * 100, 100);
  const remainingForFree = FREE_SHIPPING_THRESHOLD - subtotal;

  const handleApplyCoupon = () => {
    if (couponCode.trim()) {
      setCouponApplied(true);
      setTimeout(() => setCouponApplied(false), 3000);
    }
  };

  const handleRemoveCoupon = () => {
    applyCoupon(null);
    setCouponApplied(false);
    setCouponCode('');
  };

  const cartItems = items.filter((item) => !item.isSaved);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            variants={overlayVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm"
            onClick={() => setIsOpen(false)}
          />
          <motion.div
            variants={drawerVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col border-l bg-background shadow-2xl"
          >
            <div className="flex h-16 items-center justify-between border-b px-6">
              <div className="flex items-center gap-2">
                <ShoppingBag className="h-5 w-5" />
                <h2 className="text-lg font-semibold">Cart</h2>
                <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">
                  {itemCount}
                </span>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsOpen(false)}
                aria-label="Close cart"
              >
                <X className="h-5 w-5" />
              </Button>
            </div>

            {subtotal > 0 && subtotal < FREE_SHIPPING_THRESHOLD && (
              <div className="border-b bg-gradient-to-r from-primary/5 to-purple-500/5 px-6 py-3">
                <div className="flex items-center gap-2 text-sm">
                  <Truck className="h-4 w-4 text-primary" />
                  <span className="text-muted-foreground">
                    Add <span className="font-semibold text-foreground">{formatPrice(remainingForFree)}</span> for free shipping
                  </span>
                </div>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-muted">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${progress}%` }}
                    transition={{ duration: 0.5, ease: 'easeOut' }}
                    className="h-full rounded-full bg-gradient-to-r from-primary to-purple-500"
                  />
                </div>
              </div>
            )}

            <ScrollArea className="flex-1 px-6 py-4">
              <AnimatePresence mode="popLayout">
                {cartItems.length === 0 ? (
                  <EmptyCart />
                ) : (
                  <motion.div layout className="space-y-1">
                    {cartItems.map((item) => (
                      <CartItem key={item.id} item={item} />
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </ScrollArea>

            {cartItems.length > 0 && (
              <div className="border-t px-6 py-4">
                <div className="mb-4 flex items-center gap-2">
                  <Tag className="h-4 w-4 text-muted-foreground" />
                  <div className="flex flex-1 items-center gap-2">
                    <Input
                      placeholder="Enter coupon code"
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value)}
                      className="h-9 text-sm"
                      disabled={couponApplied}
                    />
                    {couponApplied ? (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={handleRemoveCoupon}
                        className="h-9 shrink-0 text-destructive"
                      >
                        <X className="mr-1 h-3.5 w-3.5" />
                        Remove
                      </Button>
                    ) : (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={handleApplyCoupon}
                        className="h-9 shrink-0"
                        disabled={!couponCode.trim()}
                      >
                        Apply
                      </Button>
                    )}
                  </div>
                </div>

                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Subtotal</span>
                    <span className="font-medium tabular-nums">{formatPrice(subtotal)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Shipping</span>
                    <span className={cn('font-medium tabular-nums', shipping === 0 && 'text-emerald-500')}>
                      {shipping === 0 ? 'Free' : formatPrice(shipping)}
                    </span>
                  </div>
                  {coupon && (
                    <div className="flex justify-between text-emerald-500">
                      <span>Discount</span>
                      <span className="tabular-nums">-{formatPrice(useCartStore.getState().getDiscount())}</span>
                    </div>
                  )}
                  <Separator />
                  <div className="flex justify-between text-base">
                    <span className="font-semibold">Total</span>
                    <span className="font-bold tabular-nums">
                      {formatPrice(subtotal + shipping - (coupon ? useCartStore.getState().getDiscount() : 0))}
                    </span>
                  </div>
                </div>

                <div className="mt-4 flex flex-col gap-2">
                  <Button size="lg" className="w-full gap-2">
                    <ShoppingBag className="h-4 w-4" />
                    Checkout
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                  <div className="flex items-center justify-center gap-4 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Shield className="h-3.5 w-3.5" />
                      Secure checkout
                    </span>
                    <span className="flex items-center gap-1">
                      <Package className="h-3.5 w-3.5" />
                      Free returns
                    </span>
                  </div>
                </div>
              </div>
            )}

            {cartItems.length === 0 && (
              <div className="border-t px-6 py-4">
                <div className="space-y-3">
                  <h4 className="text-sm font-semibold">Recommended for You</h4>
                  <div className="space-y-2">
                    {recommendedProducts.map((product) => (
                      <div
                        key={product.name}
                        className="flex cursor-pointer items-center gap-3 rounded-lg p-2 transition-colors hover:bg-muted/50"
                      >
                        <div className="h-14 w-14 shrink-0 rounded-lg bg-gradient-to-br from-primary/10 to-purple-500/10" />
                        <div className="flex-1">
                          <p className="text-sm font-medium">{product.name}</p>
                          <p className="text-xs text-muted-foreground">{formatPrice(product.price)}</p>
                        </div>
                        <Button variant="ghost" size="icon-sm" className="shrink-0">
                          <Plus className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
