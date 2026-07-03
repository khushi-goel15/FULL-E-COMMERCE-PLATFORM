'use client';

import { cn } from '@/utils';
import { Star, StarHalf } from 'lucide-react';
import { useState } from 'react';

interface RatingStarsProps {
  rating: number;
  maxRating?: number;
  size?: 'sm' | 'md' | 'lg';
  showValue?: boolean;
  reviewCount?: number;
  interactive?: boolean;
  onChange?: (rating: number) => void;
  className?: string;
}

const sizeMap = { sm: 'h-3 w-3', md: 'h-4 w-4', lg: 'h-5 w-5' };
const textSizeMap = { sm: 'text-xs', md: 'text-sm', lg: 'text-base' };

export function RatingStars({
  rating,
  maxRating = 5,
  size = 'md',
  showValue = false,
  reviewCount,
  interactive = false,
  onChange,
  className,
}: RatingStarsProps) {
  const [hoveredRating, setHoveredRating] = useState<number | null>(null);
  const displayRating = interactive && hoveredRating !== null ? hoveredRating : rating;

  const stars = Array.from({ length: maxRating }, (_, i) => {
    const starValue = i + 1;
    const fill = displayRating >= starValue ? 'full' : displayRating >= starValue - 0.5 ? 'half' : 'empty';

    return { starValue, fill };
  });

  return (
    <div className={cn('inline-flex items-center gap-1', className)}>
      <div className="flex items-center">
        {stars.map(({ starValue, fill }) => (
          <button
            key={starValue}
            type="button"
            disabled={!interactive}
            onMouseEnter={() => interactive && setHoveredRating(starValue)}
            onMouseLeave={() => interactive && setHoveredRating(null)}
            onClick={() => interactive && onChange?.(starValue)}
            className={cn(
              'relative',
              interactive ? 'cursor-pointer' : 'cursor-default',
              interactive && 'transition-transform hover:scale-110'
            )}
            aria-label={`${starValue} star${starValue !== 1 ? 's' : ''}`}
          >
            {fill === 'half' ? (
              <span className="relative inline-block">
                <Star className={cn(sizeMap[size], 'text-muted-foreground/30')} fill="currentColor" />
                <span className="absolute inset-0 overflow-hidden w-1/2">
                  <Star className={cn(sizeMap[size], 'text-amber-400')} fill="currentColor" />
                </span>
              </span>
            ) : (
              <Star
                className={cn(
                  sizeMap[size],
                  fill === 'full' ? 'text-amber-400' : 'text-muted-foreground/30'
                )}
                fill={fill === 'full' ? 'currentColor' : 'none'}
              />
            )}
          </button>
        ))}
      </div>

      {showValue && (
        <span className={cn('font-medium text-foreground', textSizeMap[size])}>
          {rating.toFixed(1)}
        </span>
      )}

      {reviewCount !== undefined && (
        <span className={cn('text-muted-foreground', textSizeMap[size])}>
          ({reviewCount})
        </span>
      )}
    </div>
  );
}
