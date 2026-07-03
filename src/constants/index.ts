import type {
  NavItem,
  SortOption,
  OrderStatus,
  DeliveryOption,
} from '@/types';

export const NAV_ITEMS: NavItem[] = [
  {
    label: 'New Releases',
    href: '/products?sort=newest',
  },
  {
    label: 'Men',
    href: '/products?category=men',
    children: [
      {
        label: 'Clothing',
        href: '/products?category=men&subcategory=clothing',
        children: [
          { label: 'T-Shirts', href: '/products?category=men&subcategory=t-shirts' },
          { label: 'Shirts', href: '/products?category=men&subcategory=shirts' },
          { label: 'Jackets', href: '/products?category=men&subcategory=jackets' },
          { label: 'Hoodies', href: '/products?category=men&subcategory=hoodies' },
          { label: 'Suits', href: '/products?category=men&subcategory=suits' },
          { label: 'Jeans', href: '/products?category=men&subcategory=jeans' },
          { label: 'Trousers', href: '/products?category=men&subcategory=trousers' },
          { label: 'Shorts', href: '/products?category=men&subcategory=shorts' },
        ],
      },
      {
        label: 'Shoes',
        href: '/products?category=men&subcategory=shoes',
        children: [
          { label: 'Sneakers', href: '/products?category=men&subcategory=sneakers' },
          { label: 'Formal', href: '/products?category=men&subcategory=formal-shoes' },
          { label: 'Boots', href: '/products?category=men&subcategory=boots' },
          { label: 'Sandals', href: '/products?category=men&subcategory=sandals' },
          { label: 'Loafers', href: '/products?category=men&subcategory=loafers' },
        ],
      },
      {
        label: 'Accessories',
        href: '/products?category=men&subcategory=accessories',
        children: [
          { label: 'Watches', href: '/products?category=men&subcategory=watches' },
          { label: 'Belts', href: '/products?category=men&subcategory=belts' },
          { label: 'Wallets', href: '/products?category=men&subcategory=wallets' },
          { label: 'Bags', href: '/products?category=men&subcategory=bags' },
          { label: 'Sunglasses', href: '/products?category=men&subcategory=sunglasses' },
          { label: 'Caps', href: '/products?category=men&subcategory=caps' },
          { label: 'Ties', href: '/products?category=men&subcategory=ties' },
        ],
      },
      {
        label: 'Sportswear',
        href: '/products?category=men&subcategory=sportswear',
        children: [
          { label: 'Activewear', href: '/products?category=men&subcategory=activewear' },
          { label: 'Running', href: '/products?category=men&subcategory=running' },
          { label: 'Training', href: '/products?category=men&subcategory=training' },
          { label: 'Swimwear', href: '/products?category=men&subcategory=swimwear' },
        ],
      },
    ],
    featured: {
      title: 'Featured',
      items: [
        { label: 'New Arrivals', href: '/products?category=men&sort=newest', image: '/assets/images/featured/men-new.jpg' },
        { label: 'Best Sellers', href: '/products?category=men&sort=popular', image: '/assets/images/featured/men-bestsellers.jpg' },
        { label: 'Summer Collection', href: '/products?category=men&tags=summer', image: '/assets/images/featured/men-summer.jpg' },
      ],
    },
  },
  {
    label: 'Women',
    href: '/products?category=women',
    children: [
      {
        label: 'Clothing',
        href: '/products?category=women&subcategory=clothing',
        children: [
          { label: 'Dresses', href: '/products?category=women&subcategory=dresses' },
          { label: 'Tops', href: '/products?category=women&subcategory=tops' },
          { label: 'Blouses', href: '/products?category=women&subcategory=blouses' },
          { label: 'Jackets', href: '/products?category=women&subcategory=jackets' },
          { label: 'Cardigans', href: '/products?category=women&subcategory=cardigans' },
          { label: 'Jeans', href: '/products?category=women&subcategory=jeans' },
          { label: 'Skirts', href: '/products?category=women&subcategory=skirts' },
          { label: 'Trousers', href: '/products?category=women&subcategory=trousers' },
          { label: 'Shorts', href: '/products?category=women&subcategory=shorts' },
          { label: 'Jumpsuits', href: '/products?category=women&subcategory=jumpsuits' },
        ],
      },
      {
        label: 'Shoes',
        href: '/products?category=women&subcategory=shoes',
        children: [
          { label: 'Heels', href: '/products?category=women&subcategory=heels' },
          { label: 'Flats', href: '/products?category=women&subcategory=flats' },
          { label: 'Sneakers', href: '/products?category=women&subcategory=sneakers' },
          { label: 'Boots', href: '/products?category=women&subcategory=boots' },
          { label: 'Sandals', href: '/products?category=women&subcategory=sandals' },
          { label: 'Wedges', href: '/products?category=women&subcategory=wedges' },
        ],
      },
      {
        label: 'Accessories',
        href: '/products?category=women&subcategory=accessories',
        children: [
          { label: 'Handbags', href: '/products?category=women&subcategory=handbags' },
          { label: 'Jewelry', href: '/products?category=women&subcategory=jewelry' },
          { label: 'Watches', href: '/products?category=women&subcategory=watches' },
          { label: 'Scarves', href: '/products?category=women&subcategory=scarves' },
          { label: 'Belts', href: '/products?category=women&subcategory=belts' },
          { label: 'Sunglasses', href: '/products?category=women&subcategory=sunglasses' },
          { label: 'Hats', href: '/products?category=women&subcategory=hats' },
        ],
      },
      {
        label: 'Sportswear',
        href: '/products?category=women&subcategory=sportswear',
        children: [
          { label: 'Activewear', href: '/products?category=women&subcategory=activewear' },
          { label: 'Yoga', href: '/products?category=women&subcategory=yoga' },
          { label: 'Running', href: '/products?category=women&subcategory=running' },
          { label: 'Swimwear', href: '/products?category=women&subcategory=swimwear' },
        ],
      },
    ],
    featured: {
      title: 'Featured',
      items: [
        { label: 'New Arrivals', href: '/products?category=women&sort=newest', image: '/assets/images/featured/women-new.jpg' },
        { label: 'Best Sellers', href: '/products?category=women&sort=popular', image: '/assets/images/featured/women-bestsellers.jpg' },
        { label: 'Summer Collection', href: '/products?category=women&tags=summer', image: '/assets/images/featured/women-summer.jpg' },
      ],
    },
  },
  {
    label: 'Kids',
    href: '/products?category=kids',
    children: [
      {
        label: 'Boys',
        href: '/products?category=kids&subcategory=boys',
        children: [
          { label: 'T-Shirts', href: '/products?category=kids&subcategory=boys-t-shirts' },
          { label: 'Shirts', href: '/products?category=kids&subcategory=boys-shirts' },
          { label: 'Pants', href: '/products?category=kids&subcategory=boys-pants' },
          { label: 'Shorts', href: '/products?category=kids&subcategory=boys-shorts' },
          { label: 'Jackets', href: '/products?category=kids&subcategory=boys-jackets' },
          { label: 'Shoes', href: '/products?category=kids&subcategory=boys-shoes' },
        ],
      },
      {
        label: 'Girls',
        href: '/products?category=kids&subcategory=girls',
        children: [
          { label: 'Dresses', href: '/products?category=kids&subcategory=girls-dresses' },
          { label: 'Tops', href: '/products?category=kids&subcategory=girls-tops' },
          { label: 'Skirts', href: '/products?category=kids&subcategory=girls-skirts' },
          { label: 'Pants', href: '/products?category=kids&subcategory=girls-pants' },
          { label: 'Jackets', href: '/products?category=kids&subcategory=girls-jackets' },
          { label: 'Shoes', href: '/products?category=kids&subcategory=girls-shoes' },
        ],
      },
      {
        label: 'Baby',
        href: '/products?category=kids&subcategory=baby',
        children: [
          { label: 'Onesies', href: '/products?category=kids&subcategory=onesies' },
          { label: 'Sets', href: '/products?category=kids&subcategory=baby-sets' },
          { label: 'Sleepwear', href: '/products?category=kids&subcategory=baby-sleepwear' },
          { label: 'Accessories', href: '/products?category=kids&subcategory=baby-accessories' },
        ],
      },
      {
        label: 'Toys',
        href: '/products?category=kids&subcategory=toys',
        children: [
          { label: 'Educational', href: '/products?category=kids&subcategory=educational-toys' },
          { label: 'Outdoor', href: '/products?category=kids&subcategory=outdoor-toys' },
          { label: 'Dolls & Action Figures', href: '/products?category=kids&subcategory=dolls-action-figures' },
          { label: 'Games', href: '/products?category=kids&subcategory=games' },
        ],
      },
    ],
    featured: {
      title: 'Featured',
      items: [
        { label: 'New Arrivals', href: '/products?category=kids&sort=newest', image: '/assets/images/featured/kids-new.jpg' },
        { label: 'Best Sellers', href: '/products?category=kids&sort=popular', image: '/assets/images/featured/kids-bestsellers.jpg' },
        { label: 'Back to School', href: '/products?category=kids&tags=back-to-school', image: '/assets/images/featured/kids-school.jpg' },
      ],
    },
  },
  {
    label: 'Sale',
    href: '/products?discount=20',
    badge: 'Up to 70%',
  },
  {
    label: 'Collections',
    href: '/collections',
  },
  {
    label: 'Brands',
    href: '/brands',
  },
];

export const SORT_OPTIONS = [
  { label: 'Newest', value: 'newest' as const },
  { label: 'Price: Low to High', value: 'price_asc' as const },
  { label: 'Price: High to Low', value: 'price_desc' as const },
  { label: 'Highest Rated', value: 'rating' as const },
  { label: 'Most Popular', value: 'popular' as const },
  { label: 'Biggest Discount', value: 'discount' as const },
];

export const ITEMS_PER_PAGE = 12;

export const MAX_QUANTITY = 99;

export const FREE_SHIPPING_THRESHOLD = 75;

export const TAX_RATE = 0.08;

export const SUPPORTED_CURRENCIES = ['USD', 'EUR', 'GBP', 'CAD', 'AUD', 'JPY'] as const;

export const DEFAULT_CURRENCY = 'USD';

export const SUPPORTED_LANGUAGES = ['en', 'es', 'fr', 'de', 'ja', 'zh'] as const;

export const DEFAULT_LANGUAGE = 'en';

export const PRODUCT_PLACEHOLDER_IMAGE = '/assets/images/placeholder.svg';

export const STORE_NAME = 'NovaCommerce';

export const STORE_TAGLINE = 'Premium Essentials for Modern Living';

export const SUPPORT_EMAIL = 'support@novacommerce.com';

export const SUPPORT_PHONE = '+1 (800) 123-4567';

export const REVIEW_STARS_LABELS = ['Poor', 'Fair', 'Good', 'Very Good', 'Excellent'] as const;

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  pending: 'Pending',
  confirmed: 'Confirmed',
  processing: 'Processing',
  shipped: 'Shipped',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
  returned: 'Returned',
};

export const ORDER_STATUS_COLORS: Record<OrderStatus, string> = {
  pending: 'text-yellow-500 bg-yellow-50 border-yellow-200',
  confirmed: 'text-blue-500 bg-blue-50 border-blue-200',
  processing: 'text-indigo-500 bg-indigo-50 border-indigo-200',
  shipped: 'text-purple-500 bg-purple-50 border-purple-200',
  delivered: 'text-emerald-500 bg-emerald-50 border-emerald-200',
  cancelled: 'text-red-500 bg-red-50 border-red-200',
  returned: 'text-orange-500 bg-orange-50 border-orange-200',
};

export const DELIVERY_OPTIONS: DeliveryOption[] = [
  {
    id: 'standard',
    name: 'Standard Delivery',
    description: '5-7 business days',
    price: 0,
    estimatedDays: '5-7',
  },
  {
    id: 'express',
    name: 'Express Delivery',
    description: '2-3 business days',
    price: 9.99,
    estimatedDays: '2-3',
  },
  {
    id: 'next_day',
    name: 'Next Day Delivery',
    description: 'Order before 2PM',
    price: 19.99,
    estimatedDays: '1',
  },
];

export const FOOTER_LINKS = {
  shop: {
    title: 'Shop',
    links: [
      { label: 'New Releases', href: '/products?sort=newest' },
      { label: 'Men', href: '/products?category=men' },
      { label: 'Women', href: '/products?category=women' },
      { label: 'Kids', href: '/products?category=kids' },
      { label: 'Sale', href: '/products?discount=20' },
      { label: 'Brands', href: '/brands' },
      { label: 'Collections', href: '/collections' },
      { label: 'Gift Cards', href: '/gift-cards' },
    ],
  },
  support: {
    title: 'Support',
    links: [
      { label: 'Help Center', href: '/support' },
      { label: 'FAQ', href: '/support/faq' },
      { label: 'Shipping & Delivery', href: '/support/shipping' },
      { label: 'Returns & Exchanges', href: '/support/returns' },
      { label: 'Order Tracking', href: '/account/orders' },
      { label: 'Contact Us', href: '/support/contact' },
      { label: 'Size Guide', href: '/support/size-guide' },
    ],
  },
  company: {
    title: 'Company',
    links: [
      { label: 'About Us', href: '/about' },
      { label: 'Careers', href: '/careers' },
      { label: 'Press', href: '/press' },
      { label: 'Sustainability', href: '/sustainability' },
      { label: 'Affiliates', href: '/affiliates' },
      { label: 'Terms & Conditions', href: '/terms' },
      { label: 'Privacy Policy', href: '/privacy' },
    ],
  },
} as const;

export const SOCIAL_LINKS = {
  facebook: { label: 'Facebook', href: 'https://facebook.com/novacommerce', icon: 'facebook' },
  twitter: { label: 'X (Twitter)', href: 'https://x.com/novacommerce', icon: 'twitter' },
  instagram: { label: 'Instagram', href: 'https://instagram.com/novacommerce', icon: 'instagram' },
  youtube: { label: 'YouTube', href: 'https://youtube.com/@novacommerce', icon: 'youtube' },
  pinterest: { label: 'Pinterest', href: 'https://pinterest.com/novacommerce', icon: 'pinterest' },
  tiktok: { label: 'TikTok', href: 'https://tiktok.com/@novacommerce', icon: 'tiktok' },
} as const;

export const COUNTRY_CODES = [
  { code: 'US', name: 'United States', phoneCode: '+1' },
  { code: 'GB', name: 'United Kingdom', phoneCode: '+44' },
  { code: 'CA', name: 'Canada', phoneCode: '+1' },
  { code: 'AU', name: 'Australia', phoneCode: '+61' },
  { code: 'DE', name: 'Germany', phoneCode: '+49' },
  { code: 'FR', name: 'France', phoneCode: '+33' },
  { code: 'IT', name: 'Italy', phoneCode: '+39' },
  { code: 'ES', name: 'Spain', phoneCode: '+34' },
  { code: 'JP', name: 'Japan', phoneCode: '+81' },
  { code: 'CN', name: 'China', phoneCode: '+86' },
  { code: 'IN', name: 'India', phoneCode: '+91' },
  { code: 'BR', name: 'Brazil', phoneCode: '+55' },
  { code: 'MX', name: 'Mexico', phoneCode: '+52' },
  { code: 'NL', name: 'Netherlands', phoneCode: '+31' },
  { code: 'SE', name: 'Sweden', phoneCode: '+46' },
  { code: 'NO', name: 'Norway', phoneCode: '+47' },
  { code: 'DK', name: 'Denmark', phoneCode: '+45' },
  { code: 'FI', name: 'Finland', phoneCode: '+358' },
  { code: 'SG', name: 'Singapore', phoneCode: '+65' },
  { code: 'AE', name: 'United Arab Emirates', phoneCode: '+971' },
] as const;

export const COMMAND_PALETTE_ITEMS = [
  { id: 'go-home', label: 'Go to Home', href: '/', shortcut: 'G H', category: 'Navigation' },
  { id: 'go-products', label: 'Browse Products', href: '/products', shortcut: 'G P', category: 'Navigation' },
  { id: 'go-cart', label: 'View Cart', href: '/cart', shortcut: 'G C', category: 'Navigation' },
  { id: 'go-orders', label: 'My Orders', href: '/account/orders', shortcut: 'G O', category: 'Navigation' },
  { id: 'go-wishlist', label: 'Wishlist', href: '/account/wishlist', shortcut: 'G W', category: 'Navigation' },
  { id: 'go-account', label: 'Account Settings', href: '/account', shortcut: 'G A', category: 'Navigation' },
  { id: 'go-support', label: 'Help & Support', href: '/support', shortcut: 'G S', category: 'Navigation' },
  { id: 'go-faq', label: 'FAQ', href: '/support/faq', shortcut: 'G F', category: 'Navigation' },
  { id: 'go-new', label: 'New Releases', href: '/products?sort=newest', shortcut: '', category: 'Shop' },
  { id: 'go-sale', label: 'Sale Items', href: '/products?discount=20', shortcut: '', category: 'Shop' },
  { id: 'go-brands', label: 'Browse Brands', href: '/brands', shortcut: '', category: 'Shop' },
  { id: 'go-collections', label: 'Collections', href: '/collections', shortcut: '', category: 'Shop' },
  { id: 'theme-light', label: 'Switch to Light Mode', href: '', shortcut: '', category: 'Theme' },
  { id: 'theme-dark', label: 'Switch to Dark Mode', href: '', shortcut: '', category: 'Theme' },
  { id: 'theme-system', label: 'Use System Theme', href: '', shortcut: '', category: 'Theme' },
] as const;
