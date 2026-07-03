'use client';

import Image from 'next/image';
import { motion } from 'framer-motion';
import { ThumbsUp, BadgeCheck } from 'lucide-react';
import { cn, formatRelativeDate } from '@/utils';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { RatingStars } from '@/components/shared/RatingStars';
import type { Review } from '@/types';

interface ReviewCardProps {
  review: Review;
  index?: number;
  className?: string;
}

export function ReviewCard({ review, index = 0, className }: ReviewCardProps) {
  const userInitials = `${review.user.firstName.charAt(0)}${review.user.lastName.charAt(0)}`;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-30px' }}
      transition={{
        duration: 0.4,
        delay: index * 0.05,
        ease: [0.25, 0.1, 0.25, 1] as const,
      }}
      className={cn('rounded-xl border bg-card p-5 transition-shadow hover:shadow-sm', className)}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <Avatar className="h-10 w-10">
            <AvatarImage src={review.user.avatar} alt={`${review.user.firstName} ${review.user.lastName}`} />
            <AvatarFallback>{userInitials}</AvatarFallback>
          </Avatar>

          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-medium text-foreground">
                {review.user.firstName} {review.user.lastName}
              </span>
              {review.isVerifiedPurchase && (
                <BadgeCheck className="h-4 w-4 text-emerald-500" aria-label="Verified purchase" />
              )}
            </div>
            <RatingStars rating={review.rating} size="sm" />
          </div>
        </div>

        <time className="shrink-0 text-xs text-muted-foreground">
          {formatRelativeDate(review.createdAt)}
        </time>
      </div>

      {review.title && (
        <h4 className="mt-3 font-semibold text-foreground">{review.title}</h4>
      )}

      <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{review.content}</p>

      {review.images && review.images.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-2">
          {review.images.map((imgUrl, idx) => (
            <div
              key={idx}
              className="relative h-16 w-16 overflow-hidden rounded-lg border"
            >
              <Image
                src={imgUrl}
                alt={`Review image ${idx + 1}`}
                fill
                className="object-cover"
                sizes="64px"
              />
            </div>
          ))}
        </div>
      )}

      <div className="mt-4 flex items-center gap-1.5 text-xs text-muted-foreground">
        <ThumbsUp className="h-3.5 w-3.5" />
        <span>{review.helpfulCount} found helpful</span>
      </div>
    </motion.div>
  );
}
