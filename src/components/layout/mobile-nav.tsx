'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import { Home, ShoppingBag, Heart, User, LayoutGrid } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { useCartStore } from '@/store/cart-store';
import { useWishlistStore } from '@/store/wishlist-store';
import { cn } from '@/utils';

interface MobileTab {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  useCart?: boolean;
  useWishlist?: boolean;
}

const tabs: MobileTab[] = [
  { label: 'Home', href: '/', icon: Home },
  { label: 'Shop', href: '/products', icon: LayoutGrid },
  { label: 'Cart', href: '/cart', icon: ShoppingBag, useCart: true },
  { label: 'Wishlist', href: '/account/wishlist', icon: Heart, useWishlist: true },
  { label: 'Account', href: '/account', icon: User },
];

export function MobileNav() {
  const pathname = usePathname();
  const cartCount = useCartStore((s) => s.getItemCount());
  const wishlistCount = useWishlistStore((s) => s.items.length);

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 border-t bg-background/80 backdrop-blur-xl md:hidden">
      <div className="mx-auto flex h-16 max-w-lg items-center justify-around px-2">
        {tabs.map((tab) => {
          const isActive = pathname === tab.href || pathname.startsWith(tab.href + '/');
          const Icon = tab.icon;
          const showBadge = tab.useCart
            ? cartCount > 0
            : tab.useWishlist
              ? wishlistCount > 0
              : false;

          return (
            <Link
              key={tab.label}
              href={tab.href}
              className={cn(
                'relative flex flex-col items-center justify-center gap-0.5 px-3 py-1.5 transition-colors',
                isActive ? 'text-foreground' : 'text-muted-foreground'
              )}
            >
              <div className="relative">
                <motion.div
                  whileTap={{ scale: 0.85 }}
                  transition={{ type: 'spring' as const, stiffness: 500, damping: 20 }}
                >
                  <Icon className="h-5 w-5" />
                </motion.div>
                {showBadge && tab.useCart && (
                  <Badge
                    variant="premium"
                    className="absolute -right-2.5 -top-2 flex h-4 w-4 items-center justify-center rounded-full p-0 text-[8px] font-bold leading-none"
                  >
                    {cartCount > 99 ? '99+' : cartCount}
                  </Badge>
                )}
                {showBadge && tab.useWishlist && (
                  <Badge
                    variant="destructive"
                    className="absolute -right-2.5 -top-2 flex h-4 w-4 items-center justify-center rounded-full p-0 text-[8px] font-bold leading-none"
                  >
                    {wishlistCount > 99 ? '99+' : wishlistCount}
                  </Badge>
                )}
                {isActive && (
                  <motion.div
                    layoutId="mobile-nav-indicator"
                    className="absolute -bottom-2 left-1/2 h-1 w-6 -translate-x-1/2 rounded-full bg-gradient-to-r from-primary to-purple-500"
                    transition={{ type: 'spring' as const, stiffness: 500, damping: 30 }}
                  />
                )}
              </div>
              <span className="text-[10px] font-medium leading-none">{tab.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
