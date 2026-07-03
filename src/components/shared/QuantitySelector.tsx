'use client';

import { motion } from 'framer-motion';
import { Minus, Plus } from 'lucide-react';
import { cn } from '@/utils';
import { MAX_QUANTITY } from '@/constants';

interface QuantitySelectorProps {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  disabled?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const sizeConfig = {
  sm: { button: 'h-7 w-7', text: 'w-8 text-sm', icon: 'h-3 w-3' },
  md: { button: 'h-9 w-9', text: 'w-10 text-sm', icon: 'h-4 w-4' },
  lg: { button: 'h-11 w-11', text: 'w-12 text-base', icon: 'h-5 w-5' },
};

export function QuantitySelector({
  value,
  onChange,
  min = 1,
  max = MAX_QUANTITY,
  disabled = false,
  size = 'md',
  className,
}: QuantitySelectorProps) {
  const config = sizeConfig[size];
  const isAtMin = value <= min;
  const isAtMax = value >= max;

  return (
    <div
      className={cn(
        'inline-flex items-center rounded-lg border bg-background',
        disabled && 'opacity-50',
        className
      )}
    >
      <motion.button
        whileTap={{ scale: 0.9 }}
        type="button"
        disabled={isAtMin || disabled}
        onClick={() => onChange(value - 1)}
        className={cn(
          'flex items-center justify-center rounded-l-lg text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground disabled:pointer-events-none disabled:opacity-40',
          config.button
        )}
        aria-label="Decrease quantity"
      >
        <Minus className={config.icon} />
      </motion.button>

      <input
        type="number"
        value={value}
        onChange={(e) => {
          const parsed = parseInt(e.target.value, 10);
          if (!isNaN(parsed)) {
            onChange(Math.max(min, Math.min(max, parsed)));
          }
        }}
        disabled={disabled}
        className={cn(
          'border-x bg-transparent text-center font-medium text-foreground [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none focus:outline-none',
          config.text
        )}
        min={min}
        max={max}
        aria-label="Quantity"
      />

      <motion.button
        whileTap={{ scale: 0.9 }}
        type="button"
        disabled={isAtMax || disabled}
        onClick={() => onChange(value + 1)}
        className={cn(
          'flex items-center justify-center rounded-r-lg text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground disabled:pointer-events-none disabled:opacity-40',
          config.button
        )}
        aria-label="Increase quantity"
      >
        <Plus className={config.icon} />
      </motion.button>
    </div>
  );
}
