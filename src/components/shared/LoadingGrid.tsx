'use client';

import { cn } from '@/utils';
import { Skeleton } from '@/components/ui/skeleton';

interface LoadingGridProps {
  columns?: number;
  count?: number;
  variant?: 'grid' | 'list';
  className?: string;
}

export function LoadingGrid({
  columns = 4,
  count = 8,
  variant = 'grid',
  className,
}: LoadingGridProps) {
  const gridCols = {
    1: 'grid-cols-1',
    2: 'grid-cols-2',
    3: 'grid-cols-1 sm:grid-cols-2 md:grid-cols-3',
    4: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4',
    5: 'grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5',
    6: 'grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-6',
  };

  return (
    <div
      className={cn(
        'grid gap-6',
        variant === 'list' ? 'grid-cols-1' : gridCols[Math.min(columns, 6) as keyof typeof gridCols] || gridCols[4],
        className
      )}
    >
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className={cn(
            'overflow-hidden rounded-xl border bg-card',
            variant === 'list' && 'flex gap-4'
          )}
        >
          <Skeleton
            className={cn(
              variant === 'list' ? 'h-40 w-40 shrink-0' : 'aspect-square w-full'
            )}
          />
          <div className={cn('space-y-3 p-4', variant === 'list' && 'flex-1')}>
            <Skeleton className="h-3 w-16" />
            <Skeleton className="h-5 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
            <div className="flex gap-1">
              <Skeleton className="h-3 w-4" />
              <Skeleton className="h-3 w-4" />
              <Skeleton className="h-3 w-4" />
              <Skeleton className="h-3 w-4" />
              <Skeleton className="h-3 w-4" />
            </div>
            <div className="flex items-center gap-2">
              <Skeleton className="h-6 w-20" />
              <Skeleton className="h-4 w-16" />
            </div>
            <Skeleton className="h-10 w-full" />
          </div>
        </div>
      ))}
    </div>
  );
}
