'use client';

import { useState } from 'react';
import { useParams } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ShoppingBag, Check, Truck, ShieldCheck, RotateCcw,
  MessageSquare, Plus
} from 'lucide-react';
import { api } from '@/services/api';
import type { Product, Review, ProductVariant } from '@/types';
import { FREE_SHIPPING_THRESHOLD } from '@/constants';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue
} from '@/components/ui/select';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogClose
} from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/skeleton';
import { cn, formatPrice, formatRelativeDate, calculateDiscount } from '@/utils';
import { useMediaQuery } from '@/hooks';
import { useCartStore } from '@/store/cart-store';
import { ImageGallery } from '@/components/shared/ImageGallery';
import { QuantitySelector } from '@/components/shared/QuantitySelector';
import { RatingStars } from '@/components/shared/RatingStars';
import { Breadcrumb } from '@/components/shared/Breadcrumb';
import { ReviewCard } from '@/components/shared/ReviewCard';
import { ProductCard } from '@/components/shared/ProductCard';
import { WishlistButton } from '@/components/shared/WishlistButton';
import { CompareButton } from '@/components/shared/CompareButton';
import { ShareButton } from '@/components/shared/ShareButton';
import { AddToCartButton } from '@/components/shared/AddToCartButton';
import { ErrorState } from '@/components/shared/ErrorState';
import { SectionHeader } from '@/components/shared/SectionHeader';
import { ScrollReveal } from '@/components/shared/ScrollReveal';

function ProductSkeleton() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      <Skeleton className="mb-6 h-4 w-64" />
      <div className="grid gap-8 lg:grid-cols-2">
        <Skeleton className="aspect-square w-full rounded-xl" />
        <div className="space-y-4">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-8 w-3/4" />
          <Skeleton className="h-5 w-32" />
          <Skeleton className="h-10 w-48" />
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-20 w-full" />
        </div>
      </div>
    </div>
  );
}

function StickyPurchaseCard({
  product,
  selectedVariant,
  quantity,
  onQuantityChange,
}: {
  product: Product;
  selectedVariant?: ProductVariant;
  quantity: number;
  onQuantityChange: (q: number) => void;
}) {
  const addItem = useCartStore((state) => state.addItem);
  const [isAdded, setIsAdded] = useState(false);

  const handleAdd = () => {
    addItem(product, selectedVariant, quantity);
    setIsAdded(true);
    setTimeout(() => setIsAdded(false), 1500);
  };

  const effectivePrice = selectedVariant?.price ?? product.price;

  return (
    <motion.div
      initial={{ y: 100 }}
      animate={{ y: 0 }}
      className="fixed inset-x-0 bottom-0 z-40 border-t bg-background/95 backdrop-blur-sm lg:hidden"
    >
      <div className="flex items-center gap-3 px-4 py-3">
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-foreground truncate">{product.name}</p>
          <div className="flex items-baseline gap-1.5">
            <span className="text-lg font-bold text-foreground">{formatPrice(effectivePrice, product.currency)}</span>
            {product.compareAtPrice && product.compareAtPrice > effectivePrice && (
              <span className="text-xs text-muted-foreground line-through">
                {formatPrice(product.compareAtPrice, product.currency)}
              </span>
            )}
          </div>
        </div>
        <QuantitySelector value={quantity} onChange={onQuantityChange} size="sm" />
        <Button
          size="sm"
          className="h-10 shrink-0 gap-1.5"
          onClick={handleAdd}
          disabled={product.stock <= 0 || isAdded}
        >
          {isAdded ? (
            <Check className="h-4 w-4" />
          ) : (
            <ShoppingBag className="h-4 w-4" />
          )}
          {isAdded ? 'Added' : 'Add to Cart'}
        </Button>
      </div>
    </motion.div>
  );
}

function RatingBreakdown({ reviews }: { reviews: Review[] }) {
  const total = reviews.length;
  const distribution = [0, 0, 0, 0, 0];
  reviews.forEach((r) => {
    if (r.rating >= 1 && r.rating <= 5) distribution[5 - r.rating]++;
  });

  const average = total > 0 ? reviews.reduce((s, r) => s + r.rating, 0) / total : 0;

  return (
    <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
      <div className="flex flex-col items-center gap-1 text-center">
        <span className="text-5xl font-bold text-foreground">{average.toFixed(1)}</span>
        <RatingStars rating={average} size="lg" />
        <p className="text-sm text-muted-foreground">{total} review{total !== 1 ? 's' : ''}</p>
      </div>
      <div className="flex-1 space-y-1.5">
        {distribution.map((count, i) => {
          const star = 5 - i;
          const pct = total > 0 ? (count / total) * 100 : 0;
          return (
            <div key={star} className="flex items-center gap-2 text-sm">
              <span className="w-8 text-right text-muted-foreground">{star}★</span>
              <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full rounded-full bg-amber-400 transition-all"
                  style={{ width: `${pct}%` }}
                />
              </div>
              <span className="w-10 text-right text-xs text-muted-foreground">{Math.round(pct)}%</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function ReviewsSection({
  productId,
  reviews,
  isLoading,
}: {
  productId: string;
  reviews: Review[];
  isLoading: boolean;
}) {
  const [sort, setSort] = useState<string>('newest');
  const [visibleCount, setVisibleCount] = useState(5);
  const [reviewModalOpen, setReviewModalOpen] = useState(false);

  const sorted = [...reviews].sort((a, b) => {
    switch (sort) {
      case 'highest': return b.rating - a.rating;
      case 'lowest': return a.rating - b.rating;
      case 'helpful': return b.helpfulCount - a.helpfulCount;
      default: return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    }
  });

  const visible = sorted.slice(0, visibleCount);
  const hasMore = visibleCount < sorted.length;

  return (
    <div className="space-y-8">
      <RatingBreakdown reviews={reviews} />

      <Separator />

      <div className="flex items-center justify-between gap-4">
        <h3 className="text-lg font-semibold text-foreground">
          Reviews ({reviews.length})
        </h3>
        <div className="flex items-center gap-3">
          <Select value={sort} onValueChange={setSort}>
            <SelectTrigger className="h-9 w-[150px] text-sm">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="newest">Most Recent</SelectItem>
              <SelectItem value="highest">Highest Rated</SelectItem>
              <SelectItem value="lowest">Lowest Rated</SelectItem>
              <SelectItem value="helpful">Most Helpful</SelectItem>
            </SelectContent>
          </Select>
          <Dialog open={reviewModalOpen} onOpenChange={setReviewModalOpen}>
            <DialogTrigger asChild>
              <Button size="sm">Write a Review</Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px]">
              <DialogHeader>
                <DialogTitle>Write a Review</DialogTitle>
              </DialogHeader>
              <ReviewForm productId={productId} onSuccess={() => setReviewModalOpen(false)} />
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="rounded-xl border bg-card p-5">
              <div className="flex items-center gap-3">
                <Skeleton className="h-10 w-10 rounded-full" />
                <div className="space-y-1">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-3 w-24" />
                </div>
              </div>
              <Skeleton className="mt-3 h-4 w-3/4" />
              <Skeleton className="mt-2 h-16 w-full" />
            </div>
          ))}
        </div>
      ) : visible.length > 0 ? (
        <div className="space-y-4">
          {visible.map((review, index) => (
            <ReviewCard key={review.id} review={review} index={index} />
          ))}
          {hasMore && (
            <div className="flex justify-center pt-2">
              <Button variant="outline" onClick={() => setVisibleCount((c) => c + 5)}>
                Load More Reviews
              </Button>
            </div>
          )}
        </div>
      ) : (
        <div className="flex flex-col items-center gap-3 py-12 text-center">
          <MessageSquare className="h-10 w-10 text-muted-foreground/40" />
          <p className="text-muted-foreground">No reviews yet. Be the first to review!</p>
        </div>
      )}
    </div>
  );
}

function ReviewForm({
  productId,
  onSuccess,
}: {
  productId: string;
  onSuccess: () => void;
}) {
  const [rating, setRating] = useState(0);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (rating === 0 || !content.trim()) return;
    setSubmitting(true);
    try {
      await api.addReview({
        user: { id: 'user-1', firstName: 'You', lastName: '', avatar: '' },
        productId,
        rating,
        title,
        content,
        images: [],
        isVerifiedPurchase: false,
        helpfulCount: 0,
      });
      onSuccess();
    } catch {
      /* empty */
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label>Rating</Label>
        <RatingStars
          rating={rating}
          interactive
          onChange={setRating}
          size="lg"
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="review-title">Title</Label>
        <Input
          id="review-title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Summary of your review"
        />
      </div>
      <div className="space-y-2">
              <Label htmlFor="review-content">Review</Label>
              <textarea
                id="review-content"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Tell others about your experience..."
                rows={4}
                required
                className="flex min-h-[80px] w-full rounded-lg border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              />
      </div>
      <div className="space-y-2">
        <Label>Images (optional)</Label>
        <div className="flex items-center gap-3 rounded-lg border border-dashed p-4">
          <Button type="button" variant="outline" size="sm" disabled>
            Upload Images
          </Button>
          <span className="text-xs text-muted-foreground">Coming soon</span>
        </div>
      </div>
      <div className="flex justify-end gap-2 pt-2">
        <DialogClose asChild>
          <Button type="button" variant="outline">Cancel</Button>
        </DialogClose>
        <Button type="submit" disabled={rating === 0 || !content.trim() || submitting}>
          {submitting ? 'Submitting...' : 'Submit Review'}
        </Button>
      </div>
    </form>
  );
}

function QASection() {
  return (
    <div className="flex flex-col items-center gap-4 py-12 text-center">
      <MessageSquare className="h-10 w-10 text-muted-foreground/40" />
      <div>
        <h3 className="text-lg font-semibold text-foreground">Questions & Answers</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          Have a question about this product? Ask the community.
        </p>
      </div>
      <Button variant="outline" disabled>
        Ask a Question
      </Button>
      <p className="text-xs text-muted-foreground">Q&A coming soon</p>
    </div>
  );
}

function FrequentlyBoughtTogether({
  product,
}: {
  product: Product;
}) {
  const { data: together, isLoading } = useQuery({
    queryKey: ['frequently-bought-together', product.id],
    queryFn: () => api.getFrequentlyBoughtTogether(product.id),
  });

  const addItem = useCartStore((state) => state.addItem);
  const [added, setAdded] = useState(false);

  if (!together || together.length === 0) return null;

  const totalPrice = [product, ...together].reduce((sum, p) => sum + p.price, 0);

  const handleAddAll = () => {
    addItem(product);
    together.forEach((p) => addItem(p));
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  return (
    <ScrollReveal>
      <SectionHeader title="Frequently Bought Together" />
      <div className="flex items-center gap-4 overflow-x-auto pb-4">
        <div className="flex items-center gap-4 shrink-0">
          <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg border bg-muted">
            {product.images[0] && (
              <Image
                src={product.images[0].url}
                alt={product.images[0].alt}
                fill
                className="object-cover"
                sizes="80px"
              />
            )}
          </div>
          {together.map((p) => (
            <div key={p.id} className="flex items-center gap-4">
              <Plus className="h-4 w-4 shrink-0 text-muted-foreground" />
              <Link href={`/products/${p.slug}`}>
                <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg border bg-muted transition-opacity hover:opacity-80">
                  {p.images[0] && (
                    <Image
                      src={p.images[0].url}
                      alt={p.images[0].alt}
                      fill
                      className="object-cover"
                      sizes="80px"
                    />
                  )}
                </div>
              </Link>
            </div>
          ))}
        </div>
      </div>
      <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm text-muted-foreground">
            Total price: <span className="font-semibold text-foreground">{formatPrice(totalPrice, product.currency)}</span>
          </p>
          <p className="text-xs text-muted-foreground">
            {product.name} + {together.map((p) => p.name).join(', ')}
          </p>
        </div>
        <Button onClick={handleAddAll} disabled={added} className="gap-2 shrink-0">
          {added ? (
            <Check className="h-4 w-4" />
          ) : (
            <ShoppingBag className="h-4 w-4" />
          )}
          {added ? 'Added All to Cart' : 'Add All to Cart'}
        </Button>
      </div>
    </ScrollReveal>
  );
}

function RelatedProducts({ product }: { product: Product }) {
  const { data: related, isLoading } = useQuery({
    queryKey: ['related-products', product.id],
    queryFn: () => api.getRelatedProducts(product.id),
  });

  if (!related || related.length === 0) return null;

  return (
    <ScrollReveal>
      <SectionHeader title="Related Products" href={`/products?category=${product.category.slug}`} />
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {related.map((p, i) => (
          <ProductCard key={p.id} product={p} index={i} />
        ))}
      </div>
    </ScrollReveal>
  );
}

export default function ProductDetailPage() {
  const params = useParams();
  const slug = params.slug as string;
  const isMobile = useMediaQuery('(max-width: 1023px)');

  const [quantity, setQuantity] = useState(1);
  const [selectedColor, setSelectedColor] = useState<string | undefined>();
  const [selectedSize, setSelectedSize] = useState<string | undefined>();
  const [activeTab, setActiveTab] = useState('description');

  const { data: product, isLoading, isError, refetch } = useQuery({
    queryKey: ['product', slug],
    queryFn: () => api.getProduct(slug),
  });

  const { data: reviews, isLoading: reviewsLoading } = useQuery({
    queryKey: ['product-reviews', product?.id],
    queryFn: () => api.getProductReviews(product!.id),
    enabled: !!product,
  });

  const selectedVariant = product?.variants.find(
    (v) =>
      (!selectedColor || v.color === selectedColor) &&
      (!selectedSize || v.size === selectedSize)
  );

  if (isLoading) return <ProductSkeleton />;

  if (isError || !product) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-20">
        <ErrorState
          title="Product not found"
          message="The product you're looking for doesn't exist or has been removed."
          onRetry={() => refetch()}
          retryLabel="Try Again"
        />
      </div>
    );
  }

  const hasDiscount = product.compareAtPrice && product.compareAtPrice > product.price;
  const discountPercent = hasDiscount ? calculateDiscount(product.price, product.compareAtPrice!) : 0;

  const uniqueColors = product.variants
    .filter((v) => v.color && v.colorHex)
    .filter((v, i, arr) => arr.findIndex((x) => x.color === v.color) === i);

  const uniqueSizes = product.variants
    .filter((v) => v.size)
    .filter((v, i, arr) => arr.findIndex((x) => x.size === v.size) === i);

  const breadcrumbItems = [
    { label: product.category.name, href: `/products?category=${product.category.slug}` },
    { label: product.name },
  ];

  const productSchema = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.description,
    sku: product.sku,
    brand: { '@type': 'Brand', name: product.brand.name },
    image: product.images.map((i) => i.url),
    offers: {
      '@type': 'Offer',
      price: product.price,
      priceCurrency: product.currency,
      availability: product.stock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
      itemCondition: 'https://schema.org/NewCondition',
    },
    aggregateRating: {
      '@type': 'AggregateRating',
      ratingValue: product.rating,
      reviewCount: product.reviewCount,
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productSchema) }}
      />

      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 pb-24 lg:pb-8">
        <Breadcrumb items={breadcrumbItems} />

        {/* Hero Section */}
        <div className="grid gap-8 lg:grid-cols-2">
          {/* Image Gallery */}
          <div>
            <ImageGallery images={product.images} productName={product.name} />
          </div>

          {/* Product Info */}
          <div className="flex flex-col gap-6">
            <div>
              <Link
                href={`/products?brand=${product.brand.slug}`}
                className="text-sm font-medium text-primary hover:underline"
              >
                {product.brand.name}
              </Link>
              <h1 className="mt-1 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                {product.name}
              </h1>
              <div className="mt-2 flex items-center gap-2">
                <RatingStars rating={product.rating} size="md" showValue />
                <button
                  type="button"
                  onClick={() => setActiveTab('reviews')}
                  className="text-sm text-muted-foreground hover:text-foreground hover:underline"
                >
                  ({product.reviewCount} reviews)
                </button>
              </div>
              {product.shortDescription && (
                <p className="mt-3 text-sm text-muted-foreground leading-relaxed">
                  {product.shortDescription}
                </p>
              )}
            </div>

            <Separator />

            {/* Price */}
            <div className="flex items-baseline gap-3">
              <span className="text-3xl font-bold text-foreground">
                {formatPrice(product.price, product.currency)}
              </span>
              {hasDiscount && (
                <>
                  <span className="text-lg text-muted-foreground line-through">
                    {formatPrice(product.compareAtPrice!, product.currency)}
                  </span>
                  <Badge variant="destructive">-{discountPercent}%</Badge>
                </>
              )}
            </div>

            {/* Color selector */}
            {uniqueColors.length > 0 && (
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-foreground">
                    Color: <span className="font-normal text-muted-foreground">{selectedColor || 'Select'}</span>
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {uniqueColors.map((v) => (
                    <button
                      key={`${v.color}-${v.colorHex}`}
                      type="button"
                      onClick={() => setSelectedColor(v.color)}
                      className={cn(
                        'relative flex h-10 w-10 items-center justify-center rounded-full transition-all',
                        selectedColor === v.color
                          ? 'ring-2 ring-foreground ring-offset-2'
                          : 'ring-1 ring-transparent hover:ring-muted-foreground/30'
                      )}
                      title={v.color}
                      aria-label={v.color}
                    >
                      <span
                        className="h-8 w-8 rounded-full border border-black/10"
                        style={{ backgroundColor: v.colorHex }}
                      >
                        {selectedColor === v.color && (
                          <span className="flex h-full w-full items-center justify-center">
                            <Check
                              className="h-4 w-4"
                              style={{
                                color:
                                  v.colorHex === '#ffffff' || v.colorHex === '#c0c0c0' || v.colorHex === '#fffdd0'
                                    ? '#000'
                                    : '#fff',
                              }}
                            />
                          </span>
                        )}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Size selector */}
            {uniqueSizes.length > 0 && (
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-foreground">
                    Size: <span className="font-normal text-muted-foreground">{selectedSize || 'Select'}</span>
                  </span>
                  <button
                    type="button"
                    className="text-xs font-medium text-primary hover:underline"
                    onClick={() => window.open('/support/size-guide', '_blank')}
                  >
                    Size Chart
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {uniqueSizes.map((v) => (
                    <button
                      key={v.size}
                      type="button"
                      onClick={() => setSelectedSize(v.size)}
                      className={cn(
                        'flex h-10 min-w-[3rem] items-center justify-center rounded-lg border px-3 text-sm font-medium transition-all',
                        selectedSize === v.size
                          ? 'border-foreground bg-foreground text-background'
                          : 'border-input bg-background text-foreground hover:border-foreground/40'
                      )}
                    >
                      {v.size}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <Separator />

            {/* Quantity + Add to Cart */}
            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-3">
                <span className="text-sm font-medium text-foreground">Quantity</span>
                <QuantitySelector value={quantity} onChange={setQuantity} size="md" />
              </div>
              <div className="flex flex-col gap-2 sm:flex-row">
                <div className="flex-1">
                  <AddToCartButton
                    product={product}
                    variant={selectedVariant}
                    quantity={quantity}
                    size="lg"
                    className="w-full"
                  />
                </div>
                <Button
                  variant="outline"
                  size="lg"
                  className="gap-2"
                  onClick={() => {
                    /* Placeholder for Buy Now */
                  }}
                >
                  Buy Now
                </Button>
              </div>
              {product.stock > 0 && product.stock <= 10 && (
                <p className="text-xs font-medium text-amber-600">
                  Only {product.stock} left in stock
                </p>
              )}
            </div>

            {/* Action buttons */}
            <div className="flex items-center gap-2">
              <WishlistButton product={product} variant="icon-outline" size="md" />
              <CompareButton productId={product.id} size="md" />
              <ShareButton title={product.name} text={product.shortDescription} size="md" />
            </div>

            <Separator />

            {/* Delivery & Returns */}
            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <Truck className="mt-0.5 h-5 w-5 shrink-0 text-muted-foreground" />
                <div>
                  <p className="text-sm font-medium text-foreground">Free Shipping</p>
                  <p className="text-xs text-muted-foreground">
                    {product.price >= FREE_SHIPPING_THRESHOLD
                      ? 'On all orders over ' + formatPrice(FREE_SHIPPING_THRESHOLD)
                      : `On orders over ${formatPrice(FREE_SHIPPING_THRESHOLD)}`}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-muted-foreground" />
                <div>
                  <p className="text-sm font-medium text-foreground">30-Day Returns</p>
                  <p className="text-xs text-muted-foreground">Free returns within 30 days of delivery</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <RotateCcw className="mt-0.5 h-5 w-5 shrink-0 text-muted-foreground" />
                <div>
                  <p className="text-sm font-medium text-foreground">Easy Exchange</p>
                  <p className="text-xs text-muted-foreground">Hassle-free size exchanges</p>
                </div>
              </div>
            </div>

            {/* Features list */}
            {product.features.length > 0 && (
              <>
                <Separator />
                <div>
                  <h3 className="text-sm font-semibold text-foreground mb-2">Features</h3>
                  <ul className="space-y-1.5">
                    {product.features.map((f, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                        <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500" />
                        {f}
                      </li>
                    ))}
                  </ul>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Product Details Tabs */}
        <div className="mt-12">
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="w-full justify-start border-b rounded-none bg-transparent p-0 h-auto">
              {['description', 'specifications', 'reviews', 'qa'].map((tab) => (
                <TabsTrigger
                  key={tab}
                  value={tab}
                  className="rounded-none border-b-2 border-transparent px-4 py-3 text-sm font-medium text-muted-foreground data-[state=active]:border-foreground data-[state=active]:text-foreground bg-transparent"
                >
                  {tab === 'description' && 'Description'}
                  {tab === 'specifications' && 'Specifications'}
                  {tab === 'reviews' && `Reviews (${reviews?.length ?? 0})`}
                  {tab === 'qa' && 'Q&A'}
                </TabsTrigger>
              ))}
            </TabsList>

            <div className="mt-6">
              <TabsContent value="description" className="mt-0">
                <div className="max-w-3xl">
                  <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-line">
                    {product.description}
                  </p>
                  {product.features.length > 0 && (
                    <div className="mt-6">
                      <h4 className="text-sm font-semibold text-foreground mb-3">Key Features</h4>
                      <ul className="grid gap-2 sm:grid-cols-2">
                        {product.features.map((f, i) => (
                          <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                            <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                            {f}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </TabsContent>

              <TabsContent value="specifications" className="mt-0">
                <div className="max-w-2xl">
                  <table className="w-full">
                    <tbody>
                      {product.specifications.map((spec, i) => (
                        <tr
                          key={i}
                          className={cn(
                            'border-b border-border',
                            i % 2 === 0 && 'bg-muted/30'
                          )}
                        >
                          <td className="py-3 pr-4 text-sm font-medium text-foreground w-1/3">
                            {spec.label}
                          </td>
                          <td className="py-3 text-sm text-muted-foreground">
                            {spec.value}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </TabsContent>

              <TabsContent value="reviews" className="mt-0">
                <ReviewsSection
                  productId={product.id}
                  reviews={reviews ?? []}
                  isLoading={reviewsLoading}
                />
              </TabsContent>

              <TabsContent value="qa" className="mt-0">
                <QASection />
              </TabsContent>
            </div>
          </Tabs>
        </div>

        {/* Frequently Bought Together */}
        <div className="mt-12">
          <FrequentlyBoughtTogether product={product} />
        </div>

        {/* Related Products */}
        <div className="mt-12">
          <RelatedProducts product={product} />
        </div>
      </div>

      {/* Mobile Sticky Purchase Card */}
      <StickyPurchaseCard
        product={product}
        selectedVariant={selectedVariant}
        quantity={quantity}
        onQuantityChange={setQuantity}
      />
    </>
  );
}
