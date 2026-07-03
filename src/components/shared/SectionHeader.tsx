'use client';

import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/utils';
import { Button } from '@/components/ui/button';

interface SectionHeaderProps {
  title: string;
  subtitle?: string;
  href?: string;
  actionLabel?: string;
  count?: number;
  className?: string;
  align?: 'left' | 'center';
}

export function SectionHeader({
  title,
  subtitle,
  href,
  actionLabel = 'View All',
  count,
  className,
  align = 'left',
}: SectionHeaderProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-50px' }}
      transition={{ duration: 0.5, ease: [0.25, 0.1, 0.25, 1] as const }}
      className={cn(
        'mb-8 flex flex-col gap-2',
        align === 'center' && 'items-center text-center',
        className
      )}
    >
      <div className={cn('flex items-end justify-between gap-4', align === 'center' && 'flex-col items-center')}>
        <div className={cn('space-y-1', align === 'center' && 'text-center')}>
          <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            {title}
          </h2>
          {subtitle && (
            <p className="max-w-2xl text-muted-foreground">{subtitle}</p>
          )}
        </div>

        <div className="flex items-center gap-3">
          {count !== undefined && (
            <span className="text-sm text-muted-foreground">
              {count} item{count !== 1 ? 's' : ''}
            </span>
          )}

          {href && (
            <Button variant="ghost" size="sm" asChild>
              <Link href={href} className="group gap-1">
                {actionLabel}
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </Button>
          )}
        </div>
      </div>
    </motion.div>
  );
}
