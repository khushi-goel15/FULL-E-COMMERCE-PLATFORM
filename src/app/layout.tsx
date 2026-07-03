import type { Metadata } from 'next';
import { Inter, Plus_Jakarta_Sans } from 'next/font/google';
import '@/styles/globals.css';
import { Providers } from '@/lib/providers';
import { Navbar } from '@/components/layout/navbar';
import { Footer } from '@/components/layout/footer';
import { MobileNav } from '@/components/layout/mobile-nav';
import { CommandPalette } from '@/components/layout/command-palette';
import { CartDrawer } from '@/components/layout/cart-drawer';
import { SearchOverlay } from '@/components/layout/search-overlay';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });
const jakarta = Plus_Jakarta_Sans({ subsets: ['latin'], variable: '--font-jakarta', display: 'swap' });

export const metadata: Metadata = {
  metadataBase: new URL('https://novacommerce.com'),
  title: { default: 'NovaCommerce - Premium Essentials for Modern Living', template: '%s | NovaCommerce' },
  description: 'Discover premium products for modern living. Shop the latest in fashion, electronics, home goods and more at NovaCommerce.',
  keywords: ['ecommerce', 'shop', 'online store', 'premium', 'fashion', 'electronics'],
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://novacommerce.com',
    siteName: 'NovaCommerce',
    title: 'NovaCommerce - Premium Essentials for Modern Living',
    description: 'Discover premium products for modern living.',
    images: [{ url: '/assets/images/og-image.png', width: 1200, height: 630 }],
  },
  twitter: { card: 'summary_large_image', title: 'NovaCommerce', description: 'Premium Essentials for Modern Living' },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.variable} ${jakarta.variable} font-sans antialiased`}>
        <Providers>
          <Navbar />
          <main className="min-h-screen">{children}</main>
          <Footer />
          <MobileNav />
          <CommandPalette />
          <CartDrawer />
          <SearchOverlay />
        </Providers>
      </body>
    </html>
  );
}
