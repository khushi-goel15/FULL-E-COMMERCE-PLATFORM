'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { GitCompareArrows, GitCompare, Check, Plus } from 'lucide-react';
import { cn } from '@/utils';
import { Button } from '@/components/ui/button';
import { useLocalStorage } from '@/hooks';

interface CompareButtonProps {
  productId: string;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'icon' | 'button';
  className?: string;
}

const buttonSizeMap = { sm: 'sm' as const, md: 'default' as const, lg: 'lg' as const };

const MAX_COMPARE_ITEMS = 4;

export function CompareButton({
  productId,
  size = 'md',
  variant = 'icon',
  className,
}: CompareButtonProps) {
  const [compareIds, setCompareIds] = useLocalStorage<string[]>('novacommerce-compare', []);
  const isInCompare = compareIds.includes(productId);
  const [justAdded, setJustAdded] = useState(false);

  useEffect(() => {
    if (justAdded) {
      const timer = setTimeout(() => setJustAdded(false), 1200);
      return () => clearTimeout(timer);
    }
  }, [justAdded]);

  const handleToggle = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (isInCompare) {
      setCompareIds((prev) => prev.filter((id) => id !== productId));
    } else {
      if (compareIds.length >= MAX_COMPARE_ITEMS) return;
      setCompareIds((prev) => [...prev, productId]);
      setJustAdded(true);
    }
  };

  const isFull = compareIds.length >= MAX_COMPARE_ITEMS && !isInCompare;

  if (variant === 'icon') {
    return (
      <div className="relative">
        <motion.button
          whileTap={{ scale: 0.85 }}
          type="button"
          onClick={handleToggle}
          disabled={isFull}
          className={cn(
            'relative inline-flex items-center justify-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
            size === 'sm' && 'h-8 w-8',
            size === 'md' && 'h-10 w-10',
            size === 'lg' && 'h-12 w-12',
            isInCompare
              ? 'bg-primary/10 text-primary'
              : 'bg-background/80 text-muted-foreground hover:text-primary',
            isFull && 'cursor-not-allowed opacity-40',
            className
          )}
          aria-label={isInCompare ? 'Remove from compare' : 'Add to compare'}
        >
          {justAdded ? (
            <Check className={cn(size === 'sm' ? 'h-3.5 w-3.5' : size === 'lg' ? 'h-5 w-5' : 'h-4 w-4')} />
          ) : (
            <GitCompareArrows className={cn(size === 'sm' ? 'h-3.5 w-3.5' : size === 'lg' ? 'h-5 w-5' : 'h-4 w-4')} />
          )}
        </motion.button>

        {compareIds.length > 0 && (
          <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-foreground">
            {compareIds.length}
          </span>
        )}
      </div>
    );
  }

  return (
    <Button
      variant="outline"
      size={buttonSizeMap[size] || size}
      onClick={handleToggle}
      disabled={isFull}
      className={cn('group gap-2', isInCompare && 'border-primary text-primary', className)}
    >
      {justAdded ? (
        <Check className="h-4 w-4" />
      ) : isInCompare ? (
        <GitCompare className="h-4 w-4" />
      ) : (
        <GitCompareArrows className="h-4 w-4" />
      )}
      {isInCompare ? 'Remove from Compare' : 'Compare'}
      {compareIds.length > 0 && (
        <span className="ml-1 rounded-full bg-muted px-1.5 text-xs tabular-nums">
          {compareIds.length}/{MAX_COMPARE_ITEMS}
        </span>
      )}
    </Button>
  );
}
