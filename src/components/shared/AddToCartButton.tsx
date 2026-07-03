'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingBag, Check } from 'lucide-react';
import { cn } from '@/utils';
import { Button } from '@/components/ui/button';
import { useCartStore } from '@/store/cart-store';
import type { Product, ProductVariant } from '@/types';

interface AddToCartButtonProps {
  product: Product;
  variant?: ProductVariant;
  quantity?: number;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const sizeMap = {
  sm: 'h-9 text-xs px-3 gap-1.5',
  md: 'h-10 text-sm px-4 gap-2',
  lg: 'h-12 text-base px-6 gap-2',
  xl: 'h-14 text-lg px-8 gap-3',
};

export function AddToCartButton({
  product,
  variant: selectedVariant,
  quantity = 1,
  size = 'md',
  className,
}: AddToCartButtonProps) {
  const [isAdded, setIsAdded] = useState(false);
  const [showBadge, setShowBadge] = useState(false);
  const addItem = useCartStore((state) => state.addItem);

  const handleClick = () => {
    addItem(product, selectedVariant, quantity);
    setIsAdded(true);
    setShowBadge(true);

    setTimeout(() => {
      setIsAdded(false);
    }, 1500);

    setTimeout(() => {
      setShowBadge(false);
    }, 2000);
  };

  const isOutOfStock = product.stock <= 0;

  return (
    <div className="relative">
      <Button
        onClick={handleClick}
        disabled={isOutOfStock || isAdded}
        size={size === 'xl' ? 'xl' : size === 'lg' ? 'lg' : size === 'sm' ? 'sm' : 'default'}
        className={cn(
          'group relative w-full overflow-hidden',
          isAdded && 'bg-emerald-600 hover:bg-emerald-600',
          className
        )}
      >
        <AnimatePresence mode="wait">
          {isAdded ? (
            <motion.span
              key="check"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="flex items-center gap-2"
            >
              <Check className="h-4 w-4" />
              Added to Cart
            </motion.span>
          ) : (
            <motion.span
              key="add"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="flex items-center gap-2"
            >
              <ShoppingBag className="h-4 w-4 transition-transform group-hover:scale-110" />
              {isOutOfStock ? 'Out of Stock' : 'Add to Cart'}
            </motion.span>
          )}
        </AnimatePresence>
      </Button>

      <AnimatePresence>
        {showBadge && (
          <motion.span
            key="badge"
            initial={{ opacity: 1, y: 0, scale: 1 }}
            animate={{ opacity: 0, y: -40, scale: 1.5 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
            className="pointer-events-none absolute right-0 top-0 flex h-6 w-6 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground"
          >
            +{quantity}
          </motion.span>
        )}
      </AnimatePresence>
    </div>
  );
}
