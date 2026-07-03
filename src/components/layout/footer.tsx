'use client';

import { useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  ArrowUp,
  ChevronDown,
  Globe,
  DollarSign,
  Mail,
  Twitter,
  Instagram,
  Youtube,
  Facebook,
  Linkedin,
  Github,
  ArrowRight,
  Check,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { STORE_NAME, STORE_TAGLINE, FOOTER_LINKS, SOCIAL_LINKS } from '@/constants';
import { cn } from '@/utils';

const socialIcons: Record<string, React.ComponentType<{ className?: string }>> = {
  facebook: Facebook,
  twitter: Twitter,
  instagram: Instagram,
  youtube: Youtube,
  linkedin: Linkedin,
  github: Github,
};

const paymentIcons = [
  { name: 'Visa', gradient: 'from-blue-600 to-blue-400' },
  { name: 'Mastercard', gradient: 'from-orange-500 to-red-500' },
  { name: 'Amex', gradient: 'from-blue-500 to-cyan-400' },
  { name: 'PayPal', gradient: 'from-blue-600 to-indigo-500' },
  { name: 'Apple Pay', gradient: 'from-gray-800 to-gray-600' },
  { name: 'Google Pay', gradient: 'from-blue-500 to-green-400' },
];

function BackToTop() {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <motion.button
      onClick={scrollToTop}
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.95 }}
      className="flex h-10 w-10 items-center justify-center rounded-full border bg-background shadow-sm transition-colors hover:bg-accent"
      aria-label="Back to top"
    >
      <ArrowUp className="h-4 w-4" />
    </motion.button>
  );
}

function NewsletterForm() {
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
    <form onSubmit={handleSubmit} className="relative">
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="h-10 pl-10"
            required
            aria-label="Email for newsletter"
          />
        </div>
        <Button
          type="submit"
          size="sm"
          className={cn(
            'h-10 gap-1 transition-all',
            subscribed && 'bg-emerald-500 hover:bg-emerald-500'
          )}
        >
          {subscribed ? (
            <>
              <Check className="h-4 w-4" />
              Done
            </>
          ) : (
            <>
              Subscribe
              <ArrowRight className="h-3.5 w-3.5" />
            </>
          )}
        </Button>
      </div>
    </form>
  );
}

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.05 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4 } },
};

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="relative border-t bg-background">
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-transparent via-primary/[0.02] to-transparent" />

      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-100px' }}
          className="relative grid gap-10 py-16 sm:grid-cols-2 lg:grid-cols-5 lg:gap-8"
        >
          <motion.div variants={itemVariants} className="sm:col-span-2 lg:col-span-1">
            <Link href="/" className="inline-flex items-center gap-1.5 text-xl font-bold tracking-tight">
              <span className="bg-gradient-to-r from-primary via-purple-500 to-accent bg-clip-text text-transparent">
                Nova
              </span>
              <span className="text-foreground">Commerce</span>
            </Link>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              {STORE_TAGLINE}. Discover curated collections of premium products designed
              for style, comfort, and sustainability.
            </p>
            <div className="mt-5 flex items-center gap-2.5">
              {Object.entries(SOCIAL_LINKS).map(([key, social]) => {
                const Icon = socialIcons[social.icon] || socialIcons.facebook;
                return (
                  <Link
                    key={key}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex h-9 w-9 items-center justify-center rounded-full border transition-all hover:border-primary hover:bg-primary/10 hover:text-primary"
                    aria-label={social.label}
                  >
                    <Icon className="h-4 w-4" />
                  </Link>
                );
              })}
            </div>
            <div className="mt-6 flex items-center gap-2">
              <div className="flex -space-x-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-background bg-gradient-to-br from-amber-300 to-orange-400 text-[8px] font-bold text-white">A</div>
                <div className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-background bg-gradient-to-br from-gray-200 to-gray-400 text-[8px] font-bold text-white">S</div>
                <div className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-background bg-gradient-to-br from-emerald-400 to-teal-500 text-[8px] font-bold text-white">G</div>
              </div>
              <span className="text-xs text-muted-foreground">Trusted by 50K+ shoppers</span>
            </div>
          </motion.div>

          <motion.div variants={itemVariants}>
            <h3 className="mb-4 text-sm font-semibold tracking-wide text-foreground">
              {FOOTER_LINKS.shop.title}
            </h3>
            <ul className="space-y-2.5">
              {FOOTER_LINKS.shop.links.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </motion.div>

          <motion.div variants={itemVariants}>
            <h3 className="mb-4 text-sm font-semibold tracking-wide text-foreground">
              {FOOTER_LINKS.support.title}
            </h3>
            <ul className="space-y-2.5">
              {FOOTER_LINKS.support.links.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </motion.div>

          <motion.div variants={itemVariants}>
            <h3 className="mb-4 text-sm font-semibold tracking-wide text-foreground">
              {FOOTER_LINKS.company.title}
            </h3>
            <ul className="space-y-2.5">
              {FOOTER_LINKS.company.links.slice(0, 5).map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </motion.div>
        </motion.div>

        <div className="border-t" />

        <div className="grid gap-8 py-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-12">
          <div className="sm:col-span-2">
            <h3 className="mb-3 text-sm font-semibold tracking-wide text-foreground">
              Stay in the Loop
            </h3>
            <p className="mb-4 text-sm text-muted-foreground">
              Get early access to new arrivals, exclusive drops, and 10% off your first order.
            </p>
            <NewsletterForm />
          </div>

          <div>
            <h3 className="mb-3 text-sm font-semibold tracking-wide text-foreground">
              We Accept
            </h3>
            <div className="flex flex-wrap gap-2">
              {paymentIcons.map((payment) => (
                <div
                  key={payment.name}
                  className="flex h-8 items-center gap-1.5 rounded-lg border bg-muted/30 px-2.5 text-[10px] font-medium text-muted-foreground"
                >
                  <div className={cn('h-3 w-5 rounded bg-gradient-to-br', payment.gradient)} />
                  {payment.name}
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-3">
            <h3 className="text-sm font-semibold tracking-wide text-foreground">Settings</h3>
            <Select defaultValue="USD">
              <SelectTrigger className="h-9 w-full text-xs">
                <DollarSign className="mr-1 h-3.5 w-3.5" />
                <SelectValue />
                <ChevronDown className="ml-auto h-3.5 w-3.5 opacity-50" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="USD">USD - US Dollar</SelectItem>
                <SelectItem value="EUR">EUR - Euro</SelectItem>
                <SelectItem value="GBP">GBP - British Pound</SelectItem>
                <SelectItem value="JPY">JPY - Japanese Yen</SelectItem>
              </SelectContent>
            </Select>
            <Select defaultValue="en">
              <SelectTrigger className="h-9 w-full text-xs">
                <Globe className="mr-1 h-3.5 w-3.5" />
                <SelectValue />
                <ChevronDown className="ml-auto h-3.5 w-3.5 opacity-50" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="en">English</SelectItem>
                <SelectItem value="es">Español</SelectItem>
                <SelectItem value="fr">Français</SelectItem>
                <SelectItem value="de">Deutsch</SelectItem>
                <SelectItem value="ja">日本語</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="flex flex-col items-center justify-between gap-4 border-t py-6 sm:flex-row">
          <p className="text-xs text-muted-foreground">
            &copy; {currentYear} {STORE_NAME}. All rights reserved.
          </p>
          <div className="flex flex-wrap items-center gap-4">
            {FOOTER_LINKS.company.links.slice(5).map((link) => (
              <Link
                key={link.label}
                href={link.href}
                className="text-xs text-muted-foreground transition-colors hover:text-foreground"
              >
                {link.label}
              </Link>
            ))}
          </div>
          <BackToTop />
        </div>
      </div>
    </footer>
  );
}
