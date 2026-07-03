'use client';

import { motion } from 'framer-motion';
import { Clock, AlertTriangle } from 'lucide-react';
import { cn } from '@/utils';
import { useCountdown } from '@/hooks';

interface FlashSaleTimerProps {
  endDate: string;
  label?: string;
  size?: 'sm' | 'md' | 'lg';
  showIcon?: boolean;
  className?: string;
}

const sizeConfig = {
  sm: { box: 'h-8 min-w-8', text: 'text-xs', label: 'text-[10px]', gap: 'gap-1', container: 'p-2' },
  md: { box: 'h-10 min-w-10', text: 'text-sm font-semibold', label: 'text-[10px]', gap: 'gap-2', container: 'p-3' },
  lg: { box: 'h-14 min-w-14', text: 'text-xl font-bold', label: 'text-xs', gap: 'gap-3', container: 'p-4' },
};

export function FlashSaleTimer({
  endDate,
  label = 'Ends in',
  size = 'md',
  showIcon = true,
  className,
}: FlashSaleTimerProps) {
  const { days, hours, minutes, seconds, isExpired } = useCountdown(endDate);
  const config = sizeConfig[size];

  const totalHoursLeft = days * 24 + hours;
  const isUrgent = totalHoursLeft < 1 && !isExpired;

  if (isExpired) {
    return (
      <div className={cn('inline-flex items-center gap-1.5 rounded-lg bg-destructive/10 px-3 py-1.5 text-sm text-destructive', className)}>
        <Clock className="h-4 w-4" />
        Sale Ended
      </div>
    );
  }

  const segments = [
    { value: days, label: 'Days' },
    { value: hours, label: 'Hrs' },
    { value: minutes, label: 'Min' },
    { value: seconds, label: 'Sec' },
  ];

  return (
    <div className={cn('space-y-1.5', className)}>
      <div className={cn('flex items-center gap-1.5', isUrgent ? 'text-destructive' : 'text-muted-foreground')}>
        {showIcon && (
          isUrgent ? (
            <AlertTriangle className={cn('animate-pulse', size === 'sm' ? 'h-3 w-3' : size === 'lg' ? 'h-5 w-5' : 'h-4 w-4')} />
          ) : (
            <Clock className={size === 'sm' ? 'h-3 w-3' : size === 'lg' ? 'h-5 w-5' : 'h-4 w-4'} />
          )
        )}
        <span className={cn('font-medium', isUrgent && 'font-semibold', config.text)}>
          {isUrgent ? 'Ending soon!' : label}
        </span>
      </div>

      <div className={cn('flex', config.gap)}>
        {segments.map((segment, idx) => (
          <div key={segment.label} className="flex items-center">
            <div className={cn(
              'flex flex-col items-center justify-center rounded-lg bg-muted',
              isUrgent && 'bg-destructive/10',
              config.box,
              config.container
            )}>
              <motion.span
                key={`${segment.label}-${segment.value}`}
                initial={{ y: -10, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                className={cn('tabular-nums leading-none', config.text, isUrgent && 'text-destructive')}
              >
                {String(segment.value).padStart(2, '0')}
              </motion.span>
              <span className={cn('leading-none text-muted-foreground', config.label)}>
                {segment.label}
              </span>
            </div>
            {idx < segments.length - 1 && (
              <span className={cn('px-1 font-bold text-muted-foreground', config.text)}>:</span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
