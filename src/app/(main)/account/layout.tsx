'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard, ShoppingBag, Heart, MapPin,
  CreditCard, Star, Bell, Settings, Menu, X,
  ChevronRight, User, LogOut, ChevronDown
} from 'lucide-react';
import { useMediaQuery } from '@/hooks';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Sheet, SheetContent, SheetTrigger, SheetClose } from '@/components/ui/sheet';
import { cn, getInitials } from '@/utils';

interface AccountNavItem {
  label: string;
  href: string;
  icon: React.ElementType;
  badge?: number;
}

const ACCOUNT_NAV_ITEMS: AccountNavItem[] = [
  { label: 'Overview', href: '/account', icon: LayoutDashboard },
  { label: 'Orders', href: '/account/orders', icon: ShoppingBag },
  { label: 'Wishlist', href: '/account/wishlist', icon: Heart },
  { label: 'Addresses', href: '/account/addresses', icon: MapPin },
  { label: 'Payment Methods', href: '/account/payments', icon: CreditCard },
  { label: 'Reviews', href: '/account/reviews', icon: Star },
  { label: 'Notifications', href: '/account/notifications', icon: Bell },
  { label: 'Settings', href: '/account/settings', icon: Settings },
];

const user = {
  firstName: 'John',
  lastName: 'Doe',
  email: 'john@example.com',
  avatar: '',
};

function AccountNav({ onNavClick }: { onNavClick?: () => void }) {
  const pathname = usePathname();

  return (
    <nav className="space-y-1">
      {ACCOUNT_NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        const isActive = item.href === '/account'
          ? pathname === '/account'
          : pathname.startsWith(item.href);

        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavClick}
            className={cn(
              'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all',
              isActive
                ? 'bg-primary/10 text-primary shadow-sm'
                : 'text-muted-foreground hover:bg-accent/50 hover:text-foreground'
            )}
          >
            <Icon className="h-4 w-4 shrink-0" />
            <span>{item.label}</span>
            {item.badge && (
              <span className="ml-auto flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1.5 text-[10px] font-bold text-primary-foreground">
                {item.badge}
              </span>
            )}
            {!isActive && (
              <ChevronRight className="ml-auto h-4 w-4 opacity-0 transition-opacity group-hover:opacity-100" />
            )}
          </Link>
        );
      })}

      <Separator className="my-3" />

      <button
        type="button"
        className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent/50 hover:text-destructive"
      >
        <LogOut className="h-4 w-4 shrink-0" />
        <span>Sign Out</span>
      </button>
    </nav>
  );
}

function UserInfoHeader() {
  return (
    <div className="flex items-center gap-3 rounded-xl bg-gradient-to-br from-primary/5 via-primary/5 to-transparent p-4">
      <Avatar className="h-12 w-12 ring-2 ring-primary/20">
        <AvatarImage src={user.avatar} alt={`${user.firstName} ${user.lastName}`} />
        <AvatarFallback className="bg-primary/10 text-primary text-sm font-semibold">
          {getInitials(user.firstName, user.lastName)}
        </AvatarFallback>
      </Avatar>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-foreground truncate">
          {user.firstName} {user.lastName}
        </p>
        <p className="text-xs text-muted-foreground truncate">{user.email}</p>
      </div>
    </div>
  );
}

export default function AccountLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const isMobile = useMediaQuery('(max-width: 1023px)');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">My Account</h1>
            <p className="text-sm text-muted-foreground">Manage your account and orders</p>
          </div>

          {isMobile && (
            <Sheet open={mobileNavOpen} onOpenChange={setMobileNavOpen}>
              <SheetTrigger asChild>
                <Button variant="outline" size="icon">
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-[280px] p-0">
                <div className="flex h-full flex-col">
                  <div className="p-4 border-b">
                    <UserInfoHeader />
                  </div>
                  <ScrollArea className="flex-1 px-3 py-4">
                    <AccountNav onNavClick={() => setMobileNavOpen(false)} />
                  </ScrollArea>
                </div>
              </SheetContent>
            </Sheet>
          )}
        </div>

        <div className="flex gap-8">
          {!isMobile && (
            <aside className="w-64 shrink-0">
              <div className="sticky top-24 space-y-4">
                <UserInfoHeader />
                <AccountNav />
              </div>
            </aside>
          )}

          <main className="flex-1 min-w-0">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
            >
              {children}
            </motion.div>
          </main>
        </div>
      </div>
    </div>
  );
}
