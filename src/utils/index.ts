import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { format, formatDistanceToNow, parseISO } from 'date-fns';
import type { CartItem } from '@/types';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatPrice(price: number, currency = 'USD'): string {
  if (!Number.isFinite(price) || price < 0) {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
    }).format(0);
  }

  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(price);
}

export function formatDiscount(discount: number): string {
  if (!Number.isFinite(discount) || discount < 0) {
    return '0%';
  }

  const clamped = Math.min(Math.round(discount), 100);
  return `-${clamped}%`;
}

export function formatDate(date: string | Date, formatStr = 'MMM d, yyyy'): string {
  if (!date) {
    return '';
  }

  try {
    const dateObj = typeof date === 'string' ? parseISO(date) : date;

    if (isNaN(dateObj.getTime())) {
      return '';
    }

    return format(dateObj, formatStr);
  } catch {
    return '';
  }
}

export function formatRelativeDate(date: string | Date): string {
  if (!date) {
    return '';
  }

  try {
    const dateObj = typeof date === 'string' ? parseISO(date) : date;

    if (isNaN(dateObj.getTime())) {
      return '';
    }

    return formatDistanceToNow(dateObj, { addSuffix: true });
  } catch {
    return '';
  }
}

export function formatCurrency(amount: number, currency = 'USD'): string {
  return formatPrice(amount, currency);
}

export function slugify(text: string): string {
  if (!text) {
    return '';
  }

  return text
    .toString()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/[\s_]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function truncate(text: string, length: number): string {
  if (!text) {
    return '';
  }

  if (length < 1) {
    return '';
  }

  if (text.length <= length) {
    return text;
  }

  const truncated = text.slice(0, length).trimEnd();
  const lastSpace = truncated.lastIndexOf(' ');

  if (lastSpace > length * 0.8) {
    return truncated.slice(0, lastSpace) + '...';
  }

  return truncated + '...';
}

export function generateId(): string {
  const timestamp = Date.now().toString(36);
  const randomPart = Math.random().toString(36).substring(2, 10);
  const randomPart2 = Math.random().toString(36).substring(2, 6);
  return `${timestamp}-${randomPart}${randomPart2}`;
}

export function getInitials(firstName: string, lastName: string): string {
  const first = firstName?.trim().charAt(0).toUpperCase() ?? '';
  const last = lastName?.trim().charAt(0).toUpperCase() ?? '';

  if (!first && !last) {
    return '?';
  }

  return `${first}${last}`;
}

export function calculateDiscount(price: number, compareAtPrice: number): number {
  if (
    !Number.isFinite(price) ||
    !Number.isFinite(compareAtPrice) ||
    price <= 0 ||
    compareAtPrice <= 0 ||
    price >= compareAtPrice
  ) {
    return 0;
  }

  const discount = ((compareAtPrice - price) / compareAtPrice) * 100;
  return Math.round(discount);
}

export function isInStock(stock: number): boolean {
  return Number.isFinite(stock) && stock > 0;
}

export function getCartTotal(items: CartItem[]): number {
  if (!items || items.length === 0) {
    return 0;
  }

  return items.reduce((total, item) => {
    const itemPrice = item.variant?.price ?? item.product.price;

    if (!Number.isFinite(itemPrice) || !Number.isFinite(item.quantity)) {
      return total;
    }

    return total + itemPrice * item.quantity;
  }, 0);
}

export function getCartCount(items: CartItem[]): number {
  if (!items || items.length === 0) {
    return 0;
  }

  return items.reduce((count, item) => {
    if (!Number.isFinite(item.quantity)) {
      return count;
    }

    return count + item.quantity;
  }, 0);
}

export function debounce<T extends (...args: Parameters<T>) => ReturnType<T>>(
  fn: T,
  delay: number
): (...args: Parameters<T>) => void {
  let timeoutId: ReturnType<typeof setTimeout> | null = null;

  return (...args: Parameters<T>) => {
    if (timeoutId !== null) {
      clearTimeout(timeoutId);
    }

    timeoutId = setTimeout(() => {
      fn(...args);
      timeoutId = null;
    }, delay);
  };
}

export function throttle<T extends (...args: Parameters<T>) => ReturnType<T>>(
  fn: T,
  delay: number
): (...args: Parameters<T>) => void {
  let lastCall = 0;
  let timeoutId: ReturnType<typeof setTimeout> | null = null;

  return (...args: Parameters<T>) => {
    const now = Date.now();
    const elapsed = now - lastCall;

    if (elapsed >= delay) {
      lastCall = now;
      fn(...args);
    } else if (timeoutId === null) {
      timeoutId = setTimeout(() => {
        lastCall = Date.now();
        fn(...args);
        timeoutId = null;
      }, delay - elapsed);
    }
  };
}

export function wait(ms: number): Promise<void> {
  if (!Number.isFinite(ms) || ms < 0) {
    return Promise.resolve();
  }

  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function randomBetween(min: number, max: number): number {
  if (!Number.isFinite(min) || !Number.isFinite(max)) {
    return 0;
  }

  const actualMin = Math.min(min, max);
  const actualMax = Math.max(min, max);

  return Math.floor(Math.random() * (actualMax - actualMin + 1)) + actualMin;
}

export function shuffleArray<T>(array: T[]): T[] {
  if (!array || array.length === 0) {
    return [];
  }

  const shuffled = [...array];

  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const temp = shuffled[i];
    shuffled[i] = shuffled[j];
    shuffled[j] = temp;
  }

  return shuffled;
}

export function groupBy<T>(array: T[], key: keyof T): Record<string, T[]> {
  if (!array || !key) {
    return {};
  }

  return array.reduce(
    (result, item) => {
      const groupKey = String(item[key]);

      if (!result[groupKey]) {
        result[groupKey] = [];
      }

      result[groupKey].push(item);

      return result;
    },
    {} as Record<string, T[]>
  );
}

export function isValidEmail(email: string): boolean {
  if (!email || typeof email !== 'string') {
    return false;
  }

  const trimmed = email.trim();

  if (trimmed.length > 254) {
    return false;
  }

  const emailRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;

  return emailRegex.test(trimmed);
}

export function getTimeRemaining(endDate: string): {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
} {
  const fallback = { days: 0, hours: 0, minutes: 0, seconds: 0 };

  if (!endDate) {
    return fallback;
  }

  try {
    const end = typeof endDate === 'string' ? parseISO(endDate) : endDate;

    if (isNaN(end.getTime())) {
      return fallback;
    }

    const total = end.getTime() - Date.now();

    if (total <= 0) {
      return fallback;
    }

    const seconds = Math.floor((total / 1000) % 60);
    const minutes = Math.floor((total / 1000 / 60) % 60);
    const hours = Math.floor((total / (1000 * 60 * 60)) % 24);
    const days = Math.floor(total / (1000 * 60 * 60 * 24));

    return { days, hours, minutes, seconds };
  } catch {
    return fallback;
  }
}
