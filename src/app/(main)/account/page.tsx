'use client';

import { useMemo } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import {
  ShoppingBag, Heart, Star, CreditCard, Package,
  ArrowRight, Clock, Eye, ChevronRight, MapPin, Settings
} from 'lucide-react';
import { api } from '@/services/api';
import { useWishlistStore } from '@/store/wishlist-store';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { ProductCard } from '@/components/shared/ProductCard';
import { cn, formatPrice, formatRelativeDate } from '@/utils';

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.08 },
  },
};

const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 },
};

const user = {
  firstName: 'John',
  lastName: 'Doe',
  email: 'john@example.com',
};

const statsCards = [
  {
    label: 'Total Orders',
    value: 12,
    icon: ShoppingBag,
    color: 'text-blue-600 bg-blue-100 dark:text-blue-400 dark:bg-blue-950',
    href: '/account/orders',
  },
  {
    label: 'Wishlist Items',
    value: 8,
    icon: Heart,
    color: 'text-rose-600 bg-rose-100 dark:text-rose-400 dark:bg-rose-950',
    href: '/account/wishlist',
  },
  {
    label: 'Reviews Written',
    value: 5,
    icon: Star,
    color: 'text-amber-600 bg-amber-100 dark:text-amber-400 dark:bg-amber-950',
    href: '/account/reviews',
  },
  {
    label: 'Saved Cards',
    value: 2,
    icon: CreditCard,
    color: 'text-emerald-600 bg-emerald-100 dark:text-emerald-400 dark:bg-emerald-950',
    href: '/account/payments',
  },
];

const mockRecentOrders = [
  {
    id: 'order-1',
    orderNumber: 'NC-2024-7842',
    status: 'delivered' as const,
    total: 2499.99,
    itemsCount: 1,
    createdAt: new Date(Date.now() - 3 * 86400000).toISOString(),
  },
  {
    id: 'order-2',
    orderNumber: 'NC-2024-7841',
    status: 'shipped' as const,
    total: 439.98,
    itemsCount: 2,
    createdAt: new Date(Date.now() - 7 * 86400000).toISOString(),
  },
  {
    id: 'order-3',
    orderNumber: 'NC-2024-7840',
    status: 'processing' as const,
    total: 89.99,
    itemsCount: 1,
    createdAt: new Date(Date.now() - 14 * 86400000).toISOString(),
  },
];

const statusColors: Record<string, string> = {
  delivered: 'text-emerald-600 bg-emerald-50 border-emerald-200 dark:text-emerald-400 dark:bg-emerald-950 dark:border-emerald-900',
  shipped: 'text-purple-600 bg-purple-50 border-purple-200 dark:text-purple-400 dark:bg-purple-950 dark:border-purple-900',
  processing: 'text-indigo-600 bg-indigo-50 border-indigo-200 dark:text-indigo-400 dark:bg-indigo-950 dark:border-indigo-900',
  pending: 'text-yellow-600 bg-yellow-50 border-yellow-200 dark:text-yellow-400 dark:bg-yellow-950 dark:border-yellow-900',
  cancelled: 'text-red-600 bg-red-50 border-red-200 dark:text-red-400 dark:bg-red-950 dark:border-red-900',
};

export default function AccountOverviewPage() {
  const wishlistItems = useWishlistStore((s) => s.items);

  const { data: products } = useQuery({
    queryKey: ['featured-products'],
    queryFn: () => api.getFeaturedProducts(),
  });

  const recentlyViewed = useMemo(() => (products ?? []).slice(0, 4), [products]);

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-8">
      <motion.div variants={item}>
        <h2 className="text-xl font-semibold text-foreground">
          Welcome back, {user.firstName}! 👋
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Here&apos;s what&apos;s happening with your account today.
        </p>
      </motion.div>

      <motion.div variants={item} className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {statsCards.map((stat) => {
          const StatIcon = stat.icon;
          const dynamicValue = stat.label === 'Wishlist Items' ? wishlistItems.length : stat.value;
          return (
            <Link key={stat.label} href={stat.href}>
              <Card className="transition-all hover:shadow-md hover:-translate-y-0.5">
                <CardContent className="p-4 sm:p-5">
                  <div className="flex items-center justify-between">
                    <div className={cn('rounded-lg p-2', stat.color)}>
                      <StatIcon className="h-4 w-4" />
                    </div>
                    <ChevronRight className="h-4 w-4 text-muted-foreground/40" />
                  </div>
                  <p className="mt-3 text-2xl font-bold text-foreground">{dynamicValue}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">{stat.label}</p>
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </motion.div>

      <div className="grid gap-8 lg:grid-cols-3">
        <motion.div variants={item} className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-foreground">Recent Orders</h3>
            <Link
              href="/account/orders"
              className="flex items-center gap-1 text-sm font-medium text-primary hover:underline"
            >
              View All
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {mockRecentOrders.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center py-10 text-center">
                <Package className="h-10 w-10 text-muted-foreground/60 mb-3" />
                <p className="font-medium text-foreground">No orders yet</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Start shopping to see your orders here.
                </p>
                <Button asChild className="mt-4" size="sm">
                  <Link href="/products">Browse Products</Link>
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3">
              {mockRecentOrders.slice(0, 3).map((order) => (
                <Link key={order.id} href={`/account/orders`}>
                  <Card className="transition-all hover:shadow-md">
                    <CardContent className="flex items-center justify-between p-4">
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-semibold text-foreground">{order.orderNumber}</span>
                          <Badge
                            variant="outline"
                            className={cn('text-[10px] px-1.5 py-0', statusColors[order.status])}
                          >
                            {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                          </Badge>
                        </div>
                        <div className="mt-1 flex items-center gap-3 text-xs text-muted-foreground">
                          <span>{formatRelativeDate(order.createdAt)}</span>
                          <span>{order.itemsCount} item{order.itemsCount !== 1 ? 's' : ''}</span>
                        </div>
                      </div>
                      <div className="ml-4 text-right">
                        <p className="text-sm font-bold text-foreground">{formatPrice(order.total)}</p>
                        <ChevronRight className="ml-auto mt-1 h-4 w-4 text-muted-foreground/40" />
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          )}
        </motion.div>

        <motion.div variants={item} className="space-y-4">
          <h3 className="text-base font-semibold text-foreground">Quick Actions</h3>
          <div className="space-y-2">
            <Link
              href="/account/orders"
              className="flex items-center gap-3 rounded-lg border bg-card px-4 py-3 text-sm font-medium text-foreground transition-all hover:shadow-md hover:-translate-y-0.5"
            >
              <ShoppingBag className="h-4 w-4 text-primary" />
              <span>View Orders</span>
              <ChevronRight className="ml-auto h-4 w-4 text-muted-foreground/40" />
            </Link>
            <Link
              href="/account/settings"
              className="flex items-center gap-3 rounded-lg border bg-card px-4 py-3 text-sm font-medium text-foreground transition-all hover:shadow-md hover:-translate-y-0.5"
            >
              <Settings className="h-4 w-4 text-primary" />
              <span>Edit Profile</span>
              <ChevronRight className="ml-auto h-4 w-4 text-muted-foreground/40" />
            </Link>
            <Link
              href="/account/addresses"
              className="flex items-center gap-3 rounded-lg border bg-card px-4 py-3 text-sm font-medium text-foreground transition-all hover:shadow-md hover:-translate-y-0.5"
            >
              <MapPin className="h-4 w-4 text-primary" />
              <span>Manage Addresses</span>
              <ChevronRight className="ml-auto h-4 w-4 text-muted-foreground/40" />
            </Link>
            <Link
              href="/account/wishlist"
              className="flex items-center gap-3 rounded-lg border bg-card px-4 py-3 text-sm font-medium text-foreground transition-all hover:shadow-md hover:-translate-y-0.5"
            >
              <Heart className="h-4 w-4 text-primary" />
              <span>View Wishlist</span>
              <ChevronRight className="ml-auto h-4 w-4 text-muted-foreground/40" />
            </Link>
          </div>

          <Separator />

          <h3 className="text-base font-semibold text-foreground">Recently Viewed</h3>
          {recentlyViewed.length === 0 ? (
            <p className="text-sm text-muted-foreground">No recently viewed products.</p>
          ) : (
            <div className="space-y-2">
              {recentlyViewed.map((product) => (
                <Link
                  key={product.id}
                  href={`/products/${product.slug}`}
                  className="flex items-center gap-3 rounded-lg border bg-card p-2.5 transition-all hover:shadow-md"
                >
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground/40">
                    <Package className="h-5 w-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-foreground">{product.name}</p>
                    <p className="text-xs text-muted-foreground">{formatPrice(product.price)}</p>
                  </div>
                  <Eye className="h-4 w-4 shrink-0 text-muted-foreground/40" />
                </Link>
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </motion.div>
  );
}
