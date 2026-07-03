'use client';

import { motion } from 'framer-motion';
import { cn } from '@/utils';

interface ColorSwatchProps {
  colors: { name: string; hex: string; available?: boolean }[];
  selectedColor?: string;
  onSelect: (color: string) => void;
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
  className?: string;
}

const sizeMap = {
  sm: 'h-6 w-6',
  md: 'h-8 w-8',
  lg: 'h-10 w-10',
};

const ringSizeMap = {
  sm: 'h-7 w-7',
  md: 'h-9 w-9',
  lg: 'h-11 w-11',
};

const checkSizeMap = {
  sm: 'h-3 w-3',
  md: 'h-4 w-4',
  lg: 'h-5 w-5',
};

export function ColorSwatch({
  colors,
  selectedColor,
  onSelect,
  size = 'md',
  showLabel = false,
  className,
}: ColorSwatchProps) {
  return (
    <div className={cn('flex flex-wrap gap-2', className)}>
      {colors.map((color) => {
        const isSelected = selectedColor === color.name;
        const isAvailable = color.available ?? true;

        return (
          <motion.button
            key={color.name}
            whileTap={{ scale: 0.9 }}
            type="button"
            disabled={!isAvailable}
            onClick={() => onSelect(color.name)}
            className={cn(
              'relative flex items-center justify-center rounded-full transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
              isSelected && 'ring-2 ring-foreground ring-offset-2',
              !isAvailable && 'cursor-not-allowed opacity-40'
            )}
            title={color.name}
            aria-label={`${color.name}${isAvailable ? '' : ' (out of stock)'}`}
            aria-pressed={isSelected}
          >
            <div className={cn('relative rounded-full', sizeMap[size])}>
              <div
                className={cn(
                  'h-full w-full rounded-full border border-black/10'
                )}
                style={{ backgroundColor: color.hex }}
              />
              {!isAvailable && (
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="h-px w-full rotate-45 bg-muted-foreground/60" />
                  <div className="h-px w-full -rotate-45 bg-muted-foreground/60 absolute" />
                </div>
              )}
              {isSelected && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="absolute inset-0 flex items-center justify-center"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="white"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className={checkSizeMap[size]}
                    style={{
                      filter: 'drop-shadow(0 1px 1px rgba(0,0,0,0.3))',
                    }}
                  >
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                </motion.div>
              )}
            </div>
          </motion.button>
        );
      })}

      {showLabel && selectedColor && (
        <span className="flex items-center text-sm text-muted-foreground">
          {selectedColor}
        </span>
      )}
    </div>
  );
}
