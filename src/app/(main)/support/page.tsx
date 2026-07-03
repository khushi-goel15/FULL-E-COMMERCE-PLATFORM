'use client';

import { useState, useCallback } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import {
  Search,
  Package,
  Truck,
  RefreshCw,
  CreditCard,
  User,
  HeadphonesIcon,
  MessageCircle,
  Clock,
  Phone,
  Mail,
  ChevronRight,
  ChevronDown,
  Loader2,
  Check,
  ArrowRight,
  Sparkles,
  HelpCircle,
  Send,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from '@/components/ui/accordion';
import { cn } from '@/utils';

const quickHelpCards = [
  {
    icon: Package,
    title: 'Track Order',
    description: 'Check the real-time status of your order and estimated delivery date.',
    href: '/account/orders',
    gradient: 'from-blue-500 to-cyan-500',
  },
  {
    icon: Truck,
    title: 'Shipping Info',
    description: 'Learn about our shipping methods, rates, and delivery timeframes.',
    href: '/support/shipping',
    gradient: 'from-emerald-500 to-teal-500',
  },
  {
    icon: RefreshCw,
    title: 'Returns & Exchanges',
    description: 'Start a return or exchange. Free returns within 30 days of delivery.',
    href: '/support/returns',
    gradient: 'from-amber-500 to-orange-500',
  },
  {
    icon: CreditCard,
    title: 'Payment Issues',
    description: 'Troubleshoot payment problems, refunds, and billing questions.',
    href: '/support/payment',
    gradient: 'from-purple-500 to-pink-500',
  },
  {
    icon: User,
    title: 'Account Help',
    description: 'Manage your account settings, passwords, and preferences.',
    href: '/account',
    gradient: 'from-indigo-500 to-violet-500',
  },
  {
    icon: HeadphonesIcon,
    title: 'Contact Us',
    description: 'Get in touch with our support team. We are here to help.',
    href: '#contact-form',
    gradient: 'from-rose-500 to-red-500',
  },
];

const faqCategories = [
  {
    category: 'Orders',
    questions: [
      { q: 'How do I place an order?', a: 'Browse our catalog, add items to your cart, and proceed to checkout. You will need to provide shipping and payment information to complete your purchase.' },
      { q: 'Can I modify or cancel my order?', a: 'Orders can be modified or canceled within 1 hour of placement. Contact our support team immediately for assistance.' },
      { q: 'How do I track my order?', a: 'Once your order ships, you will receive a tracking number via email. You can also track orders from your account dashboard.' },
    ],
  },
  {
    category: 'Shipping',
    questions: [
      { q: 'What shipping options are available?', a: 'We offer standard (5-8 business days), expedited (2-3 business days), and overnight (next business day) shipping options.' },
      { q: 'Do you offer free shipping?', a: 'Free standard shipping is available on all orders over $75. Expedited and overnight shipping rates are calculated at checkout.' },
      { q: 'Do you ship internationally?', a: 'Yes, we ship to over 50 countries worldwide. International shipping rates and delivery times vary by destination.' },
    ],
  },
  {
    category: 'Returns',
    questions: [
      { q: 'What is your return policy?', a: 'We accept returns within 30 days of delivery. Items must be unused and in their original packaging. Refunds are processed within 5-7 business days.' },
      { q: 'How do I start a return?', a: 'Visit your account orders page, select the item you want to return, and follow the return instructions. You will receive a prepaid return label.' },
      { q: 'Do you offer exchanges?', a: 'Yes, we offer free exchanges for size or color variations. Exchange orders are processed immediately upon return scan.' },
    ],
  },
  {
    category: 'Payment',
    questions: [
      { q: 'What payment methods do you accept?', a: 'We accept Visa, Mastercard, American Express, Discover, PayPal, Apple Pay, Google Pay, and Shop Pay.' },
      { q: 'When will my card be charged?', a: 'Your card is charged at the time of purchase. For pre-orders, your card is charged when the item ships.' },
      { q: 'Is my payment information secure?', a: 'Absolutely. We use 256-bit SSL encryption and comply with PCI DSS standards. Your payment data is never stored on our servers.' },
    ],
  },
];

const supportHours = [
  { day: 'Monday - Friday', hours: '8:00 AM - 8:00 PM EST' },
  { day: 'Saturday', hours: '9:00 AM - 6:00 PM EST' },
  { day: 'Sunday', hours: '10:00 AM - 4:00 PM EST' },
];

export default function SupportPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [formData, setFormData] = useState({ name: '', email: '', orderNumber: '', subject: '', message: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSearch = useCallback((e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      window.location.href = `/support/faq?q=${encodeURIComponent(searchQuery.trim())}`;
    }
  }, [searchQuery]);

  const handleFormChange = useCallback((field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  }, []);

  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.subject || !formData.message) {
      toast.error('Please fill in all required fields');
      return;
    }
    setIsSubmitting(true);
    await new Promise((r) => setTimeout(r, 2000));
    setIsSubmitting(false);
    setSubmitted(true);
    toast.success('Message submitted successfully! We will respond within 24 hours.');
  }, [formData]);

  const filteredFAQs = faqCategories
    .map((cat) => ({
      ...cat,
      questions: cat.questions.filter(
        (item) =>
          item.q.toLowerCase().includes(searchQuery.toLowerCase()) ||
          item.a.toLowerCase().includes(searchQuery.toLowerCase())
      ),
    }))
    .filter((cat) => cat.questions.length > 0);

  return (
    <div className="min-h-screen bg-background">
      <section className="relative overflow-hidden bg-gradient-to-br from-primary/10 via-purple-500/5 to-accent/10 py-20 sm:py-28">
        <div className="pointer-events-none absolute -left-40 -top-40 h-[600px] w-[600px] rounded-full bg-primary/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-40 -right-40 h-[500px] w-[500px] rounded-full bg-accent/10 blur-3xl" />

        <div className="relative mx-auto max-w-3xl px-4 text-center sm:px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10">
              <HeadphonesIcon className="h-8 w-8 text-primary" />
            </div>
            <h1 className="mb-4 text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl lg:text-6xl">
              How can we{' '}
              <span className="bg-gradient-to-r from-primary via-purple-500 to-accent bg-clip-text text-transparent">
                help you?
              </span>
            </h1>
            <p className="mb-8 text-lg text-muted-foreground">
              Search our FAQ, browse help topics, or get in touch with our support team.
            </p>
          </motion.div>

          <motion.form
            onSubmit={handleSearch}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="relative mx-auto max-w-2xl"
          >
            <Search className="pointer-events-none absolute left-5 top-1/2 h-6 w-6 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Search for answers..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-14 rounded-2xl border-2 pl-14 pr-36 text-base shadow-lg shadow-primary/5 focus-visible:shadow-xl focus-visible:shadow-primary/10"
            />
            <Button
              type="submit"
              size="lg"
              className="absolute right-2 top-1/2 -translate-y-1/2 gap-2 rounded-xl px-6"
            >
              <Search className="h-4 w-4" />
              Search
            </Button>
          </motion.form>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mb-12 text-center"
        >
          <h2 className="text-3xl font-bold text-foreground">Quick Help</h2>
          <p className="mt-2 text-muted-foreground">Choose a topic to get started</p>
        </motion.div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {quickHelpCards.map((card, i) => {
            const Icon = card.icon;
            return (
              <motion.div
                key={card.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
              >
                <Link
                  href={card.href}
                  className="group relative block overflow-hidden rounded-2xl border bg-card p-6 transition-all hover:-translate-y-1 hover:shadow-lg"
                >
                  <div className={cn(
                    'mb-4 inline-flex rounded-xl bg-gradient-to-br p-3 text-white shadow-sm',
                    card.gradient
                  )}>
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="mb-2 text-lg font-semibold text-foreground group-hover:text-primary transition-colors">
                    {card.title}
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {card.description}
                  </p>
                  <div className="mt-4 flex items-center gap-1 text-sm font-medium text-primary opacity-0 transition-all group-hover:opacity-100">
                    Learn more
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </section>

      <section className="bg-muted/30 py-20">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mb-12 text-center"
          >
            <h2 className="text-3xl font-bold text-foreground">Frequently Asked Questions</h2>
            <p className="mt-2 text-muted-foreground">Quick answers to common questions</p>
          </motion.div>

          <Accordion type="single" collapsible className="w-full">
            {filteredFAQs.map((cat) => (
              <div key={cat.category} className="mb-8 last:mb-0">
                <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                  {cat.category}
                </h3>
                {cat.questions.map((item) => (
                  <AccordionItem key={item.q} value={item.q} className="border-b border-border/50">
                    <AccordionTrigger className="text-left text-base font-medium text-foreground hover:text-primary hover:no-underline">
                      {item.q}
                    </AccordionTrigger>
                    <AccordionContent className="text-muted-foreground leading-relaxed">
                      {item.a}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </div>
            ))}
          </Accordion>

          {filteredFAQs.length === 0 && (
            <div className="flex flex-col items-center py-12 text-center">
              <HelpCircle className="mb-3 h-12 w-12 text-muted-foreground/40" />
              <p className="text-muted-foreground">No FAQs match your search.</p>
            </div>
          )}

          <div className="mt-10 text-center">
            <p className="text-sm text-muted-foreground">
              Can&apos;t find what you&apos;re looking for?{' '}
              <Link href="/support/faq" className="font-medium text-primary hover:underline">
                View all FAQs
              </Link>
            </p>
          </div>
        </div>
      </section>

      <section id="contact-form" className="py-20">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <div className="grid gap-12 lg:grid-cols-5">
            <div className="lg:col-span-3">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
              >
                <h2 className="text-3xl font-bold text-foreground">Contact Us</h2>
                <p className="mt-2 text-muted-foreground">
                  Fill out the form below and we will get back to you within 24 hours.
                </p>
              </motion.div>

              {submitted ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="mt-8 rounded-2xl border border-emerald-200 bg-emerald-50 p-8 text-center dark:border-emerald-900 dark:bg-emerald-950/30"
                >
                  <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 dark:bg-emerald-900/50">
                    <Check className="h-8 w-8 text-emerald-600 dark:text-emerald-400" />
                  </div>
                  <h3 className="text-xl font-semibold text-emerald-800 dark:text-emerald-300">
                    Message Sent!
                  </h3>
                  <p className="mt-2 text-emerald-600 dark:text-emerald-400">
                    Thank you for reaching out. Our team will respond within 24 hours.
                  </p>
                  <Button
                    variant="outline"
                    className="mt-6"
                    onClick={() => {
                      setSubmitted(false);
                      setFormData({ name: '', email: '', orderNumber: '', subject: '', message: '' });
                    }}
                  >
                    Send another message
                  </Button>
                </motion.div>
              ) : (
                <form onSubmit={handleSubmit} className="mt-8 space-y-5">
                  <div className="grid gap-5 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="name">Name *</Label>
                      <Input
                        id="name"
                        placeholder="John Doe"
                        value={formData.name}
                        onChange={(e) => handleFormChange('name', e.target.value)}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="email">Email *</Label>
                      <Input
                        id="email"
                        type="email"
                        placeholder="john@example.com"
                        value={formData.email}
                        onChange={(e) => handleFormChange('email', e.target.value)}
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="orderNumber">Order Number (optional)</Label>
                    <Input
                      id="orderNumber"
                      placeholder="NC-XXXXXXXX"
                      value={formData.orderNumber}
                      onChange={(e) => handleFormChange('orderNumber', e.target.value)}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="subject">Subject *</Label>
                    <Input
                      id="subject"
                      placeholder="How can we help you?"
                      value={formData.subject}
                      onChange={(e) => handleFormChange('subject', e.target.value)}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="message">Message *</Label>
                    <textarea
                      id="message"
                      rows={5}
                      placeholder="Describe your issue in detail..."
                      value={formData.message}
                      onChange={(e) => handleFormChange('message', e.target.value)}
                      required
                      className="flex w-full rounded-lg border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 resize-y min-h-[120px]"
                    />
                  </div>

                  <Button
                    type="submit"
                    size="lg"
                    disabled={isSubmitting}
                    className="w-full gap-2 sm:w-auto"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Sending...
                      </>
                    ) : (
                      <>
                        <Send className="h-4 w-4" />
                        Submit Message
                      </>
                    )}
                  </Button>
                </form>
              )}
            </div>

            <div className="lg:col-span-2">
              <div className="sticky top-24 space-y-6">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  className="rounded-2xl border bg-card p-6"
                >
                  <div className="mb-4 flex items-center gap-2">
                    <MessageCircle className="h-5 w-5 text-primary" />
                    <h3 className="font-semibold">Live Chat</h3>
                  </div>
                  <p className="mb-4 text-sm text-muted-foreground">
                    Chat with a support agent in real-time. Average wait time: 2 minutes.
                  </p>
                  <Button className="w-full gap-2">
                    <MessageCircle className="h-4 w-4" />
                    Start Live Chat
                  </Button>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.1 }}
                  className="rounded-2xl border bg-card p-6"
                >
                  <div className="mb-4 flex items-center gap-2">
                    <Clock className="h-5 w-5 text-primary" />
                    <h3 className="font-semibold">Support Hours</h3>
                  </div>
                  <div className="space-y-2 text-sm">
                    {supportHours.map((item) => (
                      <div key={item.day} className="flex items-center justify-between">
                        <span className="text-muted-foreground">{item.day}</span>
                        <span className="font-medium text-foreground">{item.hours}</span>
                      </div>
                    ))}
                  </div>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.2 }}
                  className="rounded-2xl border bg-card p-6"
                >
                  <div className="mb-4 flex items-center gap-2">
                    <Sparkles className="h-5 w-5 text-primary" />
                    <h3 className="font-semibold">Response Time</h3>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    We aim to respond to all inquiries within <span className="font-medium text-foreground">24 hours</span>.
                    Most issues are resolved within <span className="font-medium text-foreground">4-6 hours</span> during business hours.
                  </p>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.3 }}
                  className="rounded-2xl border bg-card p-6"
                >
                  <h3 className="mb-4 font-semibold">Contact Info</h3>
                  <div className="space-y-3">
                    <div className="flex items-center gap-3 text-sm">
                      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10">
                        <Phone className="h-4 w-4 text-primary" />
                      </div>
                      <div>
                        <p className="font-medium text-foreground">+1 (800) 123-4567</p>
                        <p className="text-xs text-muted-foreground">Toll-free</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 text-sm">
                      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10">
                        <Mail className="h-4 w-4 text-primary" />
                      </div>
                      <div>
                        <p className="font-medium text-foreground">support@novacommerce.com</p>
                        <p className="text-xs text-muted-foreground">Email support</p>
                      </div>
                    </div>
                  </div>
                </motion.div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
