'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search, ShoppingBag, Heart, User, Menu, X, ChevronDown,
  Sun, Moon, Package, LogOut, Settings, HelpCircle, UserCircle,
  Receipt, Star, Truck, Shield, ArrowRight
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useCartStore } from '@/store/cart-store';
import { useUIStore } from '@/store/ui-store';
import { useWishlistStore } from '@/store/wishlist-store';
import { useTheme } from 'next-themes';
import { NAV_ITEMS } from '@/constants';
import { cn } from '@/utils';
import { useScrollDirection } from '@/hooks';

const containerVariants = {
  hidden: { y: -100, opacity: 0 },
  visible: {
    y: 0,
    opacity: 1,
    transition: { type: 'spring' as const, stiffness: 100, damping: 20, mass: 1 },
  },
  hiddenUp: {
    y: -100,
    opacity: 0,
    transition: { type: 'spring' as const, stiffness: 100, damping: 20, mass: 1 },
  },
};

const megaMenuVariants = {
  hidden: { opacity: 0, y: -8, height: 0 },
  visible: {
    opacity: 1,
    y: 0,
    height: 'auto',
    transition: { duration: 0.3, ease: [0.25, 0.1, 0.25, 1] as const },
  },
  exit: {
    opacity: 0,
    y: -8,
    height: 0,
    transition: { duration: 0.2, ease: [0.25, 0.1, 0.25, 1] as const },
  },
};

const mobileMenuVariants = {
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

function SearchButton() {
  const { toggleSearch } = useUIStore();
  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={toggleSearch}
      className="relative text-muted-foreground hover:text-foreground"
      aria-label="Search products"
    >
      <Search className="h-5 w-5" />
      <kbd className="pointer-events-none absolute -bottom-0.5 -right-0.5 hidden h-4 items-center rounded border bg-muted px-1 text-[10px] font-medium text-muted-foreground/70 md:inline-flex">
        ⌘K
      </kbd>
    </Button>
  );
}

function CartButton() {
  const { setIsOpen } = useCartStore();
  const itemCount = useCartStore((s) => s.getItemCount());
  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={() => setIsOpen(true)}
      className="relative text-muted-foreground hover:text-foreground"
      aria-label={`Shopping cart with ${itemCount} items`}
    >
      <ShoppingBag className="h-5 w-5" />
      <AnimatePresence>
        {itemCount > 0 && (
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            exit={{ scale: 0 }}
            transition={{ type: 'spring' as const, stiffness: 500, damping: 30 }}
          >
            <Badge
              variant="premium"
              className="absolute -right-2 -top-2 flex h-5 w-5 items-center justify-center rounded-full p-0 text-[10px] font-bold leading-none"
            >
              {itemCount > 99 ? '99+' : itemCount}
            </Badge>
          </motion.div>
        )}
      </AnimatePresence>
    </Button>
  );
}

function WishlistButton() {
  const items = useWishlistStore((s) => s.items);
  const count = items.length;
  return (
    <Button
      variant="ghost"
      size="icon"
      asChild
      className="relative text-muted-foreground hover:text-foreground"
      aria-label={`Wishlist with ${count} items`}
    >
      <Link href="/account/wishlist">
        <Heart className="h-5 w-5" />
        <AnimatePresence>
          {count > 0 && (
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0 }}
              transition={{ type: 'spring' as const, stiffness: 500, damping: 30 }}
            >
              <Badge
                variant="destructive"
                className="absolute -right-2 -top-2 flex h-5 w-5 items-center justify-center rounded-full p-0 text-[10px] font-bold leading-none"
              >
                {count > 99 ? '99+' : count}
              </Badge>
            </motion.div>
          )}
        </AnimatePresence>
      </Link>
    </Button>
  );
}

function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return <div className="h-10 w-10" />;
  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
      className="text-muted-foreground hover:text-foreground"
      aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
    >
      <AnimatePresence mode="wait">
        {theme === 'dark' ? (
          <motion.div
            key="sun"
            initial={{ rotate: -90, opacity: 0 }}
            animate={{ rotate: 0, opacity: 1 }}
            exit={{ rotate: 90, opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <Sun className="h-5 w-5" />
          </motion.div>
        ) : (
          <motion.div
            key="moon"
            initial={{ rotate: 90, opacity: 0 }}
            animate={{ rotate: 0, opacity: 1 }}
            exit={{ rotate: -90, opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <Moon className="h-5 w-5" />
          </motion.div>
        )}
      </AnimatePresence>
    </Button>
  );
}

function UserDropdown() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const isAuthenticated = false;

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div ref={ref} className="relative">
      <Button
        variant="ghost"
        size="icon"
        onClick={() => setOpen(!open)}
        className="text-muted-foreground hover:text-foreground"
        aria-label="User menu"
        aria-expanded={open}
      >
        <User className="h-5 w-5" />
      </Button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.96 }}
            transition={{ duration: 0.15, ease: 'easeOut' }}
            className="absolute right-0 top-full z-50 mt-2 w-56 origin-top-right overflow-hidden rounded-xl border bg-background/80 shadow-2xl backdrop-blur-xl"
          >
            {isAuthenticated ? (
              <div className="p-2">
                <div className="flex items-center gap-3 px-2 py-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-primary to-purple-500 text-sm font-bold text-white">
                    JD
                  </div>
                  <div>
                    <p className="text-sm font-medium">John Doe</p>
                    <p className="text-xs text-muted-foreground">john@example.com</p>
                  </div>
                </div>
                <div className="my-1 h-px bg-border" />
                <DropdownItem icon={UserCircle} label="My Account" href="/account" />
                <DropdownItem icon={Package} label="Orders" href="/account/orders" />
                <DropdownItem icon={Heart} label="Wishlist" href="/account/wishlist" />
                <DropdownItem icon={Settings} label="Settings" href="/account/settings" />
                <div className="my-1 h-px bg-border" />
                <DropdownItem icon={LogOut} label="Sign Out" href="#" />
              </div>
            ) : (
              <div className="p-2">
                <div className="px-2 py-3">
                  <p className="text-sm font-medium">Welcome</p>
                  <p className="text-xs text-muted-foreground">Sign in to your account</p>
                </div>
                <div className="my-1 h-px bg-border" />
                <Button asChild variant="default" size="sm" className="mx-2 mb-2 w-[calc(100%-16px)]">
                  <Link href="/auth/sign-in">Sign In</Link>
                </Button>
                <div className="px-2 pb-2 text-center">
                  <Link href="/auth/sign-up" className="text-xs text-muted-foreground hover:text-foreground hover:underline">
                    Create Account
                  </Link>
                </div>
                <div className="my-1 h-px bg-border" />
                <DropdownItem icon={Package} label="Track Order" href="/account/orders" />
                <DropdownItem icon={HelpCircle} label="Help" href="/support" />
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function DropdownItem({
  icon: Icon,
  label,
  href,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  href: string;
}) {
  return (
    <Link
      href={href}
      className="flex items-center gap-3 rounded-lg px-2 py-2 text-sm text-muted-foreground transition-colors hover:bg-accent/50 hover:text-foreground"
    >
      <Icon className="h-4 w-4" />
      <span>{label}</span>
    </Link>
  );
}

function MegaMenu({
  item,
  isActive,
  onClose,
}: {
  item: (typeof NAV_ITEMS)[number];
  isActive: boolean;
  onClose: () => void;
}) {
  if (!item.children || item.children.length === 0) return null;
  const columns = item.children;
  const featured = item.featured;
  const hasFeatured = featured && featured.items.length > 0;

  return (
    <motion.div
      variants={megaMenuVariants}
      initial="hidden"
      animate={isActive ? 'visible' : 'hidden'}
      exit="exit"
      className="absolute left-1/2 top-full z-40 w-screen max-w-6xl -translate-x-1/2 overflow-hidden"
    >
      <div className="mx-4 mt-2 overflow-hidden rounded-2xl border bg-background/80 shadow-2xl backdrop-blur-xl">
        <div className={cn('grid gap-0', hasFeatured ? 'grid-cols-[1fr_280px]' : 'p-6')}>
          <div className={cn('grid gap-6 p-6', `grid-cols-${Math.min(columns.length, 4)}`)}>
            {columns.map((column) => (
              <div key={column.label}>
                <h3 className="mb-3 text-sm font-semibold tracking-wide text-foreground">
                  {column.label}
                </h3>
                {column.children && (
                  <ul className="space-y-1.5">
                    {column.children.map((child) => (
                      <li key={child.label}>
                        <Link
                          href={child.href}
                          onClick={onClose}
                          className="block text-sm text-muted-foreground transition-colors hover:text-foreground"
                        >
                          {child.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
          {hasFeatured && (
            <div className="border-l bg-muted/30 p-6">
              <h3 className="mb-3 text-sm font-semibold tracking-wide text-foreground">
                {featured.title}
              </h3>
              <div className="space-y-3">
                {featured.items.map((feat) => (
                  <Link
                    key={feat.label}
                    href={feat.href}
                    onClick={onClose}
                    className="group relative block overflow-hidden rounded-xl"
                  >
                    <div className="aspect-[4/3] w-full bg-gradient-to-br from-primary/10 to-purple-500/10" />
                    <div className="absolute inset-0 flex items-end bg-gradient-to-t from-black/50 to-transparent p-3">
                      <div className="flex w-full items-center justify-between">
                        <span className="text-sm font-medium text-white">{feat.label}</span>
                        <ArrowRight className="h-4 w-4 text-white opacity-0 transition-all group-hover:opacity-100 group-hover:translate-x-1" />
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}

function MobileMenu({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [expandedItems, setExpandedItems] = useState<string[]>([]);

  const toggleExpand = (label: string) => {
    setExpandedItems((prev) =>
      prev.includes(label) ? prev.filter((l) => l !== label) : [...prev, label]
    );
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm"
            onClick={onClose}
          />
          <motion.div
            variants={mobileMenuVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="fixed inset-y-0 right-0 z-50 w-full max-w-sm border-l bg-background shadow-2xl"
          >
            <div className="flex h-16 items-center justify-between border-b px-6">
              <Link href="/" onClick={onClose} className="text-xl font-bold">
                <span className="bg-gradient-to-r from-primary via-purple-500 to-accent bg-clip-text text-transparent">
                  Nova
                </span>
                <span>Commerce</span>
              </Link>
              <Button variant="ghost" size="icon" onClick={onClose} aria-label="Close menu">
                <X className="h-5 w-5" />
              </Button>
            </div>
            <div className="overflow-y-auto px-4 py-4" style={{ height: 'calc(100% - 4rem)' }}>
              <nav className="space-y-1">
                {NAV_ITEMS.map((item) => {
                  const hasChildren = item.children && item.children.length > 0;
                  const isExpanded = expandedItems.includes(item.label);
                  return (
                    <div key={item.label}>
                      <button
                        onClick={() => {
                          if (hasChildren) {
                            toggleExpand(item.label);
                          } else {
                            onClose();
                          }
                        }}
                        className={cn(
                          'flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium transition-colors hover:bg-accent/50',
                          item.badge && 'text-primary'
                        )}
                      >
                        <span>{item.label}</span>
                        <div className="flex items-center gap-2">
                          {item.badge && (
                            <Badge variant="premium" className="text-[10px]">
                              {item.badge}
                            </Badge>
                          )}
                          {hasChildren && (
                            <motion.div
                              animate={{ rotate: isExpanded ? 180 : 0 }}
                              transition={{ duration: 0.2 }}
                            >
                              <ChevronDown className="h-4 w-4 text-muted-foreground" />
                            </motion.div>
                          )}
                        </div>
                      </button>
                      <AnimatePresence>
                        {hasChildren && isExpanded && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.2 }}
                            className="overflow-hidden"
                          >
                            <div className="ml-4 mt-1 space-y-1 border-l pl-4">
                              {item.children!.map((child) => (
                                <div key={child.label}>
                                  {child.children ? (
                                    <MobileSubMenu
                                      label={child.label}
                                      items={child.children}
                                      onItemClick={onClose}
                                    />
                                  ) : (
                                    <Link
                                      href={child.href}
                                      onClick={onClose}
                                      className="block rounded-lg px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-accent/50 hover:text-foreground"
                                    >
                                      {child.label}
                                    </Link>
                                  )}
                                </div>
                              ))}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                      {!hasChildren && item.href && (
                        <Link
                          href={item.href}
                          onClick={onClose}
                          className="block rounded-lg px-3 py-2 text-sm text-muted-foreground"
                        />
                      )}
                    </div>
                  );
                })}
              </nav>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

function MobileSubMenu({
  label,
  items,
  onItemClick,
}: {
  label: string;
  items: { label: string; href: string }[];
  onItemClick: () => void;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div>
      <button
        onClick={() => setOpen(!open)}
        className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-accent/50 hover:text-foreground"
      >
        <span>{label}</span>
        <motion.div animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.2 }}>
          <ChevronDown className="h-3.5 w-3.5" />
        </motion.div>
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="ml-4 space-y-0.5 border-l pl-3">
              {items.map((sub) => (
                <Link
                  key={sub.label}
                  href={sub.href}
                  onClick={onItemClick}
                  className="block rounded-lg px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-accent/50 hover:text-foreground"
                >
                  {sub.label}
                </Link>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function StickyPurchaseBar() {
  return (
    <motion.div
      initial={{ y: 60, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      exit={{ y: 60, opacity: 0 }}
      className="fixed bottom-0 left-0 right-0 z-30 border-t bg-background/80 backdrop-blur-lg lg:hidden"
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">
        <div>
          <p className="text-sm font-medium">Product Name</p>
          <p className="text-sm text-muted-foreground">$199.00</p>
        </div>
        <Button size="sm">Add to Cart</Button>
      </div>
    </motion.div>
  );
}

export function Navbar() {
  const pathname = usePathname();
  const { direction, isAtTop } = useScrollDirection();
  const { toggleSearch, isMobileMenuOpen, setMobileMenuOpen } = useUIStore();
  const [activeMegaMenu, setActiveMegaMenu] = useState<string | null>(null);
  const [isHoveringMega, setIsHoveringMega] = useState(false);
  const navRef = useRef<HTMLElement>(null);
  const hideTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const isVisible = direction === 'up' || isAtTop;
  const isProductPage = pathname.startsWith('/products/');

  const handleNavEnter = (label: string) => {
    if (hideTimeoutRef.current) clearTimeout(hideTimeoutRef.current);
    setActiveMegaMenu(label);
    setIsHoveringMega(true);
  };

  const handleNavLeave = () => {
    hideTimeoutRef.current = setTimeout(() => {
      setIsHoveringMega(false);
      setActiveMegaMenu(null);
    }, 150);
  };

  const handleMegaEnter = () => {
    if (hideTimeoutRef.current) clearTimeout(hideTimeoutRef.current);
    setIsHoveringMega(true);
  };

  const handleMegaLeave = () => {
    setIsHoveringMega(false);
    setActiveMegaMenu(null);
  };

  const closeMegaMenu = () => {
    setActiveMegaMenu(null);
    setIsHoveringMega(false);
  };

  return (
    <>
      <motion.header
        ref={navRef}
        variants={containerVariants}
        initial="visible"
        animate={isVisible ? 'visible' : 'hiddenUp'}
        className={cn(
          'fixed left-0 right-0 top-0 z-50 transition-all duration-300',
          isAtTop
            ? 'bg-transparent'
            : 'border-b border-border/40 bg-background/70 shadow-sm backdrop-blur-xl'
        )}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex h-16 items-center justify-between gap-4 lg:h-20">
            <div className="flex items-center gap-8">
              <Link href="/" className="flex items-center gap-1.5 text-xl font-bold tracking-tight">
                <span className="bg-gradient-to-r from-primary via-purple-500 to-accent bg-clip-text text-transparent">
                  Nova
                </span>
                <span className="text-foreground">Commerce</span>
              </Link>
              <nav className="hidden lg:flex lg:items-center lg:gap-1" onMouseLeave={handleNavLeave}>
                {NAV_ITEMS.map((item) => {
                  const hasMega = item.children && item.children.length > 0;
                  const isActive = activeMegaMenu === item.label && isHoveringMega;
                  return (
                    <div
                      key={item.label}
                      className="relative"
                      onMouseEnter={() => handleNavEnter(item.label)}
                    >
                      <Link
                        href={item.href}
                        className={cn(
                          'group relative flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                          'text-muted-foreground hover:text-foreground',
                          isActive && 'text-foreground'
                        )}
                      >
                        {item.label}
                        {hasMega && (
                          <ChevronDown
                            className={cn(
                              'h-3.5 w-3.5 transition-transform duration-200',
                              isActive && 'rotate-180'
                            )}
                          />
                        )}
                        {item.badge && (
                          <Badge
                            variant="premium"
                            className="ml-1 px-1.5 py-0 text-[10px] font-bold"
                          >
                            {item.badge}
                          </Badge>
                        )}
                        <span
                          className={cn(
                            'absolute -bottom-0.5 left-3 right-3 h-0.5 scale-x-0 rounded-full bg-gradient-to-r from-primary to-purple-500 transition-transform duration-200',
                            pathname === item.href && 'scale-x-100'
                          )}
                        />
                      </Link>
                      {hasMega && (
                        <div onMouseEnter={handleMegaEnter} onMouseLeave={handleMegaLeave}>
                          <MegaMenu
                            item={item}
                            isActive={isActive}
                            onClose={closeMegaMenu}
                          />
                        </div>
                      )}
                    </div>
                  );
                })}
              </nav>
            </div>

            <div className="flex items-center gap-0.5">
              <SearchButton />
              <ThemeToggle />
              <WishlistButton />
              <UserDropdown />
              <CartButton />
              <Button
                variant="ghost"
                size="icon"
                className="text-muted-foreground hover:text-foreground lg:hidden"
                onClick={() => setMobileMenuOpen(!isMobileMenuOpen)}
                aria-label={isMobileMenuOpen ? 'Close menu' : 'Open menu'}
              >
                {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </Button>
            </div>
          </div>
        </div>
      </motion.header>

      <MobileMenu open={isMobileMenuOpen} onClose={() => setMobileMenuOpen(false)} />
      {isProductPage && <StickyPurchaseBar />}
    </>
  );
}
