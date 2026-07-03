'use client';

import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search, Package, ChevronDown, ChevronRight,
  Eye, Truck, XCircle, RotateCcw, Repeat,
  Download, FileText, MapPin, CreditCard, Clock
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { EmptyState } from '@/components/shared/EmptyState';
import { useDebounce } from '@/hooks';
import { cn, formatPrice, formatDate, formatRelativeDate, getInitials } from '@/utils';
import type { OrderStatus, Order, OrderItem, OrderTimeline } from '@/types';

const STATUS_TABS: { label: string; value: OrderStatus | 'all' }[] = [
  { label: 'All', value: 'all' },
  { label: 'Pending', value: 'pending' },
  { label: 'Processing', value: 'processing' },
  { label: 'Shipped', value: 'shipped' },
  { label: 'Delivered', value: 'delivered' },
  { label: 'Cancelled', value: 'cancelled' },
];

const ORDER_STATUS_COLORS: Record<OrderStatus, string> = {
  pending: 'text-yellow-600 bg-yellow-50 border-yellow-200 dark:text-yellow-400 dark:bg-yellow-950 dark:border-yellow-900',
  confirmed: 'text-blue-600 bg-blue-50 border-blue-200 dark:text-blue-400 dark:bg-blue-950 dark:border-blue-900',
  processing: 'text-indigo-600 bg-indigo-50 border-indigo-200 dark:text-indigo-400 dark:bg-indigo-950 dark:border-indigo-900',
  shipped: 'text-purple-600 bg-purple-50 border-purple-200 dark:text-purple-400 dark:bg-purple-950 dark:border-purple-900',
  delivered: 'text-emerald-600 bg-emerald-50 border-emerald-200 dark:text-emerald-400 dark:bg-emerald-950 dark:border-emerald-900',
  cancelled: 'text-red-600 bg-red-50 border-red-200 dark:text-red-400 dark:bg-red-950 dark:border-red-900',
  returned: 'text-orange-600 bg-orange-50 border-orange-200 dark:text-orange-400 dark:bg-orange-950 dark:border-orange-900',
};

const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  pending: 'Pending',
  confirmed: 'Confirmed',
  processing: 'Processing',
  shipped: 'Shipped',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
  returned: 'Returned',
};

const TIMELINE_STEPS: OrderTimeline[] = [
  { status: 'pending', label: 'Order Placed', date: new Date(Date.now() - 86400000 * 7).toISOString(), description: 'Your order has been placed successfully' },
  { status: 'confirmed', label: 'Order Confirmed', date: new Date(Date.now() - 86400000 * 6).toISOString(), description: 'Payment has been verified' },
  { status: 'processing', label: 'Processing', date: new Date(Date.now() - 86400000 * 5).toISOString(), description: 'Your items are being prepared' },
  { status: 'shipped', label: 'Shipped', date: new Date(Date.now() - 86400000 * 2).toISOString(), description: 'Your package is on its way' },
  { status: 'delivered', label: 'Delivered', date: new Date(Date.now() - 86400000 * 0).toISOString(), description: 'Package has been delivered' },
];

function generateMockOrders(): Order[] {
  return [
    {
      id: 'order-1', orderNumber: 'NC-2024-7842',
      items: [
        { id: 'oi-1', product: { id: 'p1', name: 'UltraSlim Laptop Pro 15', slug: 'ultraslim-laptop-pro-15', price: 2499.99, images: [], rating: 0, reviewCount: 0, description: '', shortDescription: '', currency: 'USD', category: { id: 'c1', name: 'Electronics', slug: 'electronics' }, brand: { id: 'b1', name: 'NovaTech', slug: 'novatech', logo: '' }, variants: [], tags: [], features: [], specifications: [], isNew: false, isFeatured: false, isTrending: false, isBestSeller: false, stock: 0, sku: '', seo: { title: '', description: '', keywords: [] }, createdAt: '' }, quantity: 1, price: 2499.99,
        },
      ],
      status: 'delivered', paymentStatus: 'paid', paymentMethod: 'credit_card',
      subtotal: 2499.99, shippingCost: 0, tax: 200, discount: 0, total: 2699.99,
      shippingAddress: { id: 'a1', label: 'Home', firstName: 'John', lastName: 'Doe', street: '123 Main St', city: 'San Francisco', state: 'CA', zipCode: '94105', country: 'US', phone: '+15551234567', isDefault: true },
      billingAddress: { id: 'a1', label: 'Home', firstName: 'John', lastName: 'Doe', street: '123 Main St', city: 'San Francisco', state: 'CA', zipCode: '94105', country: 'US', phone: '+15551234567', isDefault: true },
      deliveryOption: { id: 'std', name: 'Standard', description: '5-7 days', price: 0, estimatedDays: '5-7' },
      trackingNumber: '1Z999AA10123456784',
      timeline: TIMELINE_STEPS,
      createdAt: new Date(Date.now() - 86400000 * 7).toISOString(),
    },
    {
      id: 'order-2', orderNumber: 'NC-2024-7841',
      items: [
        { id: 'oi-2', product: { id: 'p2', name: 'Organic Cotton Hoodie', slug: 'organic-cotton-hoodie', price: 89.99, images: [], rating: 0, reviewCount: 0, description: '', shortDescription: '', currency: 'USD', category: { id: 'c2', name: 'Clothing', slug: 'clothing' }, brand: { id: 'b2', name: 'Apex Apparel', slug: 'apex-apparel', logo: '' }, variants: [], tags: [], features: [], specifications: [], isNew: false, isFeatured: false, isTrending: false, isBestSeller: false, stock: 0, sku: '', seo: { title: '', description: '', keywords: [] }, createdAt: '' }, quantity: 2, price: 89.99 },
        { id: 'oi-3', product: { id: 'p3', name: 'Merino Wool Turtleneck', slug: 'merino-wool-turtleneck', price: 149.99, images: [], rating: 0, reviewCount: 0, description: '', shortDescription: '', currency: 'USD', category: { id: 'c2', name: 'Clothing', slug: 'clothing' }, brand: { id: 'b2', name: 'Apex Apparel', slug: 'apex-apparel', logo: '' }, variants: [], tags: [], features: [], specifications: [], isNew: false, isFeatured: false, isTrending: false, isBestSeller: false, stock: 0, sku: '', seo: { title: '', description: '', keywords: [] }, createdAt: '' }, quantity: 1, price: 149.99 },
      ],
      status: 'shipped', paymentStatus: 'paid', paymentMethod: 'paypal',
      subtotal: 329.97, shippingCost: 9.99, tax: 27.20, discount: 0, total: 367.16,
      shippingAddress: { id: 'a2', label: 'Office', firstName: 'John', lastName: 'Doe', street: '456 Market St', city: 'San Francisco', state: 'CA', zipCode: '94107', country: 'US', phone: '+15559876543', isDefault: false },
      billingAddress: { id: 'a1', label: 'Home', firstName: 'John', lastName: 'Doe', street: '123 Main St', city: 'San Francisco', state: 'CA', zipCode: '94105', country: 'US', phone: '+15551234567', isDefault: true },
      deliveryOption: { id: 'exp', name: 'Express', description: '2-3 days', price: 9.99, estimatedDays: '2-3' },
      trackingNumber: '1Z999AA10123456785',
      timeline: TIMELINE_STEPS.slice(0, 4),
      createdAt: new Date(Date.now() - 86400000 * 14).toISOString(),
    },
    {
      id: 'order-3', orderNumber: 'NC-2024-7840',
      items: [
        { id: 'oi-4', product: { id: 'p4', name: 'AirPulse Pro Wireless Earbuds', slug: 'airpulse-pro-wireless-earbuds', price: 249.99, images: [], rating: 0, reviewCount: 0, description: '', shortDescription: '', currency: 'USD', category: { id: 'c1', name: 'Electronics', slug: 'electronics' }, brand: { id: 'b1', name: 'NovaTech', slug: 'novatech', logo: '' }, variants: [], tags: [], features: [], specifications: [], isNew: false, isFeatured: false, isTrending: false, isBestSeller: false, stock: 0, sku: '', seo: { title: '', description: '', keywords: [] }, createdAt: '' }, quantity: 1, price: 249.99 },
      ],
      status: 'processing', paymentStatus: 'paid', paymentMethod: 'credit_card',
      subtotal: 249.99, shippingCost: 0, tax: 20, discount: 0, total: 269.99,
      shippingAddress: { id: 'a1', label: 'Home', firstName: 'John', lastName: 'Doe', street: '123 Main St', city: 'San Francisco', state: 'CA', zipCode: '94105', country: 'US', phone: '+15551234567', isDefault: true },
      billingAddress: { id: 'a1', label: 'Home', firstName: 'John', lastName: 'Doe', street: '123 Main St', city: 'San Francisco', state: 'CA', zipCode: '94105', country: 'US', phone: '+15551234567', isDefault: true },
      deliveryOption: { id: 'std', name: 'Standard', description: '5-7 days', price: 0, estimatedDays: '5-7' },
      timeline: TIMELINE_STEPS.slice(0, 3),
      createdAt: new Date(Date.now() - 86400000 * 21).toISOString(),
    },
  ];
}

function OrderTimelineView({ timeline, status }: { timeline: OrderTimeline[]; status: OrderStatus }) {
  const currentIndex = timeline.findIndex((t) => t.status === status);
  const activeIndex = currentIndex >= 0 ? currentIndex : timeline.length - 1;

  return (
    <div className="space-y-0">
      {timeline.map((step, index) => {
        const isCompleted = index <= activeIndex;
        const isCurrent = index === activeIndex;
        const isLast = index === timeline.length - 1;

        return (
          <div key={step.status} className="flex gap-3">
            <div className="flex flex-col items-center">
              <div
                className={cn(
                  'flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 transition-colors',
                  isCompleted
                    ? 'border-primary bg-primary text-primary-foreground'
                    : 'border-muted-foreground/30 bg-background text-muted-foreground/50'
                )}
              >
                {isCompleted ? (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="h-3 w-3">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                ) : (
                  <div className="h-2 w-2 rounded-full bg-muted-foreground/30" />
                )}
              </div>
              {!isLast && (
                <div
                  className={cn(
                    'w-0.5 flex-1 min-h-[24px]',
                    isCompleted ? 'bg-primary/30' : 'bg-muted-foreground/20'
                  )}
                />
              )}
            </div>
            <div className={cn('pb-4', isLast && 'pb-0')}>
              <p className={cn('text-sm font-medium', isCurrent ? 'text-foreground' : isCompleted ? 'text-foreground/70' : 'text-muted-foreground/50')}>
                {step.label}
              </p>
              {step.description && (
                <p className={cn('text-xs mt-0.5', isCompleted ? 'text-muted-foreground' : 'text-muted-foreground/50')}>
                  {step.description}
                </p>
              )}
              {step.date && isCompleted && (
                <p className="text-xs text-muted-foreground mt-0.5">{formatDate(step.date, 'MMM d, yyyy')}</p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function OrderCard({ order }: { order: Order }) {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <motion.div
      layout
      className="overflow-hidden rounded-xl border bg-card shadow-sm transition-shadow hover:shadow-md"
    >
      <button
        type="button"
        onClick={() => setIsExpanded(!isExpanded)}
        className="flex w-full items-center justify-between p-4 text-left sm:p-5"
      >
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-sm font-semibold text-foreground">{order.orderNumber}</span>
            <Badge variant="outline" className={cn('text-[10px] px-1.5 py-0', ORDER_STATUS_COLORS[order.status])}>
              {ORDER_STATUS_LABELS[order.status]}
            </Badge>
          </div>
          <div className="mt-1 flex items-center gap-3 text-xs text-muted-foreground flex-wrap">
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3 w-3" />
              {formatRelativeDate(order.createdAt)}
            </span>
            <span>{order.items.length} item{order.items.length !== 1 ? 's' : ''}</span>
            <span className="font-medium text-foreground">{formatPrice(order.total)}</span>
          </div>
        </div>
        <ChevronDown
          className={cn(
            'ml-4 h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-200',
            isExpanded && 'rotate-180'
          )}
        />
      </button>

      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: 'easeInOut' }}
            className="overflow-hidden border-t"
          >
            <div className="p-4 sm:p-5 space-y-5">
              <div className="space-y-3">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Items</p>
                {order.items.map((item) => (
                  <div key={item.id} className="flex items-center gap-3">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground/40">
                      <Package className="h-5 w-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-foreground truncate">{item.product.name}</p>
                      <p className="text-xs text-muted-foreground">Qty: {item.quantity} × {formatPrice(item.price)}</p>
                    </div>
                    <p className="text-sm font-medium text-foreground">{formatPrice(item.price * item.quantity)}</p>
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-between border-t pt-3">
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">
                    Shipping: {order.deliveryOption.name} ({order.deliveryOption.estimatedDays} days)
                  </p>
                  {order.trackingNumber && (
                    <p className="text-xs text-muted-foreground">Tracking: {order.trackingNumber}</p>
                  )}
                </div>
                <div className="text-right">
                  <p className="text-xs text-muted-foreground">Subtotal: {formatPrice(order.subtotal)}</p>
                  <p className="text-xs text-muted-foreground">Shipping: {order.shippingCost === 0 ? 'Free' : formatPrice(order.shippingCost)}</p>
                  <p className="text-sm font-bold text-foreground">Total: {formatPrice(order.total)}</p>
                </div>
              </div>

              <Separator />

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Order Timeline</p>
                  <OrderTimelineView timeline={order.timeline} status={order.status} />
                </div>
                <div className="space-y-3">
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Shipping Address</p>
                  <div className="rounded-lg bg-muted/50 p-3 text-sm">
                    <p className="font-medium text-foreground">{order.shippingAddress.firstName} {order.shippingAddress.lastName}</p>
                    <p className="text-muted-foreground">{order.shippingAddress.street}</p>
                    <p className="text-muted-foreground">{order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.zipCode}</p>
                    <p className="text-muted-foreground">{order.shippingAddress.phone}</p>
                  </div>
                </div>
              </div>

              <Separator />

              <div className="flex flex-wrap items-center gap-2">
                <Button variant="default" size="sm" className="gap-1.5">
                  <Eye className="h-3.5 w-3.5" />
                  View Details
                </Button>
                {(order.status === 'shipped' || order.status === 'processing') && (
                  <Button variant="outline" size="sm" className="gap-1.5">
                    <Truck className="h-3.5 w-3.5" />
                    Track Order
                  </Button>
                )}
                {order.status === 'pending' && (
                  <Button variant="outline" size="sm" className="gap-1.5 text-destructive hover:text-destructive">
                    <XCircle className="h-3.5 w-3.5" />
                    Cancel Order
                  </Button>
                )}
                {order.status === 'delivered' && (
                  <>
                    <Button variant="outline" size="sm" className="gap-1.5">
                      <RotateCcw className="h-3.5 w-3.5" />
                      Return Request
                    </Button>
                    <Button variant="ghost" size="sm" className="gap-1.5">
                      <Repeat className="h-3.5 w-3.5" />
                      Reorder
                    </Button>
                  </>
                )}
                <Button variant="ghost" size="sm" className="gap-1.5">
                  <Download className="h-3.5 w-3.5" />
                  Invoice
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export default function OrdersPage() {
  const [activeTab, setActiveTab] = useState<OrderStatus | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showTimelineFor, setShowTimelineFor] = useState<string | null>(null);
  const debouncedSearch = useDebounce(searchQuery, 300);

  const orders = useMemo(() => generateMockOrders(), []);

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      if (activeTab !== 'all' && order.status !== activeTab) return false;
      if (debouncedSearch) {
        const q = debouncedSearch.toLowerCase();
        return (
          order.orderNumber.toLowerCase().includes(q) ||
          order.items.some((item) => item.product.name.toLowerCase().includes(q))
        );
      }
      return true;
    });
  }, [orders, activeTab, debouncedSearch]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-foreground">My Orders</h2>
        <p className="mt-1 text-sm text-muted-foreground">View and manage your orders</p>
      </div>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-xs">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search orders..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="h-9 pl-9 text-sm"
          />
        </div>
      </div>

      <div className="flex gap-1 overflow-x-auto -mx-4 px-4 sm:mx-0 sm:px-0 pb-1">
        {STATUS_TABS.map((tab) => (
          <button
            key={tab.value}
            type="button"
            onClick={() => setActiveTab(tab.value)}
            className={cn(
              'shrink-0 rounded-full px-4 py-1.5 text-sm font-medium transition-all whitespace-nowrap',
              activeTab === tab.value
                ? 'bg-foreground text-background shadow-sm'
                : 'bg-muted text-muted-foreground hover:bg-muted/80 hover:text-foreground'
            )}
          >
            {tab.label}
            {tab.value !== 'all' && (
              <span className="ml-1.5 text-xs opacity-60">
                ({orders.filter((o) => o.status === tab.value).length})
              </span>
            )}
          </button>
        ))}
      </div>

      {filteredOrders.length === 0 ? (
        <EmptyState
          icon={<Package className="h-10 w-10 text-muted-foreground/60" />}
          title="No orders found"
          description={
            activeTab !== 'all' || searchQuery
              ? 'Try adjusting your filters or search query.'
              : "You haven't placed any orders yet. Start shopping to see your orders here."
          }
          actionLabel={activeTab !== 'all' || searchQuery ? 'Clear Filters' : 'Browse Products'}
          onAction={() => {
            setActiveTab('all');
            setSearchQuery('');
          }}
          actionHref={activeTab === 'all' && !searchQuery ? '/products' : undefined}
        />
      ) : (
        <div className="space-y-3">
          {filteredOrders.map((order) => (
            <OrderCard key={order.id} order={order} />
          ))}
        </div>
      )}
    </div>
  );
}
