'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Share2, Link, Check, Facebook, Twitter, Mail, Copy } from 'lucide-react';
import { cn } from '@/utils';

interface ShareButtonProps {
  title: string;
  text?: string;
  url?: string;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'icon' | 'button';
  className?: string;
}

const socialShares = [
  {
    name: 'Facebook',
    icon: Facebook,
    getUrl: (u: string, t: string) => `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(u)}&quote=${encodeURIComponent(t)}`,
  },
  {
    name: 'X (Twitter)',
    icon: Twitter,
    getUrl: (u: string, t: string) => `https://twitter.com/intent/tweet?url=${encodeURIComponent(u)}&text=${encodeURIComponent(t)}`,
  },
  {
    name: 'Email',
    icon: Mail,
    getUrl: (u: string, t: string, d?: string) => `mailto:?subject=${encodeURIComponent(t)}&body=${encodeURIComponent(d || '')}%0A%0A${encodeURIComponent(u)}`,
  },
];

export function ShareButton({
  title,
  text,
  url = typeof window !== 'undefined' ? window.location.href : '',
  size = 'md',
  variant = 'icon',
  className,
}: ShareButtonProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleNativeShare = async () => {
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({ title, text, url });
        return;
      } catch {
        // fallback to popup
      }
    }
    setIsOpen((prev) => !prev);
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* empty */
    }
  };

  return (
    <div className={cn('relative', className)}>
      <motion.button
        whileTap={{ scale: 0.9 }}
        type="button"
        onClick={handleNativeShare}
        className={cn(
          'inline-flex items-center justify-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
          variant === 'icon'
            ? cn(
                size === 'sm' ? 'h-8 w-8' : size === 'md' ? 'h-10 w-10' : 'h-12 w-12',
                'bg-background/80 text-muted-foreground hover:bg-accent hover:text-accent-foreground'
              )
            : 'gap-2 rounded-lg px-4 text-sm font-medium text-muted-foreground hover:text-accent-foreground',
          className
        )}
        aria-label="Share"
      >
        <Share2 className={size === 'sm' ? 'h-3.5 w-3.5' : size === 'lg' ? 'h-5 w-5' : 'h-4 w-4'} />
        {variant === 'button' && 'Share'}
      </motion.button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: -5 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: -5 }}
            transition={{ duration: 0.15 }}
            className="absolute right-0 top-full z-50 mt-2 min-w-[200px] rounded-xl border bg-popover p-2 shadow-lg"
          >
            <div className="space-y-1">
              {socialShares.map((s) => (
                <a
                  key={s.name}
                  href={s.getUrl(url, title, text)}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => {
                    e.preventDefault();
                    window.open(s.getUrl(url, title, text), s.name, 'width=600,height=400');
                  }}
                  className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-foreground transition-colors hover:bg-accent"
                >
                  <s.icon className="h-4 w-4 shrink-0" />
                  {s.name}
                </a>
              ))}

              <button
                type="button"
                onClick={handleCopyLink}
                className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-foreground transition-colors hover:bg-accent"
              >
                {copied ? (
                  <Check className="h-4 w-4 shrink-0 text-emerald-500" />
                ) : (
                  <Copy className="h-4 w-4 shrink-0" />
                )}
                {copied ? 'Copied!' : 'Copy Link'}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
