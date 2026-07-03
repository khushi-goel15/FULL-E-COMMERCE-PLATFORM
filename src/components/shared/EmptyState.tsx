'use client';

import { motion } from 'framer-motion';
import { PackageOpen } from 'lucide-react';
import { cn } from '@/utils';
import { Button } from '@/components/ui/button';

interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
  actionHref?: string;
  className?: string;
}

export function EmptyState({
  icon,
  title,
  description,
  actionLabel,
  onAction,
  actionHref,
  className,
}: EmptyStateProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.25, 0.1, 0.25, 1] as const }}
      className={cn(
        'flex flex-col items-center justify-center py-16 text-center',
        className
      )}
    >
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ delay: 0.2, type: 'spring' as const, stiffness: 200, damping: 15 }}
        className="mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-muted"
      >
        {icon || <PackageOpen className="h-10 w-10 text-muted-foreground/60" />}
      </motion.div>

      <h3 className="mb-2 text-xl font-semibold text-foreground">{title}</h3>

      {description && (
        <p className="mb-8 max-w-sm text-muted-foreground">{description}</p>
      )}

      {actionLabel && (onAction || actionHref) && (
        <Button
          onClick={onAction}
          asChild={!!actionHref}
          variant="default"
          size="lg"
          className="group"
        >
          {actionHref ? (
            <a href={actionHref}>{actionLabel}</a>
          ) : (
            actionLabel
          )}
        </Button>
      )}
    </motion.div>
  );
}
