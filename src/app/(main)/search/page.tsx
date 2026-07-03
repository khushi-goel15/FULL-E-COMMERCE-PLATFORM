'use client';

import { useState, useEffect, useCallback, useMemo, useRef, Suspense } from 'react';
import { useSearchParams, useRouter, usePathname } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search, X, TrendingUp, Clock, ArrowRight,
  Grid3X3, List, Filter, RotateCcw, Star
} from 'lucide-react';
import { useDebounce, useMediaQuery, useLocalStorage } from '@/hooks';
import { api } from '@/services/api';
import type { SearchFilters, SortOption } from '@/types';
import { SORT_OPTIONS } from '@/constants';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger, SheetClose
} from '@/components/ui/sheet';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue
} from '@/components/ui/select';
import { ProductCard, ProductCardSkeleton } from '@/components/shared/ProductCard';
import { LoadingGrid } from '@/components/shared/LoadingGrid';
import { EmptyState } from '@/components/shared/EmptyState';
import { ErrorState } from '@/components/shared/ErrorState';
import { cn, formatPrice } from '@/utils';

const PRICE_RANGE_MIN = 0;
const PRICE_RANGE_MAX = 3000;

const POPULAR_SEARCHES = [
  'Wireless Earbuds', 'Laptop', 'Sneakers', 'Hoodie',
  'Smartwatch', 'Backpack', 'Serum', 'Yoga Mat',
];

const RATING_OPTIONS = [
  { value: 4, label: '4★ & above' },
  { value: 3, label: '3★ & above' },
  { value: 2, label: '2★ & above' },
  { value: 1, label: '1★ & above' },
];

const DISCOUNT_OPTIONS = [
  { value: 10, label: '10% or more' },
  { value: 20, label: '20% or more' },
  { value: 30, label: '30% or more' },
  { value: 50, label: '50% or more' },
  { value: 70, label: '70% or more' },
];

const AVAILABILITY_OPTIONS = [
  { value: 'in_stock' as const, label: 'In Stock' },
  { value: 'out_of_stock' as const, label: 'Out of Stock' },
];

const KNOWN_COLORS = [
  { name: 'Black', hex: '#000000' },
  { name: 'White', hex: '#ffffff' },
  { name: 'Silver', hex: '#c0c0c0' },
  { name: 'Gray', hex: '#808080' },
  { name: 'Red', hex: '#dc143c' },
  { name: 'Blue', hex: '#0000ff' },
  { name: 'Green', hex: '#228b22' },
  { name: 'Navy', hex: '#000080' },
  { name: 'Brown', hex: '#654321' },
  { name: 'Camel', hex: '#c19a6b' },
  { name: 'Gold', hex: '#ffd700' },
  { name: 'Cream', hex: '#fffdd0' },
  { name: 'Pink', hex: '#ffc0cb' },
  { name: 'Purple', hex: '#800080' },
  { name: 'Teal', hex: '#008080' },
  { name: 'Orange', hex: '#ffa500' },
];

const KNOWN_SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL', '4XL', '5XL', '6', '7', '8', '9', '10', '11', '12', '13', '14', '15', '16'];

function FilterSection({
  title,
  defaultOpen = true,
  children,
}: {
  title: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
}) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <div className="border-b border-border pb-4">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="flex w-full items-center justify-between py-2 text-sm font-semibold text-foreground"
      >
        {title}
        <svg
          className={cn('h-4 w-4 text-muted-foreground transition-transform duration-200', isOpen && 'rotate-180')}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>
      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            key="content"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: 'easeInOut' }}
            className="overflow-hidden"
          >
            <div className="pt-2">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function CategoryFilter({
  categories,
  selected,
  onChange,
}: {
  categories: { id: string; name: string; slug: string; productCount?: number }[];
  selected?: string;
  onChange: (val?: string) => void;
}) {
  return (
    <div className="space-y-1">
      <button
        type="button"
        onClick={() => onChange(undefined)}
        className={cn(
          'flex w-full items-center justify-between rounded-lg px-2 py-1.5 text-sm transition-colors hover:bg-accent',
          !selected ? 'font-medium text-foreground' : 'text-muted-foreground'
        )}
      >
        All Categories
      </button>
      {categories.map((cat) => (
        <button
          key={cat.id}
          type="button"
          onClick={() => onChange(cat.slug)}
          className={cn(
            'flex w-full items-center justify-between rounded-lg px-2 py-1.5 text-sm transition-colors hover:bg-accent',
            selected === cat.slug ? 'font-medium text-foreground' : 'text-muted-foreground'
          )}
        >
          <span>{cat.name}</span>
          {cat.productCount !== undefined && (
            <span className="text-xs text-muted-foreground/60">({cat.productCount})</span>
          )}
        </button>
      ))}
    </div>
  );
}

function BrandFilter({
  brands,
  selected,
  onChange,
}: {
  brands: { id: string; name: string; slug: string; productCount?: number }[];
  selected?: string;
  onChange: (val?: string) => void;
}) {
  const [search, setSearch] = useState('');
  const [showAll, setShowAll] = useState(false);

  const filtered = useMemo(
    () => brands.filter((b) => b.name.toLowerCase().includes(search.toLowerCase())),
    [brands, search]
  );

  const displayed = showAll ? filtered : filtered.slice(0, 6);

  return (
    <div className="space-y-2">
      <div className="relative">
        <Search className="absolute left-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search brands..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="h-8 pl-7 text-sm"
        />
      </div>
      <div className="space-y-1">
        {displayed.map((brand) => (
          <button
            key={brand.id}
            type="button"
            onClick={() => onChange(selected === brand.slug ? undefined : brand.slug)}
            className={cn(
              'flex w-full items-center justify-between rounded-lg px-2 py-1.5 text-sm transition-colors hover:bg-accent',
              selected === brand.slug ? 'font-medium text-foreground' : 'text-muted-foreground'
            )}
          >
            <span>{brand.name}</span>
            {brand.productCount !== undefined && (
              <span className="text-xs text-muted-foreground/60">({brand.productCount})</span>
            )}
          </button>
        ))}
      </div>
      {filtered.length > 6 && (
        <button
          type="button"
          onClick={() => setShowAll(!showAll)}
          className="text-xs font-medium text-primary hover:underline"
        >
          {showAll ? 'Show less' : `Show ${filtered.length - 6} more`}
        </button>
      )}
    </div>
  );
}

function PriceRangeFilter({
  minPrice,
  maxPrice,
  onChange,
}: {
  minPrice?: number;
  maxPrice?: number;
  onChange: (min?: number, max?: number) => void;
}) {
  const [localMin, setLocalMin] = useState(minPrice ?? PRICE_RANGE_MIN);
  const [localMax, setLocalMax] = useState(maxPrice ?? PRICE_RANGE_MAX);
  const debouncedMin = useDebounce(localMin, 400);
  const debouncedMax = useDebounce(localMax, 400);

  useEffect(() => {
    onChange(
      debouncedMin !== PRICE_RANGE_MIN ? debouncedMin : undefined,
      debouncedMax !== PRICE_RANGE_MAX ? debouncedMax : undefined
    );
  }, [debouncedMin, debouncedMax]);

  useEffect(() => {
    setLocalMin(minPrice ?? PRICE_RANGE_MIN);
    setLocalMax(maxPrice ?? PRICE_RANGE_MAX);
  }, [minPrice, maxPrice]);

  return (
    <div className="space-y-3">
      <Slider
        min={PRICE_RANGE_MIN}
        max={PRICE_RANGE_MAX}
        step={10}
        value={[localMin, localMax]}
        onValueChange={([min, max]) => {
          setLocalMin(min);
          setLocalMax(max);
        }}
      />
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <span className="absolute left-2 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">$</span>
          <Input
            type="number"
            value={localMin}
            onChange={(e) => setLocalMin(Math.max(PRICE_RANGE_MIN, Number(e.target.value)))}
            className="h-8 pl-5 text-sm"
            min={PRICE_RANGE_MIN}
          />
        </div>
        <span className="text-xs text-muted-foreground">to</span>
        <div className="relative flex-1">
          <span className="absolute left-2 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">$</span>
          <Input
            type="number"
            value={localMax}
            onChange={(e) => setLocalMax(Math.min(PRICE_RANGE_MAX, Number(e.target.value)))}
            className="h-8 pl-5 text-sm"
            max={PRICE_RANGE_MAX}
          />
        </div>
      </div>
    </div>
  );
}

function ColorFilter({
  selected,
  onChange,
}: {
  selected: string[];
  onChange: (colors: string[]) => void;
}) {
  const toggle = (name: string) => {
    onChange(
      selected.includes(name)
        ? selected.filter((c) => c !== name)
        : [...selected, name]
    );
  };

  return (
    <div className="grid grid-cols-5 gap-2">
      {KNOWN_COLORS.map((color) => {
        const isSelected = selected.includes(color.name);
        return (
          <button
            key={color.name}
            type="button"
            onClick={() => toggle(color.name)}
            className={cn(
              'flex aspect-square items-center justify-center rounded-full transition-all',
              isSelected && 'ring-2 ring-foreground ring-offset-2'
            )}
            title={color.name}
            aria-label={color.name}
          >
            <span
              className="flex h-6 w-6 rounded-full border border-black/10"
              style={{ backgroundColor: color.hex }}
            >
              {isSelected && (
                <span className="m-auto flex h-full w-full items-center justify-center">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-3 w-3"
                    style={{
                      color:
                        color.hex === '#000000' || color.hex === '#000080' || color.hex === '#191970'
                          ? '#fff'
                          : '#000',
                    }}
                  >
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                </span>
              )}
            </span>
          </button>
        );
      })}
    </div>
  );
}

function SizeFilter({
  selected,
  onChange,
}: {
  selected: string[];
  onChange: (sizes: string[]) => void;
}) {
  const toggle = (size: string) => {
    onChange(
      selected.includes(size)
        ? selected.filter((s) => s !== size)
        : [...selected, size]
    );
  };

  return (
    <div className="flex flex-wrap gap-1.5">
      {KNOWN_SIZES.map((size) => {
        const isSelected = selected.includes(size);
        return (
          <button
            key={size}
            type="button"
            onClick={() => toggle(size)}
            className={cn(
              'flex h-8 min-w-[2.5rem] items-center justify-center rounded-lg border px-2 text-xs font-medium transition-all',
              isSelected
                ? 'border-foreground bg-foreground text-background'
                : 'border-input bg-background text-muted-foreground hover:border-foreground/40 hover:text-foreground'
            )}
          >
            {size}
          </button>
        );
      })}
    </div>
  );
}

function RatingFilter({
  selected,
  onChange,
}: {
  selected?: number;
  onChange: (rating?: number) => void;
}) {
  return (
    <div className="space-y-1">
      {RATING_OPTIONS.map((option) => (
        <button
          key={option.value}
          type="button"
          onClick={() => onChange(selected === option.value ? undefined : option.value)}
          className={cn(
            'flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-sm transition-colors hover:bg-accent',
            selected === option.value ? 'font-medium text-foreground' : 'text-muted-foreground'
          )}
        >
          <Star
            className={cn(
              'h-4 w-4',
              selected === option.value ? 'fill-amber-400 text-amber-400' : 'text-muted-foreground/30'
            )}
          />
          <span>{option.label}</span>
        </button>
      ))}
    </div>
  );
}

function AvailabilityFilter({
  selected,
  onChange,
}: {
  selected?: 'in_stock' | 'out_of_stock';
  onChange: (val?: 'in_stock' | 'out_of_stock') => void;
}) {
  return (
    <div className="space-y-2">
      {AVAILABILITY_OPTIONS.map((option) => (
        <div key={option.value} className="flex items-center gap-2">
          <Checkbox
            id={`search-avail-${option.value}`}
            checked={selected === option.value}
            onCheckedChange={() =>
              onChange(selected === option.value ? undefined : option.value)
            }
          />
          <Label htmlFor={`search-avail-${option.value}`} className="text-sm font-normal text-muted-foreground cursor-pointer">
            {option.label}
          </Label>
        </div>
      ))}
    </div>
  );
}

function DiscountFilter({
  selected,
  onChange,
}: {
  selected?: number;
  onChange: (val?: number) => void;
}) {
  return (
    <div className="space-y-2">
      {DISCOUNT_OPTIONS.map((option) => (
        <div key={option.value} className="flex items-center gap-2">
          <Checkbox
            id={`search-discount-${option.value}`}
            checked={selected === option.value}
            onCheckedChange={() =>
              onChange(selected === option.value ? undefined : option.value)
            }
          />
          <Label htmlFor={`search-discount-${option.value}`} className="text-sm font-normal text-muted-foreground cursor-pointer">
            {option.label}
          </Label>
        </div>
      ))}
    </div>
  );
}

function FiltersContent({
  categories,
  brands,
  filters,
  onFilterChange,
  onClear,
  onApply,
  showApply = true,
}: {
  categories: { id: string; name: string; slug: string; productCount?: number }[];
  brands: { id: string; name: string; slug: string; productCount?: number }[];
  filters: Partial<SearchFilters>;
  onFilterChange: (update: Partial<SearchFilters>) => void;
  onClear: () => void;
  onApply?: () => void;
  showApply?: boolean;
}) {
  return (
    <div className="space-y-1">
      <FilterSection title="Category">
        <CategoryFilter
          categories={categories}
          selected={filters.category}
          onChange={(val) => onFilterChange({ category: val })}
        />
      </FilterSection>
      <FilterSection title="Brand">
        <BrandFilter
          brands={brands}
          selected={filters.brand}
          onChange={(val) => onFilterChange({ brand: val })}
        />
      </FilterSection>
      <FilterSection title="Price Range">
        <PriceRangeFilter
          minPrice={filters.minPrice}
          maxPrice={filters.maxPrice}
          onChange={(min, max) => onFilterChange({ minPrice: min, maxPrice: max })}
        />
      </FilterSection>
      <FilterSection title="Color">
        <ColorFilter
          selected={filters.colors ?? []}
          onChange={(colors) => onFilterChange({ colors })}
        />
      </FilterSection>
      <FilterSection title="Size">
        <SizeFilter
          selected={filters.sizes ?? []}
          onChange={(sizes) => onFilterChange({ sizes })}
        />
      </FilterSection>
      <FilterSection title="Rating">
        <RatingFilter
          selected={filters.rating}
          onChange={(rating) => onFilterChange({ rating })}
        />
      </FilterSection>
      <FilterSection title="Availability">
        <AvailabilityFilter
          selected={filters.availability as 'in_stock' | 'out_of_stock' | undefined}
          onChange={(val) => onFilterChange({ availability: val })}
        />
      </FilterSection>
      <FilterSection title="Discount">
        <DiscountFilter
          selected={filters.discount}
          onChange={(val) => onFilterChange({ discount: val })}
        />
      </FilterSection>
      <div className="flex items-center gap-2 pt-4">
        <Button variant="default" className="flex-1" onClick={onApply}>
          Apply Filters
        </Button>
        <Button variant="outline" size="icon" onClick={onClear} title="Clear all filters">
          <RotateCcw className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}

function ActiveFilters({
  filters,
  categories,
  onRemove,
  onClear,
}: {
  filters: Partial<SearchFilters>;
  categories: { id: string; name: string; slug: string }[];
  onRemove: (key: string, value?: string) => void;
  onClear: () => void;
}) {
  const chips: { key: string; label: string; onRemove: () => void }[] = [];

  const categoryName = categories.find((c) => c.slug === filters.category)?.name;
  if (filters.category && categoryName) {
    chips.push({ key: 'category', label: `Category: ${categoryName}`, onRemove: () => onRemove('category') });
  }
  if (filters.brand) {
    chips.push({ key: 'brand', label: `Brand: ${filters.brand}`, onRemove: () => onRemove('brand') });
  }
  if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
    const min = filters.minPrice ?? 0;
    const max = filters.maxPrice ?? Infinity;
    chips.push({ key: 'price', label: `$${min} - $${max === Infinity ? 'Any' : max}`, onRemove: () => onRemove('minPrice') });
  }
  if (filters.rating) {
    chips.push({ key: 'rating', label: `${filters.rating}★ & above`, onRemove: () => onRemove('rating') });
  }
  if (filters.colors && filters.colors.length > 0) {
    filters.colors.forEach((c) => {
      chips.push({ key: `color-${c}`, label: c, onRemove: () => onRemove('colors', c) });
    });
  }
  if (filters.sizes && filters.sizes.length > 0) {
    filters.sizes.forEach((s) => {
      chips.push({ key: `size-${s}`, label: `Size: ${s}`, onRemove: () => onRemove('sizes', s) });
    });
  }
  if (filters.availability) {
    chips.push({
      key: 'availability',
      label: filters.availability === 'in_stock' ? 'In Stock' : 'Out of Stock',
      onRemove: () => onRemove('availability'),
    });
  }
  if (filters.discount) {
    chips.push({ key: 'discount', label: `${filters.discount}%+ off`, onRemove: () => onRemove('discount') });
  }

  if (chips.length === 0) return null;

  return (
    <div className="flex flex-wrap items-center gap-2">
      {chips.map((chip) => (
        <Badge key={chip.key} variant="secondary" className="gap-1 pr-1">
          {chip.label}
          <button
            type="button"
            onClick={chip.onRemove}
            className="ml-0.5 rounded-full p-0.5 transition-colors hover:bg-muted-foreground/20"
            aria-label={`Remove ${chip.label}`}
          >
            <X className="h-3 w-3" />
          </button>
        </Badge>
      ))}
      <button
        type="button"
        onClick={onClear}
        className="text-xs font-medium text-muted-foreground hover:text-foreground"
      >
        Clear All
      </button>
    </div>
  );
}

function SearchContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const isMobile = useMediaQuery('(max-width: 1023px)');
  const inputRef = useRef<HTMLInputElement>(null);

  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [page, setPage] = useState(1);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [localQuery, setLocalQuery] = useState('');
  const [recentSearches, setRecentSearches] = useLocalStorage<string[]>('novacommerce-recent-searches', []);

  const urlQuery = searchParams.get('query') || '';
  const debouncedQuery = useDebounce(localQuery, 400);

  useEffect(() => {
    setLocalQuery(urlQuery);
  }, [urlQuery]);

  useEffect(() => {
    if (debouncedQuery && debouncedQuery !== urlQuery) {
      const params = new URLSearchParams(searchParams.toString());
      params.set('query', debouncedQuery);
      params.delete('sort');
      setPage(1);
      router.push(`${pathname}?${params.toString()}`, { scroll: false });
    }
  }, [debouncedQuery]);

  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.focus();
    }
  }, []);

  const filters: Partial<SearchFilters> = useMemo(() => ({
    query: searchParams.get('query') || undefined,
    category: searchParams.get('category') || undefined,
    brand: searchParams.get('brand') || undefined,
    minPrice: searchParams.get('minPrice') ? Number(searchParams.get('minPrice')) : undefined,
    maxPrice: searchParams.get('maxPrice') ? Number(searchParams.get('maxPrice')) : undefined,
    rating: searchParams.get('rating') ? Number(searchParams.get('rating')) : undefined,
    colors: searchParams.get('colors') ? searchParams.get('colors')!.split(',') : undefined,
    sizes: searchParams.get('sizes') ? searchParams.get('sizes')!.split(',') : undefined,
    sortBy: (searchParams.get('sort') as SortOption) || 'newest',
    availability: (searchParams.get('availability') as 'in_stock' | 'out_of_stock' | undefined) || undefined,
    discount: searchParams.get('discount') ? Number(searchParams.get('discount')) : undefined,
  }), [searchParams]);

  const updateFilters = useCallback(
    (update: Partial<SearchFilters>) => {
      const params = new URLSearchParams(searchParams.toString());
      const merged = { ...filters, ...update };

      Object.entries({
        query: merged.query,
        category: merged.category,
        brand: merged.brand,
        minPrice: merged.minPrice?.toString(),
        maxPrice: merged.maxPrice?.toString(),
        rating: merged.rating?.toString(),
        colors: merged.colors?.join(','),
        sizes: merged.sizes?.join(','),
        sort: merged.sortBy !== 'newest' ? merged.sortBy : undefined,
        availability: merged.availability,
        discount: merged.discount?.toString(),
      }).forEach(([key, val]) => {
        if (val) {
          params.set(key, val);
        } else {
          params.delete(key);
        }
      });

      setPage(1);
      router.push(`${pathname}?${params.toString()}`, { scroll: false });
    },
    [searchParams, filters, pathname, router]
  );

  const removeFilter = useCallback(
    (key: string, value?: string) => {
      const update: Partial<SearchFilters> = {};
      if (key === 'colors' && value && filters.colors) {
        update.colors = filters.colors.filter((c) => c !== value);
      } else if (key === 'sizes' && value && filters.sizes) {
        update.sizes = filters.sizes.filter((s) => s !== value);
      } else if (key === 'minPrice') {
        update.minPrice = undefined;
        update.maxPrice = undefined;
      } else {
        (update as Record<string, undefined>)[key] = undefined;
      }
      updateFilters(update);
    },
    [filters, updateFilters]
  );

  const clearAllFilters = useCallback(() => {
    const params = new URLSearchParams();
    const q = searchParams.get('query');
    if (q) params.set('query', q);
    const sort = searchParams.get('sort');
    if (sort) params.set('sort', sort);
    setPage(1);
    router.push(`${pathname}${params.toString() ? `?${params.toString()}` : ''}`, { scroll: false });
  }, [searchParams, pathname, router]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (localQuery.trim()) {
      setRecentSearches((prev) => {
        const filtered = prev.filter((s) => s.toLowerCase() !== localQuery.toLowerCase());
        return [localQuery, ...filtered].slice(0, 10);
      });
      const params = new URLSearchParams(searchParams.toString());
      params.set('query', localQuery);
      setPage(1);
      router.push(`${pathname}?${params.toString()}`, { scroll: false });
    }
  };

  const handlePopularSearch = (term: string) => {
    setLocalQuery(term);
    setRecentSearches((prev) => {
      const filtered = prev.filter((s) => s.toLowerCase() !== term.toLowerCase());
      return [term, ...filtered].slice(0, 10);
    });
    const params = new URLSearchParams();
    params.set('query', term);
    setPage(1);
    router.push(`${pathname}?${params.toString()}`, { scroll: false });
  };

  const handleRecentSearch = (term: string) => {
    setLocalQuery(term);
    const params = new URLSearchParams();
    params.set('query', term);
    setPage(1);
    router.push(`${pathname}?${params.toString()}`, { scroll: false });
  };

  const clearRecentSearches = () => {
    setRecentSearches([]);
  };

  const removeRecentSearch = (term: string) => {
    setRecentSearches((prev) => prev.filter((s) => s !== term));
  };

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['search-results', filters, page],
    queryFn: () => api.getProducts(filters, page),
    enabled: !!urlQuery,
  });

  const { data: allCategories } = useQuery({
    queryKey: ['categories'],
    queryFn: () => api.getCategories(),
  });

  const { data: allBrands } = useQuery({
    queryKey: ['brands'],
    queryFn: () => api.getBrands(),
  });

  const hasQuery = !!urlQuery;
  const filterCount = [
    filters.category, filters.brand, filters.rating,
    filters.minPrice, filters.maxPrice,
    filters.discount, filters.availability,
    ...(filters.colors ?? []),
    ...(filters.sizes ?? []),
  ].filter(Boolean).length;

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Search</h1>
          <p className="mt-1 text-sm text-muted-foreground">Find what you&apos;re looking for</p>
        </div>

        <form onSubmit={handleSearch} className="relative mb-8">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
            <Input
              ref={inputRef}
              type="text"
              value={localQuery}
              onChange={(e) => setLocalQuery(e.target.value)}
              placeholder="Search products, brands, categories..."
              className="h-14 pl-12 pr-12 text-lg rounded-xl border-2 focus-visible:ring-primary"
            />
            {localQuery && (
              <button
                type="button"
                onClick={() => setLocalQuery('')}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                aria-label="Clear search"
              >
                <X className="h-5 w-5" />
              </button>
            )}
          </div>
        </form>

        {!hasQuery && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-8"
          >
            {recentSearches.length > 0 && (
              <section>
                <div className="mb-3 flex items-center justify-between">
                  <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
                    <Clock className="h-4 w-4" />
                    Recent Searches
                  </div>
                  <button
                    type="button"
                    onClick={clearRecentSearches}
                    className="text-xs text-muted-foreground hover:text-foreground transition-colors"
                  >
                    Clear all
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {recentSearches.map((term) => (
                    <span key={term} className="group inline-flex items-center gap-1.5 rounded-full border bg-background px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:border-foreground/30 hover:text-foreground">
                      <button type="button" onClick={() => handleRecentSearch(term)}>
                        {term}
                      </button>
                      <button
                        type="button"
                        onClick={() => removeRecentSearch(term)}
                        className="opacity-0 group-hover:opacity-100 transition-opacity"
                        aria-label={`Remove ${term}`}
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                </div>
              </section>
            )}

            <section>
              <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-foreground">
                <TrendingUp className="h-4 w-4" />
                Popular Searches
              </div>
              <div className="flex flex-wrap gap-2">
                {POPULAR_SEARCHES.map((term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => handlePopularSearch(term)}
                    className="rounded-full bg-secondary/50 px-4 py-2 text-sm font-medium text-secondary-foreground transition-all hover:bg-secondary hover:shadow-sm"
                  >
                    {term}
                  </button>
                ))}
              </div>
            </section>
          </motion.div>
        )}

        {hasQuery && (
          <>
            <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3">
                {!isLoading && data && (
                  <p className="text-sm text-muted-foreground">
                    {data.total} result{data.total !== 1 ? 's' : ''} for &ldquo;{urlQuery}&rdquo;
                  </p>
                )}
                {isLoading && (
                  <p className="text-sm text-muted-foreground">Searching...</p>
                )}
              </div>
              <div className="flex items-center gap-3">
                <Sheet open={mobileFilterOpen} onOpenChange={setMobileFilterOpen}>
                  <SheetTrigger asChild>
                    <Button variant="outline" size="sm" className="gap-2 lg:hidden">
                      <Filter className="h-4 w-4" />
                      Filters
                      {filterCount > 0 && (
                        <span className="flex h-4 w-4 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground">
                          {filterCount}
                        </span>
                      )}
                    </Button>
                  </SheetTrigger>
                  <SheetContent side="left" className="w-[300px] sm:w-[350px] p-0">
                    <SheetHeader className="px-4 pt-4 pb-2 border-b">
                      <SheetTitle>Filters</SheetTitle>
                    </SheetHeader>
                    <ScrollArea className="h-[calc(100vh-8rem)] px-4 py-4">
                      <FiltersContent
                        categories={allCategories ?? []}
                        brands={allBrands ?? []}
                        filters={filters}
                        onFilterChange={updateFilters}
                        onClear={clearAllFilters}
                        onApply={() => setMobileFilterOpen(false)}
                      />
                    </ScrollArea>
                  </SheetContent>
                </Sheet>

                <div className="hidden sm:flex items-center rounded-lg border bg-background p-0.5">
                  <button
                    type="button"
                    onClick={() => setViewMode('grid')}
                    className={cn(
                      'flex h-8 w-8 items-center justify-center rounded-md transition-colors',
                      viewMode === 'grid' ? 'bg-accent text-accent-foreground' : 'text-muted-foreground hover:text-foreground'
                    )}
                    aria-label="Grid view"
                  >
                    <Grid3X3 className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode('list')}
                    className={cn(
                      'flex h-8 w-8 items-center justify-center rounded-md transition-colors',
                      viewMode === 'list' ? 'bg-accent text-accent-foreground' : 'text-muted-foreground hover:text-foreground'
                    )}
                    aria-label="List view"
                  >
                    <List className="h-4 w-4" />
                  </button>
                </div>

                <Select
                  value={filters.sortBy ?? 'newest'}
                  onValueChange={(val: SortOption) => updateFilters({ sortBy: val })}
                >
                  <SelectTrigger className="h-9 w-[160px] text-sm">
                    <SelectValue placeholder="Sort by" />
                  </SelectTrigger>
                  <SelectContent>
                    {SORT_OPTIONS.map((opt) => (
                      <SelectItem key={opt.value} value={opt.value}>
                        {opt.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {filterCount > 0 && (
              <div className="mb-4">
                <ActiveFilters
                  filters={filters}
                  categories={allCategories ?? []}
                  onRemove={removeFilter}
                  onClear={clearAllFilters}
                />
              </div>
            )}

            <div className="flex gap-8">
              <aside className="hidden lg:block w-64 shrink-0">
                <div className="sticky top-24">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-sm font-semibold text-foreground">Filters</h2>
                    {filterCount > 0 && (
                      <button
                        type="button"
                        onClick={clearAllFilters}
                        className="text-xs text-primary hover:underline"
                      >
                        Clear all
                      </button>
                    )}
                  </div>
                  <FiltersContent
                    categories={allCategories ?? []}
                    brands={allBrands ?? []}
                    filters={filters}
                    onFilterChange={updateFilters}
                    onClear={clearAllFilters}
                  />
                </div>
              </aside>

              <div className="flex-1 min-w-0">
                {isLoading && !data && (
                  <LoadingGrid columns={4} count={8} variant={viewMode} />
                )}

                {isError && !isLoading && (
                  <ErrorState
                    title="Search failed"
                    message="We couldn't complete your search. Please try again."
                    onRetry={() => refetch()}
                  />
                )}

                {!isLoading && !isError && data && data.data.length === 0 && (
                  <EmptyState
                    icon={<Search className="h-10 w-10 text-muted-foreground/60" />}
                    title="No results found"
                    description={`We couldn't find any matches for "${urlQuery}". Try adjusting your search or filters.`}
                    actionLabel="Clear Filters"
                    onAction={clearAllFilters}
                  />
                )}

                {!isLoading && !isError && data && data.data.length > 0 && (
                  <>
                    <div
                      className={cn(
                        viewMode === 'list'
                          ? 'flex flex-col gap-4'
                          : 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6'
                      )}
                    >
                      {data.data.map((product, index) => (
                        <ProductCard
                          key={product.id}
                          product={product}
                          variant={viewMode === 'list' ? 'list' : 'grid'}
                          index={index}
                        />
                      ))}
                    </div>

                    {data.page < data.totalPages && (
                      <div className="mt-8 flex justify-center">
                        <Button
                          variant="outline"
                          size="lg"
                          onClick={() => setPage((p) => p + 1)}
                          className="min-w-[200px] gap-2"
                        >
                          Load More Results
                          <svg
                            className="h-4 w-4"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <polyline points="6 9 12 15 18 9" />
                          </svg>
                        </Button>
                      </div>
                    )}

                    {data.total > 12 && (
                      <p className="mt-4 text-center text-xs text-muted-foreground">
                        Showing {data.data.length} of {data.total} results
                      </p>
                    )}
                  </>
                )}

                {isLoading && data && (
                  <div className="mt-8 flex justify-center">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                      Loading more...
                    </div>
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    }>
      <SearchContent />
    </Suspense>
  );
}
