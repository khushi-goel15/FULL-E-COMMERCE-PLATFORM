'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  X,
  TrendingUp,
  History,
  ArrowRight,
  Grid3x3,
  Package,
  Clock,
  Sparkles,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useUIStore } from '@/store/ui-store';
import { cn } from '@/utils';

const popularSearches = [
  'New Arrivals',
  'Summer Collection',
  'Sale',
  'Sneakers',
  'Dresses',
  'Accessories',
  'Men',
  'Women',
];

const recentSearches = [
  'leather jacket',
  'white sneakers',
  'cashmere sweater',
];

const suggestedCategories = [
  { name: 'Men\'s Clothing', count: 124 },
  { name: 'Women\'s Clothing', count: 186 },
  { name: 'Accessories', count: 93 },
  { name: 'Shoes', count: 67 },
];

const suggestedProducts = [
  { name: 'Classic White Sneakers', price: '$89.00', rating: 4.8 },
  { name: 'Leather Crossbody Bag', price: '$149.00', rating: 4.6 },
  { name: 'Wool Blend Blazer', price: '$229.00', rating: 4.7 },
  { name: 'Cashmere Crew Neck', price: '$189.00', rating: 4.9 },
];

const overlayVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.2 } },
  exit: { opacity: 0, transition: { duration: 0.15 } },
};

const contentVariants = {
  hidden: { opacity: 0, y: -20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.25, ease: [0.25, 0.1, 0.25, 1] as const },
  },
  exit: {
    opacity: 0,
    y: -10,
    transition: { duration: 0.15, ease: [0.25, 0.1, 0.25, 1] as const },
  },
};

export function SearchOverlay() {
  const router = useRouter();
  const { isSearchOpen, setSearchOpen } = useUIStore();
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isSearchOpen) {
        setSearchOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isSearchOpen, setSearchOpen]);

  useEffect(() => {
    if (isSearchOpen) {
      setQuery('');
      setSelectedIndex(-1);
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [isSearchOpen]);

  const filteredRecent = recentSearches.filter((s) =>
    s.toLowerCase().includes(query.toLowerCase())
  );

  const filteredCategories = suggestedCategories.filter((c) =>
    c.name.toLowerCase().includes(query.toLowerCase())
  );

  const filteredProducts = suggestedProducts.filter((p) =>
    p.name.toLowerCase().includes(query.toLowerCase())
  );

  const handleSearch = useCallback(
    (searchQuery: string) => {
      if (searchQuery.trim()) {
        router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
        setSearchOpen(false);
      }
    },
    [router, setSearchOpen]
  );

  const handleKeyDown = (e: React.KeyboardEvent) => {
    const totalItems =
      (query.length === 0 ? recentSearches.length : 0) +
      (query.length > 0 ? filteredCategories.length + filteredProducts.length : 0);

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setSelectedIndex((prev) => (prev + 1) % Math.max(totalItems, 1));
        break;
      case 'ArrowUp':
        e.preventDefault();
        setSelectedIndex((prev) =>
          prev <= 0 ? Math.max(totalItems - 1, 0) : prev - 1
        );
        break;
      case 'Enter':
        e.preventDefault();
        if (query.trim()) {
          handleSearch(query);
        }
        break;
    }
  };

  const hasSuggestions = query.length > 0;
  const showRecent = query.length === 0;

  return (
    <AnimatePresence>
      {isSearchOpen && (
        <>
          <motion.div
            variants={overlayVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="fixed inset-0 z-50 bg-black/50 backdrop-blur-md"
            onClick={() => setSearchOpen(false)}
          />
          <motion.div
            variants={contentVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="fixed inset-x-0 top-0 z-50"
          >
            <div className="mx-auto max-w-3xl px-4 pt-16 sm:px-6">
              <div className="overflow-hidden rounded-2xl border bg-background/80 shadow-2xl backdrop-blur-xl">
                <div className="flex items-center gap-3 border-b px-5">
                  <Search className="h-5 w-5 shrink-0 text-muted-foreground" />
                  <input
                    ref={inputRef}
                    type="text"
                    placeholder="Search products, categories, brands..."
                    value={query}
                    onChange={(e) => {
                      setQuery(e.target.value);
                      setSelectedIndex(-1);
                    }}
                    onKeyDown={handleKeyDown}
                    className="h-14 w-full bg-transparent text-base outline-none placeholder:text-muted-foreground"
                    autoComplete="off"
                    aria-label="Search products"
                  />
                  {query && (
                    <button
                      onClick={() => setQuery('')}
                      className="shrink-0 text-muted-foreground hover:text-foreground"
                      aria-label="Clear search"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                  <kbd className="hidden shrink-0 items-center gap-1 rounded-md border bg-muted px-2 py-1 text-[11px] font-medium text-muted-foreground sm:flex">
                    Esc
                  </kbd>
                </div>

                <div className="max-h-[60vh] overflow-y-auto p-4">
                  {!query && (
                    <>
                      {recentSearches.length > 0 && (
                        <div className="mb-6">
                          <div className="mb-2 flex items-center gap-2 px-1">
                            <Clock className="h-4 w-4 text-muted-foreground" />
                            <span className="text-xs font-medium text-muted-foreground">Recent Searches</span>
                          </div>
                          <div className="flex flex-wrap gap-2">
                            {recentSearches.map((search) => (
                              <button
                                key={search}
                                onClick={() => handleSearch(search)}
                                className="group flex items-center gap-1.5 rounded-full border bg-muted/30 px-3 py-1.5 text-xs text-muted-foreground transition-colors hover:border-primary/30 hover:bg-primary/5 hover:text-foreground"
                              >
                                <History className="h-3 w-3" />
                                {search}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}

                      <div className="mb-6">
                        <div className="mb-3 flex items-center gap-2 px-1">
                          <TrendingUp className="h-4 w-4 text-muted-foreground" />
                          <span className="text-xs font-medium text-muted-foreground">Popular Searches</span>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {popularSearches.map((search) => (
                            <button
                              key={search}
                              onClick={() => handleSearch(search)}
                              className="group flex items-center gap-1.5 rounded-full border bg-muted/30 px-3 py-1.5 text-xs text-muted-foreground transition-colors hover:border-primary/30 hover:bg-primary/5 hover:text-foreground"
                            >
                              <Sparkles className="h-3 w-3" />
                              {search}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <div className="mb-3 flex items-center gap-2 px-1">
                          <Package className="h-4 w-4 text-muted-foreground" />
                          <span className="text-xs font-medium text-muted-foreground">Popular Products</span>
                        </div>
                        <div className="grid gap-2 sm:grid-cols-2">
                          {suggestedProducts.map((product) => (
                            <button
                              key={product.name}
                              onClick={() => handleSearch(product.name)}
                              className="flex items-center gap-3 rounded-xl border p-3 text-left transition-all hover:border-primary/20 hover:bg-accent/30 hover:shadow-sm"
                            >
                              <div className="h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-gradient-to-br from-primary/10 to-purple-500/10" />
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium truncate">{product.name}</p>
                                <div className="mt-0.5 flex items-center gap-2">
                                  <span className="text-xs font-semibold">{product.price}</span>
                                  <span className="text-[10px] text-muted-foreground">
                                    ★ {product.rating}
                                  </span>
                                </div>
                              </div>
                              <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground opacity-0 transition-all group-hover:opacity-100" />
                            </button>
                          ))}
                        </div>
                      </div>
                    </>
                  )}

                  {query && (
                    <>
                      {filteredCategories.length > 0 && (
                        <div className="mb-4">
                          <div className="mb-2 flex items-center gap-2 px-1">
                            <Grid3x3 className="h-4 w-4 text-muted-foreground" />
                            <span className="text-xs font-medium text-muted-foreground">Categories</span>
                          </div>
                          <div className="flex flex-wrap gap-2">
                            {filteredCategories.map((cat, i) => (
                              <button
                                key={cat.name}
                                onClick={() => handleSearch(cat.name)}
                                className={cn(
                                  'group flex items-center gap-1.5 rounded-full border bg-muted/30 px-3 py-1.5 text-xs text-muted-foreground transition-colors hover:border-primary/30 hover:bg-primary/5 hover:text-foreground',
                                  selectedIndex === i && 'border-primary/30 bg-primary/5 text-foreground'
                                )}
                              >
                                {cat.name}
                                <Badge variant="secondary" className="ml-1 px-1 py-0 text-[10px]">
                                  {cat.count}
                                </Badge>
                              </button>
                            ))}
                          </div>
                        </div>
                      )}

                      {filteredProducts.length > 0 && (
                        <div>
                          <div className="mb-2 flex items-center gap-2 px-1">
                            <Package className="h-4 w-4 text-muted-foreground" />
                            <span className="text-xs font-medium text-muted-foreground">Products</span>
                          </div>
                          <div className="grid gap-2 sm:grid-cols-2">
                            {filteredProducts.map((product, i) => {
                              const idx = filteredCategories.length + i;
                              return (
                                <button
                                  key={product.name}
                                  onClick={() => handleSearch(product.name)}
                                  className={cn(
                                    'flex items-center gap-3 rounded-xl border p-3 text-left transition-all hover:border-primary/20 hover:bg-accent/30 hover:shadow-sm',
                                    selectedIndex === idx && 'border-primary/20 bg-accent/30 shadow-sm'
                                  )}
                                >
                                  <div className="h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-gradient-to-br from-primary/10 to-purple-500/10" />
                                  <div className="flex-1 min-w-0">
                                    <p className="text-sm font-medium truncate">{product.name}</p>
                                    <div className="mt-0.5 flex items-center gap-2">
                                      <span className="text-xs font-semibold">{product.price}</span>
                                      <span className="text-[10px] text-muted-foreground">
                                        ★ {product.rating}
                                      </span>
                                    </div>
                                  </div>
                                  <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground opacity-0 transition-all group-hover:opacity-100" />
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {query && !hasSuggestions && (
                        <div className="py-12 text-center">
                          <Search className="mx-auto mb-3 h-8 w-8 text-muted-foreground/30" />
                          <p className="text-sm text-muted-foreground">
                            No results found for &quot;{query}&quot;
                          </p>
                          <Button
                            variant="link"
                            size="sm"
                            onClick={() => handleSearch(query)}
                            className="mt-1"
                          >
                            Search for &quot;{query}&quot; instead
                          </Button>
                        </div>
                      )}
                    </>
                  )}
                </div>

                <div className="hidden border-t px-5 py-2.5 sm:block">
                  <div className="flex items-center gap-4 text-[11px] text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <kbd className="rounded border bg-muted px-1.5 py-0.5 text-[10px] font-medium">↑↓</kbd>
                      Navigate
                    </span>
                    <span className="flex items-center gap-1">
                      <kbd className="rounded border bg-muted px-1.5 py-0.5 text-[10px] font-medium">↵</kbd>
                      Search
                    </span>
                    <span className="flex items-center gap-1">
                      <kbd className="rounded border bg-muted px-1.5 py-0.5 text-[10px] font-medium">Esc</kbd>
                      Close
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
