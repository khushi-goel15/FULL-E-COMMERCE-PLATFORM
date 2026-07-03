'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  Home,
  Package,
  ShoppingBag,
  Heart,
  User,
  HelpCircle,
  Percent,
  Building2,
  LayoutGrid,
  Sun,
  Moon,
  Monitor,
  Command,
  ArrowRight,
  History,
  TrendingUp,
  X,
} from 'lucide-react';
import { useUIStore } from '@/store/ui-store';
import { COMMAND_PALETTE_ITEMS } from '@/constants';
import { cn } from '@/utils';

const popularProducts = [
  { name: 'Classic White Sneakers', price: '$89.00' },
  { name: 'Leather Crossbody Bag', price: '$149.00' },
  { name: 'Wool Blend Blazer', price: '$229.00' },
];

const recentSearches = [
  'summer dresses',
  'leather jacket',
  'running shoes men',
];

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  'go-home': Home,
  'go-products': LayoutGrid,
  'go-cart': ShoppingBag,
  'go-orders': Package,
  'go-wishlist': Heart,
  'go-account': User,
  'go-support': HelpCircle,
  'go-faq': HelpCircle,
  'go-new': TrendingUp,
  'go-sale': Percent,
  'go-brands': Building2,
  'go-collections': LayoutGrid,
};

export function CommandPalette() {
  const router = useRouter();
  const { isCommandPaletteOpen, setCommandPaletteOpen } = useUIStore();
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const filteredItems = COMMAND_PALETTE_ITEMS.filter((item) =>
    item.label.toLowerCase().includes(query.toLowerCase())
  );

  const filteredRecent = recentSearches.filter((s) =>
    s.toLowerCase().includes(query.toLowerCase())
  );

  const hasResults = filteredItems.length > 0 || filteredRecent.length > 0;

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setCommandPaletteOpen(!isCommandPaletteOpen);
      }
      if (e.key === 'Escape' && isCommandPaletteOpen) {
        setCommandPaletteOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isCommandPaletteOpen, setCommandPaletteOpen]);

  useEffect(() => {
    if (isCommandPaletteOpen) {
      setQuery('');
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isCommandPaletteOpen]);

  const handleSelect = useCallback(
    (item: (typeof COMMAND_PALETTE_ITEMS)[number]) => {
      if (item.id === 'theme-light' || item.id === 'theme-dark' || item.id === 'theme-system') {
        setCommandPaletteOpen(false);
        return;
      }
      if (item.href) {
        router.push(item.href);
      }
      setCommandPaletteOpen(false);
    },
    [router, setCommandPaletteOpen]
  );

  const handleKeyDown = (e: React.KeyboardEvent) => {
    const totalItems = filteredItems.length + filteredRecent.length;
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setSelectedIndex((prev) => (prev + 1) % Math.max(totalItems, 1));
        break;
      case 'ArrowUp':
        e.preventDefault();
        setSelectedIndex((prev) => (prev - 1 + Math.max(totalItems, 1)) % Math.max(totalItems, 1));
        break;
      case 'Enter':
        e.preventDefault();
        if (filteredItems[selectedIndex]) {
          handleSelect(filteredItems[selectedIndex]);
        }
        break;
      case 'Escape':
        setCommandPaletteOpen(false);
        break;
    }
  };

  const allItems = [...filteredItems];

  return (
    <AnimatePresence>
      {isCommandPaletteOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm"
            onClick={() => setCommandPaletteOpen(false)}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: -20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -20 }}
            transition={{ duration: 0.15, ease: 'easeOut' }}
            className="fixed left-1/2 top-[15%] z-50 w-full max-w-xl -translate-x-1/2"
          >
            <div className="overflow-hidden rounded-2xl border bg-background/80 shadow-2xl backdrop-blur-xl">
              <div className="flex items-center border-b px-4">
                <Search className="mr-3 h-4 w-4 shrink-0 text-muted-foreground" />
                <input
                  ref={inputRef}
                  type="text"
                  placeholder="Search pages, products, actions..."
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setSelectedIndex(0);
                  }}
                  onKeyDown={handleKeyDown}
                  className="h-12 w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
                />
                <kbd className="hidden shrink-0 items-center gap-1 rounded-md border bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground sm:flex">
                  <Command className="h-3 w-3" />
                  K
                </kbd>
              </div>

              <div className="max-h-[400px] overflow-y-auto p-2">
                {!hasResults && (
                  <div className="py-8 text-center">
                    <Search className="mx-auto mb-2 h-6 w-6 text-muted-foreground/50" />
                    <p className="text-sm text-muted-foreground">No results found</p>
                    <p className="text-xs text-muted-foreground/60">Try a different search term</p>
                  </div>
                )}

                {filteredRecent.length > 0 && query.length === 0 && (
                  <div className="mb-2">
                    <div className="flex items-center gap-2 px-2 py-1.5">
                      <History className="h-3.5 w-3.5 text-muted-foreground" />
                      <span className="text-xs font-medium text-muted-foreground">Recent Searches</span>
                    </div>
                    {filteredRecent.map((search, i) => {
                      const idx = i;
                      return (
                        <button
                          key={search}
                          onClick={() => {
                            setQuery(search);
                            inputRef.current?.focus();
                          }}
                          className={cn(
                            'flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors',
                            selectedIndex === idx
                              ? 'bg-accent text-accent-foreground'
                              : 'text-muted-foreground hover:bg-accent/50 hover:text-foreground'
                          )}
                        >
                          <History className="h-4 w-4" />
                          <span>{search}</span>
                          <ArrowRight className="ml-auto h-3.5 w-3.5 opacity-0 transition-opacity group-hover:opacity-100" />
                        </button>
                      );
                    })}
                  </div>
                )}

                {filteredItems.length > 0 && (
                  <div>
                    {filteredRecent.length > 0 && query.length === 0 && (
                      <div className="my-1 border-t" />
                    )}
                    <div className="flex items-center gap-2 px-2 py-1.5">
                      <Command className="h-3.5 w-3.5 text-muted-foreground" />
                      <span className="text-xs font-medium text-muted-foreground">Quick Actions</span>
                    </div>
                    {filteredItems.map((item, i) => {
                      const Icon = iconMap[item.id] || Command;
                      const idx = filteredRecent.length > 0 && query.length === 0
                        ? filteredRecent.length + i
                        : i;
                      return (
                        <button
                          key={item.id}
                          onClick={() => handleSelect(item)}
                          className={cn(
                            'flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors',
                            selectedIndex === idx
                              ? 'bg-accent text-accent-foreground'
                              : 'text-muted-foreground hover:bg-accent/50 hover:text-foreground'
                          )}
                        >
                          <Icon className="h-4 w-4" />
                          <span>{item.label}</span>
                          {item.shortcut && (
                            <kbd className="ml-auto text-[10px] text-muted-foreground">{item.shortcut}</kbd>
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}

                {query.length === 0 && (
                  <div className="mt-2 border-t pt-2">
                    <div className="flex items-center gap-2 px-2 py-1.5">
                      <TrendingUp className="h-3.5 w-3.5 text-muted-foreground" />
                      <span className="text-xs font-medium text-muted-foreground">Popular Products</span>
                    </div>
                    {popularProducts.map((product) => (
                      <div
                        key={product.name}
                        className="flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-accent/50 hover:text-foreground"
                      >
                        <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-primary/10 to-purple-500/10" />
                        <span className="flex-1">{product.name}</span>
                        <span className="text-xs font-medium">{product.price}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="hidden border-t px-4 py-2 sm:block">
                <div className="flex items-center gap-4 text-[10px] text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <kbd className="rounded border bg-muted px-1 py-0.5 text-[10px]">↑↓</kbd>
                    Navigate
                  </span>
                  <span className="flex items-center gap-1">
                    <kbd className="rounded border bg-muted px-1 py-0.5 text-[10px]">↵</kbd>
                    Open
                  </span>
                  <span className="flex items-center gap-1">
                    <kbd className="rounded border bg-muted px-1 py-0.5 text-[10px]">Esc</kbd>
                    Close
                  </span>
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
