'use client';

import { motion } from 'framer-motion';
import { Heart } from 'lucide-react';
import { cn } from '@/utils';
import { useWishlistStore } from '@/store/wishlist-store';
import type { Product } from '@/types';

interface WishlistButtonProps {
  product: Product;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'icon' | 'button' | 'icon-outline';
  className?: string;
}

const sizeMap = {
  sm: { icon: 'h-4 w-4', button: 'h-8 w-8' },
  md: { icon: 'h-5 w-5', button: 'h-10 w-10' },
  lg: { icon: 'h-6 w-6', button: 'h-12 w-12' },
};

export function WishlistButton({
  product,
  size = 'md',
  variant = 'icon',
  className,
}: WishlistButtonProps) {
  const { isInWishlist, toggleItem } = useWishlistStore();
  const inWishlist = isInWishlist(product.id);

  const config = sizeMap[size];

  return (
    <motion.button
      whileTap={{ scale: 0.85 }}
      type="button"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggleItem(product);
      }}
      className={cn(
        'inline-flex items-center justify-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
        variant === 'icon' &&
          cn(config.button, inWishlist ? 'bg-destructive/10 text-destructive' : 'bg-background/80 text-muted-foreground hover:text-destructive'),
        variant === 'icon-outline' &&
          cn('border', config.button, inWishlist ? 'border-destructive/30 bg-destructive/10 text-destructive' : 'border-input bg-background text-muted-foreground hover:border-destructive/30 hover:text-destructive'),
        variant === 'button' &&
          cn('gap-2 rounded-lg px-4 text-sm font-medium', inWishlist ? 'bg-destructive text-destructive-foreground' : 'bg-secondary text-secondary-foreground hover:bg-destructive/10 hover:text-destructive'),
        className
      )}
      aria-label={inWishlist ? 'Remove from wishlist' : 'Add to wishlist'}
    >
      <motion.div
        animate={inWishlist ? { scale: [1, 1.3, 1] } : { scale: 1 }}
        transition={{ duration: 0.3 }}
      >
        <Heart
          className={cn(config.icon, 'transition-colors')}
          fill={inWishlist ? 'currentColor' : 'none'}
        />
      </motion.div>

      {variant === 'button' && (inWishlist ? 'Remove from Wishlist' : 'Add to Wishlist')}
    </motion.button>
  );
}
