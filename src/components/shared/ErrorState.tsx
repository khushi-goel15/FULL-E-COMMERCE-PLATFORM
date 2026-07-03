'use client';

import { motion } from 'framer-motion';
import { AlertCircle, RefreshCw } from 'lucide-react';
import { cn } from '@/utils';
import { Button } from '@/components/ui/button';

interface ErrorStateProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
  retryLabel?: string;
  className?: string;
}

export function ErrorState({
  title = 'Something went wrong',
  message = 'An unexpected error occurred. Please try again.',
  onRetry,
  retryLabel = 'Try Again',
  className,
}: ErrorStateProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4, ease: [0.25, 0.1, 0.25, 1] as const }}
      className={cn(
        'flex flex-col items-center justify-center py-16 text-center',
        className
      )}
    >
      <motion.div
        initial={{ rotate: -10 }}
        animate={{ rotate: 0 }}
        transition={{ type: 'spring' as const, stiffness: 200, damping: 10 }}
        className="mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-destructive/10"
      >
        <AlertCircle className="h-10 w-10 text-destructive" />
      </motion.div>

      <h3 className="mb-2 text-xl font-semibold text-foreground">{title}</h3>

      <p className="mb-8 max-w-md text-muted-foreground">{message}</p>

      {onRetry && (
        <Button
          onClick={onRetry}
          variant="default"
          size="lg"
          className="group gap-2"
        >
          <RefreshCw className="h-4 w-4 transition-transform group-hover:rotate-180" />
          {retryLabel}
        </Button>
      )}
    </motion.div>
  );
}
