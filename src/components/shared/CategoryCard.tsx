'use client';

import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { cn } from '@/utils';
import { PRODUCT_PLACEHOLDER_IMAGE } from '@/constants';
import type { Category } from '@/types';

interface CategoryCardProps {
  category: Category;
  index?: number;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const sizeMap = {
  sm: 'h-32',
  md: 'h-48',
  lg: 'h-64',
};

const textSizeMap = {
  sm: 'text-base',
  md: 'text-xl',
  lg: 'text-2xl',
};

const countSizeMap = {
  sm: 'text-xs',
  md: 'text-sm',
  lg: 'text-sm',
};

export function CategoryCard({ category, index = 0, size = 'md', className }: CategoryCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-50px' }}
      transition={{
        duration: 0.5,
        delay: index * 0.1,
        ease: [0.25, 0.1, 0.25, 1] as const,
      }}
    >
      <Link
        href={`/products?category=${category.slug}`}
        className={cn(
          'group relative flex items-end overflow-hidden rounded-xl transition-shadow duration-300 hover:shadow-lg',
          sizeMap[size],
          className
        )}
      >
        <Image
          src={category.image || PRODUCT_PLACEHOLDER_IMAGE}
          alt={category.name}
          fill
          className="object-cover transition-transform duration-500 group-hover:scale-110"
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
        />

        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />

        <div className="relative z-10 flex w-full items-end justify-between p-4 sm:p-6">
          <div>
            <h3 className={cn('font-bold text-white', textSizeMap[size])}>
              {category.name}
            </h3>
            {category.productCount !== undefined && (
              <p className={cn('text-white/70', countSizeMap[size])}>
                {category.productCount} product{category.productCount !== 1 ? 's' : ''}
              </p>
            )}
          </div>

          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/20 text-white opacity-0 backdrop-blur-sm transition-all group-hover:opacity-100 group-hover:bg-white/30">
            <ArrowRight className="h-4 w-4" />
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
