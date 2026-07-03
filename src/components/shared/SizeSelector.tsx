'use client';

import { motion } from 'framer-motion';
import { cn } from '@/utils';

interface SizeOption {
  label: string;
  value: string;
  available?: boolean;
}

interface SizeSelectorProps {
  sizes: SizeOption[];
  selectedSize?: string;
  onSelect: (size: string) => void;
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
  className?: string;
}

const buttonSizeMap = {
  sm: 'h-8 min-w-8 text-xs',
  md: 'h-10 min-w-10 text-sm',
  lg: 'h-12 min-w-12 text-base',
};

export function SizeSelector({
  sizes,
  selectedSize,
  onSelect,
  size = 'md',
  showLabel = false,
  className,
}: SizeSelectorProps) {
  return (
    <div className={cn('space-y-2', className)}>
      {showLabel && selectedSize && (
        <p className="text-sm text-muted-foreground">
          Selected: <span className="font-medium text-foreground">{selectedSize}</span>
        </p>
      )}

      <div className="flex flex-wrap gap-2">
        {sizes.map((option) => {
          const isSelected = selectedSize === option.value;
          const isAvailable = option.available ?? true;

          return (
            <motion.button
              key={option.value}
              whileTap={{ scale: 0.93 }}
              type="button"
              disabled={!isAvailable}
              onClick={() => onSelect(option.value)}
              className={cn(
                'inline-flex items-center justify-center rounded-lg border px-3 font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
                buttonSizeMap[size],
                isSelected
                  ? 'border-foreground bg-foreground text-background'
                  : 'border-input bg-background text-foreground hover:border-foreground/40 hover:bg-accent/5',
                !isAvailable && 'cursor-not-allowed border-dashed border-muted-foreground/30 text-muted-foreground/40 line-through opacity-50'
              )}
              aria-label={`Size ${option.label}${isAvailable ? '' : ' (out of stock)'}`}
              aria-pressed={isSelected}
            >
              {option.label}
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
