'use client';

import { useQuery } from '@tanstack/react-query';
import { motion, useScroll, useTransform, AnimatePresence } from 'framer-motion';
import { useRef, useState, useCallback, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  ArrowRight, ShoppingBag, Sparkles, Clock, Zap, TrendingUp, Star,
  ChevronLeft, ChevronRight, Mail, Check, Quote, Truck, ShieldCheck,
  HeadphonesIcon, RefreshCw, ChevronDown, Search, PackageOpen
} from 'lucide-react';
import { api } from '@/services/api';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { SectionHeader } from '@/components/shared/SectionHeader';
import { ProductCard, ProductCardSkeleton } from '@/components/shared/ProductCard';
import { CategoryCard } from '@/components/shared/CategoryCard';
import { FlashSaleTimer } from '@/components/shared/FlashSaleTimer';
import { ReviewCard } from '@/components/shared/ReviewCard';
import { ScrollReveal } from '@/components/shared/ScrollReveal';
import { ErrorState } from '@/components/shared/ErrorState';
import {
  Accordion, AccordionItem, AccordionTrigger, AccordionContent,
} from '@/components/ui/accordion';
import {
  Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious, CarouselDots,
} from '@/components/ui/carousel';
import { formatPrice, cn } from '@/utils';
import type { Product, Review, FAQ } from '@/types';

const STAGGER_CHILDREN = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.25, 0.1, 0.25, 1] as const } },
};

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1, delayChildren: 0.2 },
  },
};

function HeroSection() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const heroY = useTransform(scrollYProgress, [0, 1], [0, 200]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.8], [1, 0]);

  return (
    <section ref={ref} className="relative min-h-[90vh] overflow-hidden bg-gradient-to-br from-background via-primary/5 to-accent/5">
      <div className="pointer-events-none absolute inset-0 bg-grid opacity-[0.03] dark:opacity-[0.05]" />
      <div className="pointer-events-none absolute -left-60 -top-60 h-[500px] w-[500px] rounded-full bg-primary/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 -right-40 h-[400px] w-[400px] rounded-full bg-accent/10 blur-3xl" />

      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -right-20 top-20 h-64 w-64 rotate-12 rounded-3xl border border-primary/10 bg-gradient-to-br from-primary/5 to-transparent opacity-50" />
        <div className="absolute -left-10 bottom-40 h-48 w-48 -rotate-6 rounded-3xl border border-accent/10 bg-gradient-to-br from-accent/5 to-transparent opacity-50" />
      </div>

      <motion.div style={{ y: heroY }} className="relative mx-auto flex min-h-[90vh] max-w-7xl flex-col items-center justify-center px-4 py-20 text-center sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-4 py-1.5 text-sm font-medium text-primary backdrop-blur-sm"
        >
          <Sparkles className="h-3.5 w-3.5" />
          New Season Collection Now Live
          <ArrowRight className="h-3.5 w-3.5" />
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.3 }}
          className="max-w-4xl text-4xl font-extrabold tracking-tight text-foreground sm:text-6xl lg:text-7xl"
        >
          Premium Essentials for{' '}
          <span className="bg-gradient-to-r from-primary via-purple-500 to-accent bg-clip-text text-transparent">
            Modern Living
          </span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.5 }}
          className="mt-6 max-w-2xl text-lg leading-relaxed text-muted-foreground sm:text-xl"
        >
          Discover a curated world of premium products — from cutting-edge electronics to timeless fashion.
          Elevate your everyday with NovaCommerce.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.7 }}
          className="mt-10 flex flex-col items-center gap-4 sm:flex-row"
        >
          <Button size="xl" asChild className="group gap-2 shadow-lg shadow-primary/25">
            <Link href="/products">
              <ShoppingBag className="h-5 w-5" />
              Shop Now
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </Button>
          <Button size="xl" variant="ghost" asChild className="group gap-2">
            <Link href="/collections">
              Explore Collections
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </Button>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.9 }}
          className="mt-16 grid w-full max-w-3xl grid-cols-2 gap-4 sm:grid-cols-4"
        >
          {[
            { icon: Truck, label: 'Free Shipping', sub: 'On orders over $75' },
            { icon: ShieldCheck, label: 'Secure Payment', sub: '256-bit SSL encrypted' },
            { icon: RefreshCw, label: '2-Year Warranty', sub: 'On all electronics' },
            { icon: HeadphonesIcon, label: '24/7 Support', sub: 'Always here to help' },
          ].map((item) => (
            <div key={item.label} className="flex flex-col items-center gap-1.5 rounded-xl border border-border/50 bg-background/50 p-4 backdrop-blur-sm transition-colors hover:border-primary/20">
              <item.icon className="h-5 w-5 text-primary" />
              <span className="text-sm font-semibold text-foreground">{item.label}</span>
              <span className="text-xs text-muted-foreground">{item.sub}</span>
            </div>
          ))}
        </motion.div>
      </motion.div>
    </section>
  );
}

function FeaturedProductsSection() {
  const { data: products, isLoading, error, refetch } = useQuery({
    queryKey: ['featured-products'],
    queryFn: () => api.getFeaturedProducts(),
  });

  return (
    <section className="py-20 sm:py-28" aria-label="Featured Products">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <SectionHeader
          title="Featured Products"
          subtitle="Handpicked favorites just for you"
          href="/products?sort=popular"
        />

        {isLoading && (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => <ProductCardSkeleton key={i} />)}
          </div>
        )}

        {error && <ErrorState onRetry={refetch} title="Failed to load featured products" />}

        {products && products.length > 0 && (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {products.slice(0, 8).map((product, i) => (
              <ProductCard key={product.id} product={product} index={i} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

function CategoriesSection() {
  const { data: categories, isLoading, error, refetch } = useQuery({
    queryKey: ['categories'],
    queryFn: () => api.getCategories(),
  });

  const categoryIcons = [
    { icon: '🔌', name: 'Electronics' },
    { icon: '👕', name: 'Clothing' },
    { icon: '👟', name: 'Shoes' },
    { icon: '⌚', name: 'Accessories' },
    { icon: '🏠', name: 'Home & Living' },
    { icon: '💄', name: 'Beauty' },
    { icon: '⚽', name: 'Sports' },
    { icon: '📚', name: 'Books' },
  ];

  return (
    <section className="bg-muted/30 py-20 sm:py-28" aria-label="Shop by Category">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <SectionHeader
          title="Shop by Category"
          subtitle="Find exactly what you need"
          href="/products"
        />

        {isLoading && (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="aspect-[4/3] animate-pulse rounded-xl bg-muted" />
            ))}
          </div>
        )}

        {error && <ErrorState onRetry={refetch} title="Failed to load categories" />}

        {categories && categories.length > 0 && (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
            {categories.slice(0, 8).map((category, i) => {
              const catIcon = categoryIcons.find((c) => c.name === category.name);
              return (
                <ScrollReveal key={category.id} delay={i * 0.05}>
                  <Link
                    href={`/products?category=${category.slug}`}
                    className="group relative flex flex-col items-center gap-3 overflow-hidden rounded-2xl border bg-card p-6 transition-all hover:shadow-lg hover:-translate-y-1"
                  >
                    <div className="flex h-16 w-16 items-center justify-center rounded-xl bg-primary/10 text-2xl transition-transform duration-300 group-hover:scale-110 group-hover:bg-primary/20">
                      {catIcon?.icon || '🛍️'}
                    </div>
                    <h3 className="text-sm font-semibold text-foreground">{category.name}</h3>
                    {category.productCount !== undefined && (
                      <p className="text-xs text-muted-foreground">{category.productCount} products</p>
                    )}
                    <div className="flex h-7 w-7 items-center justify-center rounded-full bg-primary/10 text-primary opacity-0 transition-all group-hover:opacity-100">
                      <ArrowRight className="h-3.5 w-3.5" />
                    </div>
                  </Link>
                </ScrollReveal>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

function FlashSaleSection() {
  const { data: flashSales, isLoading, error, refetch } = useQuery({
    queryKey: ['flash-sales'],
    queryFn: () => api.getActiveFlashSales(),
  });

  const flashSale = flashSales?.[0];

  return (
    <section className="py-20 sm:py-28" aria-label="Flash Sale">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        {isLoading && (
          <div className="h-96 animate-pulse rounded-2xl bg-muted" />
        )}

        {error && <ErrorState onRetry={refetch} title="Failed to load flash sale" />}

        {flashSale && (
          <ScrollReveal>
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary via-purple-600 to-accent p-1">
              <div className="absolute inset-0 bg-grid opacity-10" />
              <div className="relative rounded-2xl bg-background p-8 sm:p-12">
                <div className="flex flex-col items-start gap-8 lg:flex-row lg:items-center lg:justify-between">
                  <div className="space-y-4">
                    <div className="inline-flex items-center gap-2 rounded-full bg-destructive/10 px-4 py-1.5 text-sm font-semibold text-destructive">
                      <Zap className="h-4 w-4 fill-destructive" />
                      Flash Sale
                    </div>
                    <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                      {flashSale.name}
                    </h2>
                    <p className="max-w-md text-muted-foreground">{flashSale.description}</p>
                    <FlashSaleTimer endDate={flashSale.endDate} size="lg" className="!mt-6" />
                  </div>

                  <div className="flex items-center gap-2 rounded-2xl border bg-muted/30 px-6 py-4">
                    <span className="text-4xl font-black text-primary">-{flashSale.discount}%</span>
                    <span className="text-sm text-muted-foreground">OFF</span>
                  </div>
                </div>

                <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {flashSale.products.map((product, i) => (
                    <ProductCard key={product.id} product={product} index={i} />
                  ))}
                </div>
              </div>
            </div>
          </ScrollReveal>
        )}
      </div>
    </section>
  );
}

function TrendingProductsSection() {
  const { data: products, isLoading, error, refetch } = useQuery({
    queryKey: ['trending-products'],
    queryFn: () => api.getTrendingProducts(),
  });

  return (
    <section className="bg-muted/30 py-20 sm:py-28" aria-label="Trending Products">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <SectionHeader
          title="Trending Now"
          subtitle="What everyone's talking about"
          href="/products?sort=popular"
        />

        {isLoading && (
          <div className="flex gap-6 overflow-hidden">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="w-72 shrink-0">
                <ProductCardSkeleton />
              </div>
            ))}
          </div>
        )}

        {error && <ErrorState onRetry={refetch} title="Failed to load trending products" />}

        {products && products.length > 0 && (
          <Carousel
            opts={{ align: 'start', loop: true }}
            className="w-full"
          >
            <CarouselContent className="-ml-4">
              {products.map((product, i) => (
                <CarouselItem key={product.id} className="pl-4 basis-full sm:basis-1/2 lg:basis-1/3 xl:basis-1/4">
                  <ProductCard product={product} index={i} />
                </CarouselItem>
              ))}
            </CarouselContent>
            <div className="mt-6 flex items-center justify-center gap-4">
              <CarouselPrevious className="static h-10 w-10 translate-y-0 border shadow-sm" />
              <CarouselDots />
              <CarouselNext className="static h-10 w-10 translate-y-0 border shadow-sm" />
            </div>
          </Carousel>
        )}
      </div>
    </section>
  );
}

function BestSellersSection() {
  const { data: products, isLoading, error, refetch } = useQuery({
    queryKey: ['best-sellers'],
    queryFn: () => api.getBestSellers(),
  });

  return (
    <section className="py-20 sm:py-28" aria-label="Best Sellers">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <SectionHeader
          title="Best Sellers"
          subtitle="Our most loved products"
          href="/products?sort=popular"
        />

        {isLoading && (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => <ProductCardSkeleton key={i} />)}
          </div>
        )}

        {error && <ErrorState onRetry={refetch} title="Failed to load best sellers" />}

        {products && products.length > 0 && (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {products.slice(0, 8).map((product, i) => (
              <ProductCard key={product.id} product={product} index={i} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

function BrandsSection() {
  const brands = [
    { name: 'Nike', logo: 'https://upload.wikimedia.org/wikipedia/commons/a/a6/Logo_NIKE.svg' },
    { name: 'Apple', logo: 'https://upload.wikimedia.org/wikipedia/commons/f/fa/Apple_logo_black.svg' },
    { name: 'Samsung', logo: 'https://upload.wikimedia.org/wikipedia/commons/2/24/Samsung_Logo.svg' },
    { name: 'Sony', logo: 'https://upload.wikimedia.org/wikipedia/commons/c/ca/Sony_logo.svg' },
    { name: 'Adidas', logo: 'https://upload.wikimedia.org/wikipedia/commons/2/20/Adidas_Logo.svg' },
    { name: 'Puma', logo: 'https://upload.wikimedia.org/wikipedia/commons/5/5a/Puma_AG_logo.svg' },
    { name: 'Dior', logo: 'https://upload.wikimedia.org/wikipedia/commons/8/8e/Christian_Dior_logo.svg' },
    { name: 'Chanel', logo: 'https://upload.wikimedia.org/wikipedia/commons/0/0c/Chanel_logo_interlocking_c.svg' },
  ];

  const duplicatedBrands = [...brands, ...brands, ...brands];

  return (
    <section className="border-y bg-muted/20 py-12" aria-label="Featured Brands">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <ScrollReveal variant="fadeIn">
          <p className="mb-8 text-center text-sm font-medium uppercase tracking-widest text-muted-foreground">
            Featured Brands
          </p>
        </ScrollReveal>

        <div className="relative overflow-hidden">
          <div className="absolute inset-y-0 left-0 z-10 w-20 bg-gradient-to-r from-background to-transparent" />
          <div className="absolute inset-y-0 right-0 z-10 w-20 bg-gradient-to-l from-background to-transparent" />

          <motion.div
            className="flex gap-16"
            animate={{ x: ['0%', '-50%'] }}
            transition={{ duration: 30, repeat: Infinity, ease: 'linear' }}
          >
            {duplicatedBrands.map((brand, i) => (
              <div
                key={`${brand.name}-${i}`}
                className="flex shrink-0 items-center gap-3"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white p-2 shadow-sm dark:bg-white/10">
                  <img
                    src={brand.logo}
                    alt={brand.name}
                    className="h-full w-full object-contain"
                    loading="lazy"
                  />
                </div>
                <span className="text-lg font-bold text-foreground/60 transition-colors hover:text-foreground">
                  {brand.name}
                </span>
              </div>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
}

function ReviewsSection() {
  const { data: reviews, isLoading, error, refetch } = useQuery({
    queryKey: ['product-reviews'],
    queryFn: async () => {
      const allReviews: Review[] = [];
      const productIds = ['prod-1', 'prod-6', 'prod-11', 'prod-21'];
      for (const id of productIds) {
        const reviews = await api.getProductReviews(id);
        allReviews.push(...reviews);
      }
      return allReviews.slice(0, 8);
    },
  });

  return (
    <section className="bg-muted/30 py-20 sm:py-28" aria-label="Customer Reviews">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <SectionHeader
          title="What Our Customers Say"
          subtitle="Real reviews from real people"
          align="center"
        />

        {isLoading && (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-48 animate-pulse rounded-xl bg-muted" />
            ))}
          </div>
        )}

        {error && <ErrorState onRetry={refetch} title="Failed to load reviews" />}

        {reviews && reviews.length > 0 && (
          <Carousel
            opts={{ align: 'start', loop: true }}
            className="w-full"
          >
            <CarouselContent className="-ml-4">
              {reviews.map((review, i) => (
                <CarouselItem key={review.id} className="pl-4 basis-full md:basis-1/2 lg:basis-1/3">
                  <ReviewCard review={review} index={i} />
                </CarouselItem>
              ))}
            </CarouselContent>
            <div className="mt-6 flex items-center justify-center gap-4">
              <CarouselPrevious className="static h-10 w-10 translate-y-0 border shadow-sm" />
              <CarouselDots />
              <CarouselNext className="static h-10 w-10 translate-y-0 border shadow-sm" />
            </div>
          </Carousel>
        )}
      </div>
    </section>
  );
}

function NewsletterSection() {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) {
      setSubscribed(true);
      setEmail('');
      setTimeout(() => setSubscribed(false), 3000);
    }
  };

  return (
    <section className="relative overflow-hidden py-20 sm:py-28" aria-label="Newsletter">
      <div className="absolute inset-0 bg-gradient-to-r from-primary/10 via-purple-500/5 to-accent/10" />
      <div className="pointer-events-none absolute -left-20 -top-20 h-64 w-64 rounded-full bg-primary/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-20 -right-20 h-64 w-64 rounded-full bg-accent/10 blur-3xl" />

      <div className="relative mx-auto max-w-2xl px-4 text-center sm:px-6">
        <ScrollReveal>
          <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10">
            <Mail className="h-8 w-8 text-primary" />
          </div>

          <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Stay in the Loop
          </h2>

          <p className="mt-4 text-lg text-muted-foreground">
            Be the first to know about new arrivals, exclusive drops, and member-only offers.
            Plus, get <span className="font-semibold text-primary">10% off</span> your first order.
          </p>

          <form onSubmit={handleSubmit} className="mx-auto mt-8 flex max-w-md flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Mail className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="h-12 rounded-xl pl-12 text-base"
                required
                aria-label="Email for newsletter"
              />
            </div>
            <Button
              type="submit"
              size="lg"
              className={cn(
                'h-12 gap-2 rounded-xl px-6 transition-all',
                subscribed && 'bg-emerald-500 hover:bg-emerald-500'
              )}
              disabled={subscribed}
            >
              {subscribed ? (
                <>
                  <Check className="h-5 w-5" />
                  Subscribed!
                </>
              ) : (
                <>
                  Subscribe
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </Button>
          </form>

          <p className="mt-4 text-xs text-muted-foreground">
            No spam, unsubscribe anytime. We respect your inbox.
          </p>
        </ScrollReveal>
      </div>
    </section>
  );
}

function BlogPreviewSection() {
  const blogPosts = [
    {
      category: 'Style Guide',
      date: 'Jun 28, 2026',
      title: 'Summer Fashion Trends: What to Wear This Season',
      excerpt: 'From breathable linens to statement accessories, discover the must-have pieces that define summer style.',
      image: 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=600&q=80&auto=format&fit=crop',
    },
    {
      category: 'Technology',
      date: 'Jun 25, 2026',
      title: 'The Ultimate Guide to Building Your Home Office',
      excerpt: 'Everything you need to create a productive and ergonomic workspace that matches your aesthetic.',
      image: 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=600&q=80&auto=format&fit=crop',
    },
    {
      category: 'Lifestyle',
      date: 'Jun 22, 2026',
      title: 'Sustainable Living: Small Changes, Big Impact',
      excerpt: 'Practical tips for reducing your environmental footprint without compromising on style or comfort.',
      image: 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?w=600&q=80&auto=format&fit=crop',
    },
  ];

  return (
    <section className="py-20 sm:py-28" aria-label="Latest from the Blog">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <SectionHeader
          title="From the Journal"
          subtitle="Insights, guides, and stories"
          href="/blog"
          actionLabel="Read More"
        />

        <div className="grid gap-8 md:grid-cols-3">
          {blogPosts.map((post, i) => (
            <ScrollReveal key={post.title} delay={i * 0.1}>
              <Link href="/blog" className="group block">
                <div className="relative mb-4 h-56 overflow-hidden rounded-2xl shadow-sm transition-shadow group-hover:shadow-lg">
                  <Image
                    src={post.image}
                    alt={post.title}
                    fill
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                    sizes="(max-width: 768px) 100vw, 33vw"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                  <div className="relative z-10">
                    <Badge variant="secondary" className="mb-2 bg-white/20 text-white backdrop-blur-sm hover:bg-white/30">
                      {post.category}
                    </Badge>
                  </div>
                </div>
                <p className="text-xs text-muted-foreground">{post.date}</p>
                <h3 className="mt-2 text-lg font-semibold text-foreground transition-colors group-hover:text-primary">
                  {post.title}
                </h3>
                <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">
                  {post.excerpt}
                </p>
                <span className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-primary">
                  Read More
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </span>
              </Link>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function FAQsSection() {
  const { data: faqs, isLoading, error, refetch } = useQuery({
    queryKey: ['faqs'],
    queryFn: () => api.getFAQs(),
  });

  const [searchQuery, setSearchQuery] = useState('');

  const filteredFaqs = faqs?.filter((faq) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return faq.question.toLowerCase().includes(q) || faq.answer.toLowerCase().includes(q) || faq.category.toLowerCase().includes(q);
  });

  const groupedByCategory = filteredFaqs?.reduce((acc, faq) => {
    const category = faq.category;
    if (!acc[category]) acc[category] = [];
    acc[category]!.push(faq);
    return acc;
  }, {} as Record<string, FAQ[]>);

  return (
    <section className="bg-muted/30 py-20 sm:py-28" aria-label="Frequently Asked Questions">
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <SectionHeader
          title="Frequently Asked Questions"
          subtitle="Everything you need to know"
          align="center"
        />

        <div className="relative mb-10">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="text"
            placeholder="Search FAQs..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="h-12 rounded-xl pl-12 text-base"
          />
        </div>

        {isLoading && (
          <div className="space-y-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-16 animate-pulse rounded-xl bg-muted" />
            ))}
          </div>
        )}

        {error && <ErrorState onRetry={refetch} title="Failed to load FAQs" />}

        {groupedByCategory && Object.keys(groupedByCategory).length > 0 && (
          <Accordion type="single" collapsible className="w-full">
            {Object.entries(groupedByCategory).map(([category, categoryFaqs]) => (
              <div key={category} className="mb-6 last:mb-0">
                <h3 className="mb-3 text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                  {category}
                </h3>
                {categoryFaqs?.map((faq) => (
                  <AccordionItem key={faq.id} value={faq.id} className="border-b border-border/50 last:border-b-0">
                    <AccordionTrigger className="text-left text-base font-medium text-foreground hover:text-primary hover:no-underline">
                      {faq.question}
                    </AccordionTrigger>
                    <AccordionContent className="text-muted-foreground">
                      {faq.answer}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </div>
            ))}
          </Accordion>
        )}

        {filteredFaqs && filteredFaqs.length === 0 && (
          <div className="flex flex-col items-center py-12 text-center">
            <PackageOpen className="mb-3 h-12 w-12 text-muted-foreground/40" />
            <p className="text-muted-foreground">No FAQs match your search. Try a different term.</p>
          </div>
        )}

        <div className="mt-10 text-center">
          <p className="text-sm text-muted-foreground">
            Still have questions?{' '}
            <Link href="/support" className="font-medium text-primary hover:underline">
              Contact our support team
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
}

export default function HomePage() {
  return (
    <div className="flex flex-col">
      <HeroSection />
      <FeaturedProductsSection />
      <CategoriesSection />
      <FlashSaleSection />
      <TrendingProductsSection />
      <BestSellersSection />
      <BrandsSection />
      <ReviewsSection />
      <NewsletterSection />
      <BlogPreviewSection />
      <FAQsSection />
    </div>
  );
}
