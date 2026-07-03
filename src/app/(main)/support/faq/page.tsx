'use client';

import { useState, useMemo, useCallback, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  ThumbsUp,
  ThumbsDown,
  ChevronDown,
  HelpCircle,
  ArrowRight,
  Sparkles,
  Star,
  X,
  MessageCircle,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from '@/components/ui/accordion';
import { cn } from '@/utils';

const faqData = [
  {
    id: '1',
    category: 'Orders',
    question: 'How do I place an order?',
    answer: 'Browse our catalog and add items to your cart. When you are ready, proceed to checkout where you will provide your shipping address and payment information. Review your order and confirm to complete the purchase. You will receive an order confirmation email shortly after.',
    popular: true,
  },
  {
    id: '2',
    category: 'Orders',
    question: 'Can I modify or cancel my order?',
    answer: 'Orders can be modified or canceled within 1 hour of placement. Head to your account orders page or contact our support team immediately for assistance. Once an order enters processing, modifications are no longer possible.',
    popular: false,
  },
  {
    id: '3',
    category: 'Orders',
    question: 'How do I track my order?',
    answer: 'Once your order ships, you will receive a tracking number via email. You can also track all your orders from your account dashboard. The tracking information is updated in real-time by our shipping partners.',
    popular: true,
  },
  {
    id: '4',
    category: 'Orders',
    question: 'Will I receive a receipt for my purchase?',
    answer: 'Yes, a detailed receipt is sent to your email address immediately after purchase. You can also view and print receipts from your account orders page at any time.',
    popular: false,
  },
  {
    id: '5',
    category: 'Shipping',
    question: 'What shipping options are available?',
    answer: 'We offer three shipping options: Standard (5-8 business days, free over $75), Expedited (2-3 business days, $12.99), and Overnight (next business day, $24.99). Delivery times are estimates and not guaranteed.',
    popular: true,
  },
  {
    id: '6',
    category: 'Shipping',
    question: 'Do you offer free shipping?',
    answer: 'Yes, free standard shipping is available on all orders over $75. This applies to domestic orders only. International shipping rates are calculated at checkout based on destination and package weight.',
    popular: true,
  },
  {
    id: '7',
    category: 'Shipping',
    question: 'Do you ship to PO boxes?',
    answer: 'Yes, we ship to PO boxes via USPS. Please ensure the PO box address is complete and accurate to avoid delivery delays. Some expedited shipping options may not be available for PO box addresses.',
    popular: false,
  },
  {
    id: '8',
    category: 'Shipping',
    question: 'Do you ship internationally?',
    answer: 'We ship to over 50 countries worldwide. International shipping rates and delivery times vary by destination. Customs duties and taxes may apply and are the responsibility of the recipient.',
    popular: false,
  },
  {
    id: '9',
    category: 'Returns',
    question: 'What is your return policy?',
    answer: 'We accept returns within 30 days of delivery. Items must be unused, unworn, and in their original packaging with all tags attached. Refunds are processed within 5-7 business days after we receive the return.',
    popular: true,
  },
  {
    id: '10',
    category: 'Returns',
    question: 'How do I start a return?',
    answer: 'Visit your account orders page, find the item you want to return, and click "Start Return". Follow the instructions to print your prepaid return label. Drop off the package at any authorized shipping location.',
    popular: true,
  },
  {
    id: '11',
    category: 'Returns',
    question: 'Do you offer exchanges?',
    answer: 'Yes, we offer free exchanges for size or color variations. When you initiate an exchange through your account, your replacement item is reserved immediately and ships as soon as the return is scanned by the carrier.',
    popular: false,
  },
  {
    id: '12',
    category: 'Returns',
    question: 'How long do refunds take?',
    answer: 'Refunds are processed within 5-7 business days after we receive and inspect your return. The funds may take an additional 2-5 business days to appear in your account depending on your payment method and bank.',
    popular: false,
  },
  {
    id: '13',
    category: 'Payment',
    question: 'What payment methods do you accept?',
    answer: 'We accept Visa, Mastercard, American Express, Discover, PayPal, Apple Pay, Google Pay, and Shop Pay. All transactions are processed securely through our PCI-compliant payment gateway.',
    popular: true,
  },
  {
    id: '14',
    category: 'Payment',
    question: 'When will my card be charged?',
    answer: 'Your card is charged at the time of purchase. For pre-order items, your card is charged when the item ships. You will see a pending authorization on your account immediately after placing the order.',
    popular: false,
  },
  {
    id: '15',
    category: 'Payment',
    question: 'Is my payment information secure?',
    answer: 'Absolutely. We use 256-bit SSL encryption, comply with PCI DSS standards, and partner with trusted payment processors. Your payment details are never stored on our servers. For additional security, we support 3D Secure authentication.',
    popular: true,
  },
  {
    id: '16',
    category: 'Account',
    question: 'How do I create an account?',
    answer: 'Click "Sign Up" in the top right corner of our website. Enter your name, email address, and create a password. You can also sign up using your Google or Apple account for faster registration.',
    popular: false,
  },
  {
    id: '17',
    category: 'Account',
    question: 'How do I reset my password?',
    answer: 'Click "Forgot Password" on the login page and enter your email address. We will send you a password reset link. For security, the link expires after 1 hour.',
    popular: true,
  },
  {
    id: '18',
    category: 'Account',
    question: 'How do I update my account information?',
    answer: 'Log into your account and navigate to Account Settings. From there you can update your name, email address, shipping addresses, and notification preferences. Changes take effect immediately.',
    popular: false,
  },
];

const categories = ['All', 'Orders', 'Shipping', 'Returns', 'Payment', 'Account'];

function FAQContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState(searchParams.get('q') || '');
  const [activeCategory, setActiveCategory] = useState('All');
  const [feedback, setFeedback] = useState<Record<string, 'up' | 'down' | null>>({});
  const [expandedItems, setExpandedItems] = useState<string[]>([]);

  useEffect(() => {
    const q = searchParams.get('q');
    if (q) setSearchQuery(q);
  }, [searchParams]);

  const filteredFAQs = useMemo(() => {
    return faqData.filter((faq) => {
      const matchesSearch = !searchQuery.trim() ||
        faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
        faq.answer.toLowerCase().includes(searchQuery.toLowerCase()) ||
        faq.category.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesCategory = activeCategory === 'All' || faq.category === activeCategory;

      return matchesSearch && matchesCategory;
    });
  }, [searchQuery, activeCategory]);

  const handleFeedback = useCallback((faqId: string, type: 'up' | 'down') => {
    setFeedback((prev) => ({
      ...prev,
      [faqId]: prev[faqId] === type ? null : type,
    }));
  }, []);

  const clearSearch = useCallback(() => {
    setSearchQuery('');
    router.push('/support/faq');
  }, [router]);

  const popularFAQs = useMemo(
    () => faqData.filter((faq) => faq.popular),
    []
  );

  return (
    <div className="min-h-screen bg-background">
      <section className="bg-gradient-to-br from-primary/10 via-purple-500/5 to-accent/10 py-16 sm:py-20">
        <div className="mx-auto max-w-3xl px-4 text-center sm:px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h1 className="mb-4 text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl">
              Frequently Asked{' '}
              <span className="bg-gradient-to-r from-primary via-purple-500 to-accent bg-clip-text text-transparent">
                Questions
              </span>
            </h1>
            <p className="mb-8 text-lg text-muted-foreground">
              Find answers to the most common questions about our products and services.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="relative mx-auto max-w-2xl"
          >
            <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Search FAQs..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-12 rounded-xl pl-12 pr-12 text-base shadow-sm"
            />
            {searchQuery && (
              <button
                onClick={clearSearch}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground transition-colors hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </motion.div>
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
        <AnimatePresence mode="wait">
          {!searchQuery && activeCategory === 'All' && (
            <motion.div
              key="popular"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mb-10 overflow-hidden"
            >
              <div className="mb-4 flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-amber-500" />
                <h2 className="text-lg font-semibold text-foreground">Popular Questions</h2>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                {popularFAQs.map((faq) => (
                  <button
                    key={faq.id}
                    onClick={() => {
                      setExpandedItems((prev) =>
                        prev.includes(faq.id) ? prev : [...prev, faq.id]
                      );
                      setTimeout(() => {
                        document
                          .getElementById(`faq-${faq.id}`)
                          ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                      }, 100);
                    }}
                    className="group flex items-start gap-3 rounded-xl border bg-card p-4 text-left transition-all hover:border-primary/30 hover:shadow-sm"
                  >
                    <Star className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
                    <div>
                      <p className="text-sm font-medium text-foreground group-hover:text-primary transition-colors line-clamp-2">
                        {faq.question}
                      </p>
                      <span className="mt-1 text-xs text-muted-foreground">{faq.category}</span>
                    </div>
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="mb-8 flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={cn(
                'rounded-full px-4 py-1.5 text-sm font-medium transition-all',
                activeCategory === cat
                  ? 'bg-primary text-primary-foreground shadow-sm'
                  : 'bg-muted text-muted-foreground hover:bg-muted/80 hover:text-foreground'
              )}
            >
              {cat}
            </button>
          ))}
        </div>

        <AnimatePresence mode="wait">
          {filteredFAQs.length > 0 ? (
            <motion.div
              key={`${activeCategory}-${searchQuery}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <Accordion
                type="multiple"
                value={expandedItems}
                onValueChange={setExpandedItems}
                className="w-full"
              >
                {filteredFAQs.map((faq) => (
                  <AccordionItem
                    key={faq.id}
                    id={`faq-${faq.id}`}
                    value={faq.id}
                    className="border-b border-border/50"
                  >
                    <AccordionTrigger className="text-left text-base font-medium text-foreground hover:text-primary hover:no-underline">
                      <span className="flex items-center gap-2">
                        {faq.question}
                        {faq.popular && (
                          <Badge variant="secondary" className="text-[10px] shrink-0">
                            Popular
                          </Badge>
                        )}
                      </span>
                    </AccordionTrigger>
                    <AccordionContent>
                      <div className="space-y-4">
                        <p className="text-muted-foreground leading-relaxed">{faq.answer}</p>
                        <div className="flex items-center gap-3 border-t pt-3">
                          <span className="text-xs text-muted-foreground">Was this helpful?</span>
                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => handleFeedback(faq.id, 'up')}
                              className={cn(
                                'flex h-7 w-7 items-center justify-center rounded-md transition-colors',
                                feedback[faq.id] === 'up'
                                  ? 'bg-primary/10 text-primary'
                                  : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                              )}
                              aria-label="Thumbs up"
                            >
                              <ThumbsUp className="h-3.5 w-3.5" />
                            </button>
                            <button
                              onClick={() => handleFeedback(faq.id, 'down')}
                              className={cn(
                                'flex h-7 w-7 items-center justify-center rounded-md transition-colors',
                                feedback[faq.id] === 'down'
                                  ? 'bg-destructive/10 text-destructive'
                                  : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                              )}
                              aria-label="Thumbs down"
                            >
                              <ThumbsDown className="h-3.5 w-3.5" />
                            </button>
                          </div>
                          {feedback[faq.id] && (
                            <span className="text-xs text-emerald-500">
                              Thanks for your feedback!
                            </span>
                          )}
                        </div>
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col items-center py-16 text-center"
            >
              <HelpCircle className="mb-4 h-16 w-16 text-muted-foreground/30" />
              <h3 className="text-xl font-semibold text-foreground">No results found</h3>
              <p className="mt-2 max-w-md text-muted-foreground">
                No FAQs match your search. Try different keywords or browse by category.
              </p>
              <Button variant="outline" className="mt-6" onClick={clearSearch}>
                Clear search
              </Button>
            </motion.div>
          )}
        </AnimatePresence>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mt-16 rounded-2xl border bg-gradient-to-br from-primary/5 via-purple-500/5 to-accent/5 p-8 text-center"
        >
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
            <MessageCircle className="h-6 w-6 text-primary" />
          </div>
          <h3 className="text-xl font-semibold text-foreground">Still need help?</h3>
          <p className="mt-2 text-muted-foreground">
            Our support team is ready to assist you. Contact us and we will get back to you within 24 hours.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Button asChild className="gap-2">
              <Link href="/support#contact-form">
                <MessageCircle className="h-4 w-4" />
                Contact Support
              </Link>
            </Button>
            <Button variant="outline" asChild className="gap-2">
              <Link href="/support">
                <ArrowRight className="h-4 w-4" />
                Support Hub
              </Link>
            </Button>
          </div>
        </motion.div>
      </section>
    </div>
  );
}

export default function FAQPage() {
  return (
    <Suspense fallback={
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    }>
      <FAQContent />
    </Suspense>
  );
}
