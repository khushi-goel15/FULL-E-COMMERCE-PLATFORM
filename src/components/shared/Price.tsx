'use client';

import { cn, formatPrice, calculateDiscount } from '@/utils';

interface PriceProps {
  price: number;
  compareAtPrice?: number;
  currency?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showDiscount?: boolean;
  className?: string;
}

const priceSizeMap = {
  sm: 'text-sm',
  md: 'text-base',
  lg: 'text-xl',
  xl: 'text-3xl',
};

const compareSizeMap = {
  sm: 'text-xs',
  md: 'text-sm',
  lg: 'text-base',
  xl: 'text-lg',
};

const discountSizeMap = {
  sm: 'text-[10px] px-1',
  md: 'text-xs px-1.5',
  lg: 'text-sm px-2',
  xl: 'text-sm px-2.5',
};

export function Price({
  price,
  compareAtPrice,
  currency = 'USD',
  size = 'md',
  showDiscount = true,
  className,
}: PriceProps) {
  const discount = compareAtPrice ? calculateDiscount(price, compareAtPrice) : 0;
  const hasDiscount = discount > 0;

  return (
    <div className={cn('inline-flex items-baseline gap-2', className)}>
      <span
        className={cn(
          'font-bold text-foreground tracking-tight',
          priceSizeMap[size],
          hasDiscount && 'text-destructive'
        )}
      >
        {formatPrice(price, currency)}
      </span>

      {hasDiscount && compareAtPrice && (
        <>
          <span
            className={cn(
              'text-muted-foreground/60 line-through',
              compareSizeMap[size]
            )}
          >
            {formatPrice(compareAtPrice, currency)}
          </span>

          {showDiscount && (
            <span
              className={cn(
                'inline-flex items-center rounded-full bg-destructive/10 font-semibold text-destructive',
                discountSizeMap[size]
              )}
            >
              -{discount}%
            </span>
          )}
        </>
      )}
    </div>
  );
}
