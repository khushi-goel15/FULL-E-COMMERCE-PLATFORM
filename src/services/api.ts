import type {
  Product, Category, Brand, Review, Order, Address,
  FlashSale, SupportTicket, FAQ, Notification,
  PaginatedResponse, SearchFilters, User, Coupon,
  SearchSuggestion, ProductVariant,
} from '@/types';

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const randomId = () => Math.random().toString(36).substring(2, 15);
const randomBetween = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;

const now = new Date();
const daysAgo = (d: number) => new Date(now.getTime() - d * 86400000).toISOString();
const daysFromNow = (d: number) => new Date(now.getTime() + d * 86400000).toISOString();

const categories: Category[] = [
  { id: 'cat-1', name: 'Electronics', slug: 'electronics', image: 'https://images.unsplash.com/photo-1468495244123-6c6c332eeece?w=600&q=80&auto=format&fit=crop', productCount: 5 },
  { id: 'cat-2', name: 'Clothing', slug: 'clothing', image: 'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?w=600&q=80&auto=format&fit=crop', productCount: 5 },
  { id: 'cat-3', name: 'Shoes', slug: 'shoes', image: 'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=600&q=80&auto=format&fit=crop', productCount: 4 },
  { id: 'cat-4', name: 'Accessories', slug: 'accessories', image: 'https://images.unsplash.com/photo-1504215680853-50edf113e8d9?w=600&q=80&auto=format&fit=crop', productCount: 3 },
  { id: 'cat-5', name: 'Home & Living', slug: 'home-living', image: 'https://images.unsplash.com/photo-1616486338812-8ddefddc424d?w=600&q=80&auto=format&fit=crop', productCount: 3 },
  { id: 'cat-6', name: 'Beauty', slug: 'beauty', image: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=600&q=80&auto=format&fit=crop', productCount: 2 },
  { id: 'cat-7', name: 'Sports', slug: 'sports', image: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=600&q=80&auto=format&fit=crop', productCount: 2 },
  { id: 'cat-8', name: 'Books', slug: 'books', image: 'https://images.unsplash.com/photo-1495440639909-3df5b5b7f4c6?w=600&q=80&auto=format&fit=crop', productCount: 2 },
];

const brands: Brand[] = [
  { id: 'br-1', name: 'NovaTech', slug: 'novatech', logo: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=200&q=80&auto=format&fit=crop', description: 'Premium electronics and gadgets', productCount: 4 },
  { id: 'br-2', name: 'Apex Apparel', slug: 'apex-apparel', logo: 'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?w=200&q=80&auto=format&fit=crop', description: 'Modern fashion for everyone', productCount: 4 },
  { id: 'br-3', name: 'Stride', slug: 'stride', logo: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=200&q=80&auto=format&fit=crop', description: 'Innovative footwear', productCount: 3 },
  { id: 'br-4', name: 'Luxe & Co.', slug: 'luxe-co', logo: 'https://images.unsplash.com/photo-1504215680853-50edf113e8d9?w=200&q=80&auto=format&fit=crop', description: 'Timeless accessories', productCount: 2 },
  { id: 'br-5', name: 'Haven', slug: 'haven', logo: 'https://images.unsplash.com/photo-1616486338812-8ddefddc424d?w=200&q=80&auto=format&fit=crop', description: 'Beautiful home essentials', productCount: 3 },
  { id: 'br-6', name: 'Glow', slug: 'glow', logo: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=200&q=80&auto=format&fit=crop', description: 'Clean beauty products', productCount: 2 },
  { id: 'br-7', name: 'Pulse', slug: 'pulse', logo: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=200&q=80&auto=format&fit=crop', description: 'Performance sportswear', productCount: 2 },
  { id: 'br-8', name: 'Page & Quill', slug: 'page-quill', logo: 'https://images.unsplash.com/photo-1495440639909-3df5b5b7f4c6?w=200&q=80&auto=format&fit=crop', description: 'Books that inspire', productCount: 2 },
];

const makeVariant = (name: string, color: string, hex: string, priceOffset = 0, stock = 10): ProductVariant => ({
  id: `var-${randomId()}`,
  name,
  color,
  colorHex: hex,
  price: priceOffset > 0 ? undefined : undefined,
  stock,
  sku: `SKU-${randomId().toUpperCase()}`,
});

const products: Product[] = [
  {
    id: 'prod-1', name: 'UltraSlim Laptop Pro 15', slug: 'ultraslim-laptop-pro-15',
    description: 'Experience next-level performance with our thinnest laptop yet. Featuring a stunning 15.6" 4K OLED display, 12th Gen Intel Core i9 processor, 32GB DDR5 RAM, and 1TB NVMe SSD. The aerospace-grade aluminum chassis measures just 14.9mm thin.',
    shortDescription: '15.6" 4K OLED | i9 | 32GB RAM | 1TB SSD | 14.9mm thin',
    price: 2499.99, compareAtPrice: 2999.99, currency: 'USD',
    images: [
      { id: 'img-1a', url: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=800&q=80&auto=format&fit=crop', alt: 'UltraSlim Laptop Pro 15 - Front View', isPrimary: true },
      { id: 'img-1b', url: 'https://images.unsplash.com/photo-1525547712311-f8c5214fd696?w=800&q=80&auto=format&fit=crop', alt: 'UltraSlim Laptop Pro 15 - Side View', isPrimary: false },
    ],
    category: categories[0], brand: brands[0],
    variants: [
      { id: 'var-1a', name: 'Space Gray', color: 'Space Gray', colorHex: '#4a4a4a', stock: 8, sku: 'SKU-LAP-SG' },
      { id: 'var-1b', name: 'Silver', color: 'Silver', colorHex: '#c0c0c0', stock: 12, sku: 'SKU-LAP-SI' },
    ],
    tags: ['laptop', 'electronics', 'ultraslim', 'new'], rating: 4.8, reviewCount: 342,
    features: ['15.6" 4K OLED Display', 'Intel Core i9', '32GB DDR5 RAM', '1TB NVMe SSD', 'Backlit Keyboard', 'Thunderbolt 4', 'Fingerprint Reader'],
    specifications: [
      { label: 'Processor', value: 'Intel Core i9-12900H' },
      { label: 'RAM', value: '32GB DDR5' },
      { label: 'Storage', value: '1TB NVMe SSD' },
      { label: 'Display', value: '15.6" 4K OLED' },
      { label: 'Battery', value: 'Up to 12 hours' },
      { label: 'Weight', value: '1.4 kg' },
    ],
    isNew: true, isFeatured: true, isTrending: true, isBestSeller: true, discount: 17,
    stock: 20, sku: 'SKU-LAP-001',
    seo: { title: 'UltraSlim Laptop Pro 15', description: 'Premium ultrabook with 4K OLED display', keywords: ['laptop', 'ultrabook', '4k'] },
    createdAt: daysAgo(3),
  },
  {
    id: 'prod-2', name: 'AirPulse Pro Wireless Earbuds', slug: 'airpulse-pro-wireless-earbuds',
    description: 'Immersive sound meets all-day comfort. Featuring adaptive noise cancellation, spatial audio with dynamic head tracking, and up to 8 hours of listening time. IPX5 water resistance ensures they keep up with your workout.',
    shortDescription: 'Adaptive ANC | Spatial Audio | 8hr Battery | IPX5',
    price: 249.99, compareAtPrice: 299.99, currency: 'USD',
    images: [
      { id: 'img-2a', url: 'https://images.unsplash.com/photo-1606220588913-b3aacb4d2f46?w=800&q=80&auto=format&fit=crop', alt: 'AirPulse Pro Earbuds', isPrimary: true },
    ],
    category: categories[0], brand: brands[0],
    variants: [
      { id: 'var-2a', name: 'White', color: 'White', colorHex: '#ffffff', stock: 25, sku: 'SKU-EAR-WH' },
      { id: 'var-2b', name: 'Black', color: 'Black', colorHex: '#000000', stock: 20, sku: 'SKU-EAR-BK' },
    ],
    tags: ['earbuds', 'audio', 'wireless', 'electronics'], rating: 4.6, reviewCount: 891,
    features: ['Adaptive Noise Cancellation', 'Spatial Audio', '8hr Battery Life', 'IPX5 Water Resistant', 'Wireless Charging Case'],
    specifications: [
      { label: 'Driver', value: '11mm Custom' },
      { label: 'Battery', value: '8 hours (32h with case)' },
      { label: 'Connectivity', value: 'Bluetooth 5.3' },
      { label: 'Water Resistance', value: 'IPX5' },
    ],
    isNew: false, isFeatured: true, isTrending: true, isBestSeller: true, discount: 17,
    stock: 45, sku: 'SKU-EAR-001',
    seo: { title: 'AirPulse Pro Wireless Earbuds', description: 'Premium earbuds with ANC', keywords: ['earbuds', 'wireless', 'audio'] },
    createdAt: daysAgo(15),
  },
  {
    id: 'prod-3', name: 'Quantum Smartwatch X2', slug: 'quantum-smartwatch-x2',
    description: 'The ultimate health and fitness companion. Track your heart rate, blood oxygen, sleep patterns, and stress levels with clinical-grade sensors. The always-on AMOLED display lasts up to 14 days on a single charge.',
    shortDescription: 'Health Monitoring | AMOLED | 14-Day Battery | GPS',
    price: 449.99, compareAtPrice: 499.99, currency: 'USD',
    images: [
      { id: 'img-3a', url: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&q=80&auto=format&fit=crop', alt: 'Quantum Smartwatch X2', isPrimary: true },
    ],
    category: categories[0], brand: brands[0],
    variants: [
      { id: 'var-3a', name: 'Midnight Black', color: 'Midnight Black', colorHex: '#1a1a2e', stock: 15, sku: 'SKU-WAT-MB' },
      { id: 'var-3b', name: 'Titanium Silver', color: 'Titanium Silver', colorHex: '#c0c0c0', stock: 10, sku: 'SKU-WAT-TS' },
    ],
    tags: ['smartwatch', 'fitness', 'wearable', 'electronics'], rating: 4.7, reviewCount: 523,
    features: ['Heart Rate & ECG', 'Blood Oxygen Monitor', 'Sleep Tracking', 'Built-in GPS', 'AMOLED Display', '14-Day Battery'],
    specifications: [
      { label: 'Display', value: '1.4" AMOLED' },
      { label: 'Battery', value: 'Up to 14 days' },
      { label: 'Water Resistance', value: '5 ATM' },
      { label: 'Sensors', value: 'HR, SpO2, Accelerometer, Gyroscope' },
    ],
    isNew: true, isFeatured: true, isTrending: false, isBestSeller: false, discount: 10,
    stock: 25, sku: 'SKU-WAT-001',
    seo: { title: 'Quantum Smartwatch X2', description: 'Advanced health monitoring smartwatch', keywords: ['smartwatch', 'fitness', 'health'] },
    createdAt: daysAgo(7),
  },
  {
    id: 'prod-4', name: 'NovaBlast Bluetooth Speaker', slug: 'novablast-bluetooth-speaker',
    description: 'Turn any space into a concert hall. With 360-degree immersive sound, deep bass radiators, and a 20-hour battery life. The rugged IP67 design is dust-proof and waterproof, perfect for pool parties or hiking trails.',
    shortDescription: '360° Sound | 20hr Battery | IP67 | Deep Bass',
    price: 179.99, compareAtPrice: 0, currency: 'USD',
    images: [
      { id: 'img-4a', url: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=800&q=80&auto=format&fit=crop', alt: 'NovaBlast Speaker', isPrimary: true },
    ],
    category: categories[0], brand: brands[0],
    variants: [
      { id: 'var-4a', name: 'Charcoal Black', color: 'Charcoal Black', colorHex: '#36454f', stock: 30, sku: 'SKU-SPK-CB' },
      { id: 'var-4b', name: 'Ocean Blue', color: 'Ocean Blue', colorHex: '#0077be', stock: 18, sku: 'SKU-SPK-OB' },
    ],
    tags: ['speaker', 'bluetooth', 'audio', 'portable'], rating: 4.5, reviewCount: 267,
    features: ['360° Sound', 'Deep Bass Radiator', '20hr Battery', 'IP67 Waterproof', 'Bluetooth 5.3', 'Party Mode'],
    specifications: [
      { label: 'Power', value: '40W' },
      { label: 'Battery', value: '20 hours' },
      { label: 'Waterproof', value: 'IP67' },
      { label: 'Weight', value: '980g' },
    ],
    isNew: false, isFeatured: false, isTrending: true, isBestSeller: false, discount: 0,
    stock: 50, sku: 'SKU-SPK-001',
    seo: { title: 'NovaBlast Bluetooth Speaker', description: 'Portable 360° speaker with deep bass', keywords: ['speaker', 'bluetooth', 'portable'] },
    createdAt: daysAgo(30),
  },
  {
    id: 'prod-5', name: 'Atlas 4K Webcam Pro', slug: 'atlas-4k-webcam-pro',
    description: 'Professional-grade 4K webcam with auto-focus, built-in ring light, and AI-powered background blur. Perfect for streamers, remote workers, and content creators.',
    shortDescription: '4K Auto-Focus | Ring Light | AI Background Blur',
    price: 199.99, compareAtPrice: 249.99, currency: 'USD',
    images: [
      { id: 'img-5a', url: 'https://images.unsplash.com/photo-1625375424830-de3925e499a4?w=800&q=80&auto=format&fit=crop', alt: 'Atlas 4K Webcam', isPrimary: true },
    ],
    category: categories[0], brand: brands[0],
    variants: [],
    tags: ['webcam', '4k', 'streaming', 'electronics'], rating: 4.4, reviewCount: 189,
    features: ['4K @ 30fps / 1080p @ 60fps', 'Auto-Focus', 'Built-in Ring Light', 'AI Background Blur', 'Plug & Play USB-C'],
    specifications: [
      { label: 'Resolution', value: '4K @ 30fps' },
      { label: 'Field of View', value: '90°' },
      { label: 'Microphone', value: 'Dual Stereo' },
      { label: 'Connection', value: 'USB-C' },
    ],
    isNew: false, isFeatured: false, isTrending: false, isBestSeller: false, discount: 20,
    stock: 35, sku: 'SKU-WEB-001',
    seo: { title: 'Atlas 4K Webcam Pro', description: 'Professional 4K webcam', keywords: ['webcam', '4k', 'streaming'] },
    createdAt: daysAgo(45),
  },
  {
    id: 'prod-6', name: 'Organic Cotton Hoodie', slug: 'organic-cotton-hoodie',
    description: 'Crafted from 100% organic, GOTS-certified cotton with a brushed fleece interior for ultimate comfort. The minimalist design features ribbed cuffs, a kangaroo pocket, and a relaxed fit that looks good on everyone.',
    shortDescription: '100% Organic Cotton | Brushed Fleece | Relaxed Fit',
    price: 89.99, compareAtPrice: 0, currency: 'USD',
    images: [
      { id: 'img-6a', url: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=800&q=80&auto=format&fit=crop', alt: 'Organic Cotton Hoodie - Front', isPrimary: true },
    ],
    category: categories[1], brand: brands[1],
    variants: [
      { id: 'var-6a', name: 'S / Heather Gray', color: 'Heather Gray', size: 'S', stock: 10, sku: 'SKU-HOOD-SG-S' },
      { id: 'var-6b', name: 'M / Heather Gray', color: 'Heather Gray', size: 'M', stock: 20, sku: 'SKU-HOOD-SG-M' },
      { id: 'var-6c', name: 'L / Heather Gray', color: 'Heather Gray', size: 'L', stock: 25, sku: 'SKU-HOOD-SG-L' },
      { id: 'var-6d', name: 'XL / Heather Gray', color: 'Heather Gray', size: 'XL', stock: 15, sku: 'SKU-HOOD-SG-XL' },
      { id: 'var-6e', name: 'S / Forest Green', color: 'Forest Green', colorHex: '#228b22', size: 'S', stock: 8, sku: 'SKU-HOOD-FG-S' },
      { id: 'var-6f', name: 'M / Forest Green', color: 'Forest Green', colorHex: '#228b22', size: 'M', stock: 15, sku: 'SKU-HOOD-FG-M' },
      { id: 'var-6g', name: 'L / Forest Green', color: 'Forest Green', colorHex: '#228b22', size: 'L', stock: 20, sku: 'SKU-HOOD-FG-L' },
      { id: 'var-6h', name: 'XL / Forest Green', color: 'Forest Green', colorHex: '#228b22', size: 'XL', stock: 10, sku: 'SKU-HOOD-FG-XL' },
    ],
    tags: ['hoodie', 'organic', 'cotton', 'clothing', 'sustainable'], rating: 4.7, reviewCount: 634,
    features: ['100% GOTS-Certified Organic Cotton', 'Brushed Fleece Interior', 'Kangaroo Pocket', 'Ribbed Cuffs & Hem', 'Relaxed Fit'],
    specifications: [
      { label: 'Material', value: '100% Organic Cotton' },
      { label: 'Weight', value: '400 GSM' },
      { label: 'Fit', value: 'Relaxed' },
      { label: 'Care', value: 'Machine Wash Cold' },
    ],
    isNew: false, isFeatured: true, isTrending: true, isBestSeller: true, discount: 0,
    stock: 100, sku: 'SKU-HOOD-001',
    seo: { title: 'Organic Cotton Hoodie', description: 'Sustainable comfort meets style', keywords: ['hoodie', 'organic', 'cotton'] },
    createdAt: daysAgo(20),
  },
  {
    id: 'prod-7', name: 'Apex Tailored Blazer', slug: 'apex-tailored-blazer',
    description: 'A modern take on the classic blazer. Cut from premium Italian wool-blend fabric with a soft canvas construction for natural drape. Features notched lapels, two-button closure, and interior pockets.',
    shortDescription: 'Italian Wool Blend | Notched Lapels | Two-Button',
    price: 395.00, compareAtPrice: 495.00, currency: 'USD',
    images: [
      { id: 'img-7a', url: 'https://images.unsplash.com/photo-1593030761757-71fae45fa0e7?w=800&q=80&auto=format&fit=crop', alt: 'Apex Tailored Blazer', isPrimary: true },
    ],
    category: categories[1], brand: brands[1],
    variants: [
      { id: 'var-7a', name: 'S / Navy', color: 'Navy', colorHex: '#000080', size: 'S', stock: 5, sku: 'SKU-BLAZ-NV-S' },
      { id: 'var-7b', name: 'M / Navy', color: 'Navy', colorHex: '#000080', size: 'M', stock: 12, sku: 'SKU-BLAZ-NV-M' },
      { id: 'var-7c', name: 'L / Navy', color: 'Navy', colorHex: '#000080', size: 'L', stock: 15, sku: 'SKU-BLAZ-NV-L' },
      { id: 'var-7d', name: 'XL / Navy', color: 'Navy', colorHex: '#000080', size: 'XL', stock: 8, sku: 'SKU-BLAZ-NV-XL' },
    ],
    tags: ['blazer', 'formal', 'wool', 'tailored'], rating: 4.8, reviewCount: 215,
    features: ['Italian Wool Blend', 'Soft Canvas Construction', 'Notched Lapels', 'Two-Button Closure', 'Interior Pockets'],
    specifications: [
      { label: 'Material', value: '78% Wool, 20% Polyester, 2% Elastane' },
      { label: 'Fit', value: 'Tailored' },
      { label: 'Care', value: 'Dry Clean Only' },
    ],
    isNew: true, isFeatured: true, isTrending: false, isBestSeller: false, discount: 20,
    stock: 40, sku: 'SKU-BLAZ-001',
    seo: { title: 'Apex Tailored Blazer', description: 'Modern tailored blazer in Italian wool', keywords: ['blazer', 'tailored', 'wool'] },
    createdAt: daysAgo(5),
  },
  {
    id: 'prod-8', name: 'Merino Wool Turtleneck', slug: 'merino-wool-turtleneck',
    description: 'Exceptionally soft 100% extra-fine merino wool turtleneck. Temperature-regulating and naturally odor-resistant, making it perfect for travel. The ribbed cuffs and hem ensure a polished look.',
    shortDescription: '100% Extra-Fine Merino | Ribbed | Temperature-Regulating',
    price: 149.99, compareAtPrice: 0, currency: 'USD',
    images: [
      { id: 'img-8a', url: 'https://images.unsplash.com/photo-1434389677669-e08b4cda3a4d?w=800&q=80&auto=format&fit=crop', alt: 'Merino Wool Turtleneck', isPrimary: true },
    ],
    category: categories[1], brand: brands[1],
    variants: [
      { id: 'var-8a', name: 'S / Black', color: 'Black', size: 'S', stock: 12, sku: 'SKU-TURT-BK-S' },
      { id: 'var-8b', name: 'M / Black', color: 'Black', size: 'M', stock: 20, sku: 'SKU-TURT-BK-M' },
      { id: 'var-8c', name: 'L / Black', color: 'Black', size: 'L', stock: 25, sku: 'SKU-TURT-BK-L' },
      { id: 'var-8d', name: 'XL / Black', color: 'Black', size: 'XL', stock: 10, sku: 'SKU-TURT-BK-XL' },
      { id: 'var-8e', name: 'S / Camel', color: 'Camel', colorHex: '#c19a6b', size: 'S', stock: 8, sku: 'SKU-TURT-CM-S' },
      { id: 'var-8f', name: 'M / Camel', color: 'Camel', colorHex: '#c19a6b', size: 'M', stock: 15, sku: 'SKU-TURT-CM-M' },
      { id: 'var-8g', name: 'L / Camel', color: 'Camel', colorHex: '#c19a6b', size: 'L', stock: 18, sku: 'SKU-TURT-CM-L' },
      { id: 'var-8h', name: 'XL / Camel', color: 'Camel', colorHex: '#c19a6b', size: 'XL', stock: 8, sku: 'SKU-TURT-CM-XL' },
    ],
    tags: ['turtleneck', 'merino', 'wool', 'premium'], rating: 4.6, reviewCount: 312,
    features: ['Extra-Fine Merino Wool', 'Temperature Regulating', 'Odor Resistant', 'Ribbed Cuffs & Hem', 'Tagless Label'],
    specifications: [
      { label: 'Material', value: '100% Extra-Fine Merino Wool' },
      { label: 'Weight', value: '200 GSM' },
      { label: 'Fit', value: 'Slim' },
      { label: 'Care', value: 'Hand Wash / Dry Clean' },
    ],
    isNew: false, isFeatured: true, isTrending: false, isBestSeller: true, discount: 0,
    stock: 75, sku: 'SKU-TURT-001',
    seo: { title: 'Merino Wool Turtleneck', description: 'Premium merino wool turtleneck', keywords: ['turtleneck', 'merino', 'wool'] },
    createdAt: daysAgo(25),
  },
  {
    id: 'prod-9', name: 'Classic Oxford Button-Down', slug: 'classic-oxford-button-down',
    description: 'The shirt you will reach for again and again. Made from premium Japanese oxford cloth with a lived-in softness. Features a button-down collar, chest pocket, and adjustable cuffs.',
    shortDescription: 'Japanese Oxford Cloth | Button-Down Collar | Relaxed',
    price: 98.00, compareAtPrice: 0, currency: 'USD',
    images: [
      { id: 'img-9a', url: 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=800&q=80&auto=format&fit=crop', alt: 'Classic Oxford Button-Down', isPrimary: true },
    ],
    category: categories[1], brand: brands[1],
    variants: [
      { id: 'var-9a', name: 'S / White', color: 'White', size: 'S', stock: 15, sku: 'SKU-OXFD-WH-S' },
      { id: 'var-9b', name: 'M / White', color: 'White', size: 'M', stock: 25, sku: 'SKU-OXFD-WH-M' },
      { id: 'var-9c', name: 'L / White', color: 'White', size: 'L', stock: 30, sku: 'SKU-OXFD-WH-L' },
      { id: 'var-9d', name: 'XL / White', color: 'White', size: 'XL', stock: 15, sku: 'SKU-OXFD-WH-XL' },
    ],
    tags: ['shirt', 'oxford', 'button-down', 'classic'], rating: 4.5, reviewCount: 478,
    features: ['Japanese Oxford Cloth', 'Button-Down Collar', 'Chest Pocket', 'Adjustable Cuffs', 'Reinforced Seams'],
    specifications: [
      { label: 'Material', value: '100% Japanese Cotton' },
      { label: 'Weight', value: '150 GSM' },
      { label: 'Fit', value: 'Regular' },
      { label: 'Care', value: 'Machine Wash' },
    ],
    isNew: false, isFeatured: false, isTrending: false, isBestSeller: true, discount: 0,
    stock: 85, sku: 'SKU-OXFD-001',
    seo: { title: 'Classic Oxford Button-Down', description: 'Timeless oxford shirt', keywords: ['shirt', 'oxford', 'button-down'] },
    createdAt: daysAgo(60),
  },
  {
    id: 'prod-10', name: 'Performance Running Shorts', slug: 'performance-running-shorts',
    description: 'Engineered for speed. Featherlight recycled polyester with four-way stretch and moisture-wicking technology. The built-in compression liner provides support, while the zip pocket secures your phone.',
    shortDescription: 'Recycled Polyester | 4-Way Stretch | Built-in Liner',
    price: 64.99, compareAtPrice: 0, currency: 'USD',
    images: [
      { id: 'img-10a', url: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=800&q=80&auto=format&fit=crop', alt: 'Running Shorts', isPrimary: true },
    ],
    category: categories[1], brand: brands[1],
    variants: [
      { id: 'var-10a', name: 'S / Black', color: 'Black', size: 'S', stock: 20, sku: 'SKU-RUN-BK-S' },
      { id: 'var-10b', name: 'M / Black', color: 'Black', size: 'M', stock: 30, sku: 'SKU-RUN-BK-M' },
      { id: 'var-10c', name: 'L / Black', color: 'Black', size: 'L', stock: 35, sku: 'SKU-RUN-BK-L' },
      { id: 'var-10d', name: 'XL / Black', color: 'Black', size: 'XL', stock: 20, sku: 'SKU-RUN-BK-XL' },
    ],
    tags: ['shorts', 'running', 'activewear', 'performance'], rating: 4.4, reviewCount: 389,
    features: ['Recycled Polyester', 'Four-Way Stretch', 'Moisture Wicking', 'Built-in Compression Liner', 'Zip Pocket'],
    specifications: [
      { label: 'Material', value: '88% Recycled Polyester, 12% Elastane' },
      { label: 'Inseam', value: '5"' },
      { label: 'Fit', value: 'Compression' },
      { label: 'Care', value: 'Machine Wash Cold' },
    ],
    isNew: false, isFeatured: false, isTrending: true, isBestSeller: false, discount: 0,
    stock: 150, sku: 'SKU-RUN-001',
    seo: { title: 'Performance Running Shorts', description: 'Lightweight running shorts', keywords: ['shorts', 'running', 'activewear'] },
    createdAt: daysAgo(35),
  },
  {
    id: 'prod-11', name: 'Air Max Pulse 3000', slug: 'air-max-pulse-3000',
    description: 'The future of sneaker design. Featuring a full-length visible air unit, engineered mesh upper with Flywire cables, and a pixel-inspired outsole for optimal grip. The sculpted foam midsole provides cloud-like cushioning.',
    shortDescription: 'Full-Length Air Unit | Engineered Mesh | Pixel Outsole',
    price: 189.99, compareAtPrice: 229.99, currency: 'USD',
    images: [
      { id: 'img-11a', url: 'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=800&q=80&auto=format&fit=crop', alt: 'Air Max Pulse 3000 - Side', isPrimary: true },
    ],
    category: categories[2], brand: brands[2],
    variants: [
      { id: 'var-11a', name: '8 / Triple Black', color: 'Triple Black', colorHex: '#0a0a0a', size: '8', stock: 10, sku: 'SKU-PULSE-8BK' },
      { id: 'var-11b', name: '9 / Triple Black', color: 'Triple Black', colorHex: '#0a0a0a', size: '9', stock: 15, sku: 'SKU-PULSE-9BK' },
      { id: 'var-11c', name: '10 / Triple Black', color: 'Triple Black', colorHex: '#0a0a0a', size: '10', stock: 20, sku: 'SKU-PULSE-10BK' },
      { id: 'var-11d', name: '11 / Triple Black', color: 'Triple Black', colorHex: '#0a0a0a', size: '11', stock: 12, sku: 'SKU-PULSE-11BK' },
      { id: 'var-11e', name: '8 / Arctic White', color: 'Arctic White', colorHex: '#f0f0f0', size: '8', stock: 8, sku: 'SKU-PULSE-8WH' },
      { id: 'var-11f', name: '9 / Arctic White', color: 'Arctic White', colorHex: '#f0f0f0', size: '9', stock: 12, sku: 'SKU-PULSE-9WH' },
      { id: 'var-11g', name: '10 / Arctic White', color: 'Arctic White', colorHex: '#f0f0f0', size: '10', stock: 18, sku: 'SKU-PULSE-10WH' },
      { id: 'var-11h', name: '11 / Arctic White', color: 'Arctic White', colorHex: '#f0f0f0', size: '11', stock: 10, sku: 'SKU-PULSE-11WH' },
    ],
    tags: ['sneakers', 'shoes', 'air max', 'pulse'], rating: 4.7, reviewCount: 756,
    features: ['Full-Length Visible Air Unit', 'Engineered Mesh Upper', 'Flywire Cables', 'Pixel-Inspired Outsole', 'Foam Midsole'],
    specifications: [
      { label: 'Upper', value: 'Engineered Mesh / Synthetic' },
      { label: 'Midsole', value: 'Full-Length Air + Foam' },
      { label: 'Outsole', value: 'Rubber with Pixel Pattern' },
      { label: 'Closure', value: 'Lace-Up' },
    ],
    isNew: true, isFeatured: true, isTrending: true, isBestSeller: true, discount: 17,
    stock: 100, sku: 'SKU-PULSE-001',
    seo: { title: 'Air Max Pulse 3000', description: 'Premium sneakers with full-length air', keywords: ['sneakers', 'air max', 'shoes'] },
    createdAt: daysAgo(2),
  },
  {
    id: 'prod-12', name: 'Trailblazer Hiking Boot', slug: 'trailblazer-hiking-boot',
    description: 'Conquer any terrain with confidence. Waterproof Gore-Tex lining, Vibram® Megagrip outsole, and a reinforced toe cap. The responsive midsole offers stability on rocky trails while maintaining all-day comfort.',
    shortDescription: 'Gore-Tex Waterproof | Vibram® Outsole | Reinforced Toe',
    price: 219.95, compareAtPrice: 0, currency: 'USD',
    images: [
      { id: 'img-12a', url: 'https://images.unsplash.com/photo-1608254383850-3e58e5cfd0ca?w=800&q=80&auto=format&fit=crop', alt: 'Trailblazer Hiking Boot', isPrimary: true },
    ],
    category: categories[2], brand: brands[2],
    variants: [
      { id: 'var-12a', name: '8 / Brown', color: 'Brown', colorHex: '#654321', size: '8', stock: 8, sku: 'SKU-HIKE-8BR' },
      { id: 'var-12b', name: '9 / Brown', color: 'Brown', colorHex: '#654321', size: '9', stock: 15, sku: 'SKU-HIKE-9BR' },
      { id: 'var-12c', name: '10 / Brown', color: 'Brown', colorHex: '#654321', size: '10', stock: 20, sku: 'SKU-HIKE-10BR' },
      { id: 'var-12d', name: '11 / Brown', color: 'Brown', colorHex: '#654321', size: '11', stock: 12, sku: 'SKU-HIKE-11BR' },
      { id: 'var-12e', name: '12 / Brown', color: 'Brown', colorHex: '#654321', size: '12', stock: 6, sku: 'SKU-HIKE-12BR' },
    ],
    tags: ['hiking', 'boots', 'outdoor', 'waterproof'], rating: 4.8, reviewCount: 423,
    features: ['Gore-Tex Waterproof Membrane', 'Vibram® Megagrip Outsole', 'Reinforced Toe Cap', 'Responsive EVA Midsole', 'Ankle Support'],
    specifications: [
      { label: 'Upper', value: 'Nubuck Leather / Mesh' },
      { label: 'Lining', value: 'Gore-Tex' },
      { label: 'Outsole', value: 'Vibram® Megagrip' },
      { label: 'Weight', value: '540g per boot' },
    ],
    isNew: false, isFeatured: true, isTrending: false, isBestSeller: true, discount: 0,
    stock: 65, sku: 'SKU-HIKE-001',
    seo: { title: 'Trailblazer Hiking Boot', description: 'Waterproof hiking boots', keywords: ['hiking', 'boots', 'waterproof'] },
    createdAt: daysAgo(40),
  },
  {
    id: 'prod-13', name: 'Velocity Running Shoe', slug: 'velocity-running-shoe',
    description: 'Personalized performance with adaptive cushioning. Features a carbon-fiber plate for propulsion, breathable knit upper, and a lightweight outsole that delivers explosive energy return with every stride.',
    shortDescription: 'Carbon-Fiber Plate | Adaptive Cushioning | Knit Upper',
    price: 169.99, compareAtPrice: 199.99, currency: 'USD',
    images: [
      { id: 'img-13a', url: 'https://images.unsplash.com/photo-1552675716-f0913e8a5a1f?w=800&q=80&auto=format&fit=crop', alt: 'Velocity Running Shoe', isPrimary: true },
    ],
    category: categories[2], brand: brands[2],
    variants: [
      { id: 'var-13a', name: '8 / Solar Red', color: 'Solar Red', colorHex: '#ff4444', size: '8', stock: 12, sku: 'SKU-VELO-8RD' },
      { id: 'var-13b', name: '9 / Solar Red', color: 'Solar Red', size: '9', stock: 18, sku: 'SKU-VELO-9RD' },
      { id: 'var-13c', name: '10 / Solar Red', color: 'Solar Red', size: '10', stock: 22, sku: 'SKU-VELO-10RD' },
      { id: 'var-13d', name: '11 / Solar Red', color: 'Solar Red', size: '11', stock: 14, sku: 'SKU-VELO-11RD' },
      { id: 'var-13e', name: '8 / Midnight Blue', color: 'Midnight Blue', colorHex: '#191970', size: '8', stock: 10, sku: 'SKU-VELO-8BL' },
      { id: 'var-13f', name: '9 / Midnight Blue', color: 'Midnight Blue', size: '9', stock: 16, sku: 'SKU-VELO-9BL' },
      { id: 'var-13g', name: '10 / Midnight Blue', color: 'Midnight Blue', size: '10', stock: 20, sku: 'SKU-VELO-10BL' },
      { id: 'var-13h', name: '11 / Midnight Blue', color: 'Midnight Blue', size: '11', stock: 12, sku: 'SKU-VELO-11BL' },
    ],
    tags: ['running', 'shoes', 'carbon fiber', 'performance'], rating: 4.6, reviewCount: 567,
    features: ['Carbon-Fiber Propulsion Plate', 'Adaptive Cushioning', 'Breathable Knit Upper', 'Lightweight Outsole', 'Heel Lock Lacing'],
    specifications: [
      { label: 'Weight', value: '245g (size 9)' },
      { label: 'Drop', value: '8mm' },
      { label: 'Upper', value: 'Engineered Knit' },
      { label: 'Outsole', value: 'Carbon Rubber' },
    ],
    isNew: true, isFeatured: true, isTrending: true, isBestSeller: false, discount: 15,
    stock: 80, sku: 'SKU-VELO-001',
    seo: { title: 'Velocity Running Shoe', description: 'Carbon-fiber running shoes', keywords: ['running', 'shoes', 'carbon fiber'] },
    createdAt: daysAgo(10),
  },
  {
    id: 'prod-14', name: 'Urban Leather Sneaker', slug: 'urban-leather-sneaker',
    description: 'Minimalist Italian leather sneakers that transition seamlessly from the office to the weekend. Premium full-grain leather, memory foam insole, and a sleek low-profile silhouette.',
    shortDescription: 'Italian Full-Grain Leather | Memory Foam | Low Profile',
    price: 159.00, compareAtPrice: 0, currency: 'USD',
    images: [
      { id: 'img-14a', url: 'https://images.unsplash.com/photo-1460353581641-37baddab0fa2?w=800&q=80&auto=format&fit=crop', alt: 'Urban Leather Sneaker', isPrimary: true },
    ],
    category: categories[2], brand: brands[2],
    variants: [
      { id: 'var-14a', name: '8 / White', color: 'White', size: '8', stock: 10, sku: 'SKU-URBN-8WH' },
      { id: 'var-14b', name: '9 / White', color: 'White', size: '9', stock: 20, sku: 'SKU-URBN-9WH' },
      { id: 'var-14c', name: '10 / White', color: 'White', size: '10', stock: 25, sku: 'SKU-URBN-10WH' },
      { id: 'var-14d', name: '11 / White', color: 'White', size: '11', stock: 15, sku: 'SKU-URBN-11WH' },
      { id: 'var-14e', name: '8 / Black', color: 'Black', size: '8', stock: 12, sku: 'SKU-URBN-8BK' },
      { id: 'var-14f', name: '9 / Black', color: 'Black', size: '9', stock: 18, sku: 'SKU-URBN-9BK' },
      { id: 'var-14g', name: '10 / Black', color: 'Black', size: '10', stock: 22, sku: 'SKU-URBN-10BK' },
      { id: 'var-14h', name: '11 / Black', color: 'Black', size: '11', stock: 14, sku: 'SKU-URBN-11BK' },
    ],
    tags: ['sneakers', 'leather', 'casual', 'premium'], rating: 4.5, reviewCount: 298,
    features: ['Italian Full-Grain Leather', 'Memory Foam Insole', 'Low-Profile Silhouette', 'Cupsole Construction', 'Removable Insole'],
    specifications: [
      { label: 'Upper', value: 'Full-Grain Italian Leather' },
      { label: 'Lining', value: 'Leather / Textile' },
      { label: 'Sole', value: 'Cupsole Rubber' },
      { label: 'Closure', value: 'Lace-Up' },
    ],
    isNew: false, isFeatured: false, isTrending: false, isBestSeller: true, discount: 0,
    stock: 90, sku: 'SKU-URBN-001',
    seo: { title: 'Urban Leather Sneaker', description: 'Italian leather sneakers', keywords: ['sneakers', 'leather', 'casual'] },
    createdAt: daysAgo(50),
  },
  {
    id: 'prod-15', name: 'Horizon Aviator Sunglasses', slug: 'horizon-aviator-sunglasses',
    description: 'Timeless aviator design reimagined with lightweight titanium frames and polarized glass lenses. UV400 protection and anti-reflective coating reduce eye strain during long drives.',
    shortDescription: 'Titanium Frame | Polarized Glass | UV400 | Anti-Reflective',
    price: 249.00, compareAtPrice: 0, currency: 'USD',
    images: [
      { id: 'img-15a', url: 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=800&q=80&auto=format&fit=crop', alt: 'Horizon Aviator Sunglasses', isPrimary: true },
    ],
    category: categories[3], brand: brands[3],
    variants: [
      { id: 'var-15a', name: 'Gold / Green Lens', color: 'Gold', colorHex: '#ffd700', stock: 15, sku: 'SKU-SUN-GG' },
      { id: 'var-15b', name: 'Silver / Blue Lens', color: 'Silver', colorHex: '#c0c0c0', stock: 12, sku: 'SKU-SUN-SB' },
    ],
    tags: ['sunglasses', 'aviator', 'polarized', 'accessories'], rating: 4.6, reviewCount: 187,
    features: ['Titanium Frame', 'Polarized Glass Lenses', 'UV400 Protection', 'Anti-Reflective Coating', 'Adjustable Nose Pads'],
    specifications: [
      { label: 'Frame', value: 'Titanium' },
      { label: 'Lens', value: 'Polarized Glass' },
      { label: 'UV Protection', value: 'UV400' },
      { label: 'Width', value: '140mm' },
    ],
    isNew: true, isFeatured: false, isTrending: true, isBestSeller: false, discount: 0,
    stock: 40, sku: 'SKU-SUN-001',
    seo: { title: 'Horizon Aviator Sunglasses', description: 'Titanium aviator sunglasses', keywords: ['sunglasses', 'aviator', 'titanium'] },
    createdAt: daysAgo(8),
  },
  {
    id: 'prod-16', name: 'Heritage Leather Watch', slug: 'heritage-leather-watch',
    description: 'A meticulously crafted timepiece with a Swiss quartz movement, sunburst blue dial, and genuine Italian leather strap. Sapphire crystal glass and 50m water resistance ensure lasting durability.',
    shortDescription: 'Swiss Quartz | Italian Leather | Sapphire Crystal | 50m WR',
    price: 395.00, compareAtPrice: 495.00, currency: 'USD',
    images: [
      { id: 'img-16a', url: 'https://images.unsplash.com/photo-1524592094714-0f0654e20314?w=800&q=80&auto=format&fit=crop', alt: 'Heritage Leather Watch', isPrimary: true },
    ],
    category: categories[3], brand: brands[3],
    variants: [
      { id: 'var-16a', name: 'Blue Dial / Brown Strap', color: 'Blue', colorHex: '#0000ff', stock: 20, sku: 'SKU-WTCH-BL' },
      { id: 'var-16b', name: 'Black Dial / Black Strap', color: 'Black', colorHex: '#000000', stock: 18, sku: 'SKU-WTCH-BK' },
    ],
    tags: ['watch', 'leather', 'swiss', 'heritage'], rating: 4.8, reviewCount: 256,
    features: ['Swiss Quartz Movement', 'Italian Leather Strap', 'Sapphire Crystal', 'Sunburst Dial', '50m Water Resistance'],
    specifications: [
      { label: 'Movement', value: 'Swiss Quartz Ronda 715' },
      { label: 'Case', value: '316L Stainless Steel, 40mm' },
      { label: 'Crystal', value: 'Sapphire' },
      { label: 'Water Resistance', value: '50m' },
    ],
    isNew: false, isFeatured: true, isTrending: false, isBestSeller: true, discount: 20,
    stock: 30, sku: 'SKU-WTCH-001',
    seo: { title: 'Heritage Leather Watch', description: 'Swiss quartz watch with Italian leather', keywords: ['watch', 'leather', 'swiss'] },
    createdAt: daysAgo(28),
  },
  {
    id: 'prod-17', name: 'Premium Canvas Backpack', slug: 'premium-canvas-backpack',
    description: 'Your everyday carry, elevated. Waxed canvas exterior with full-grain leather trim, padded laptop compartment (fits 16"), and multiple organization pockets. Built to last a lifetime.',
    shortDescription: 'Waxed Canvas | Leather Trim | Padded 16" Laptop Sleeve',
    price: 185.00, compareAtPrice: 0, currency: 'USD',
    images: [
      { id: 'img-17a', url: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&q=80&auto=format&fit=crop', alt: 'Canvas Backpack', isPrimary: true },
    ],
    category: categories[3], brand: brands[3],
    variants: [
      { id: 'var-17a', name: 'Olive Green', color: 'Olive Green', colorHex: '#556b2f', stock: 25, sku: 'SKU-BAG-OL' },
      { id: 'var-17b', name: 'Tan', color: 'Tan', colorHex: '#d2b48c', stock: 20, sku: 'SKU-BAG-TN' },
      { id: 'var-17c', name: 'Charcoal', color: 'Charcoal', colorHex: '#36454f', stock: 30, sku: 'SKU-BAG-CH' },
    ],
    tags: ['backpack', 'canvas', 'leather', 'bag'], rating: 4.7, reviewCount: 432,
    features: ['Waxed Canvas Exterior', 'Full-Grain Leather Trim', 'Padded 16" Laptop Sleeve', 'Brass Hardware', 'Padded Shoulder Straps'],
    specifications: [
      { label: 'Material', value: 'Waxed Canvas / Leather' },
      { label: 'Capacity', value: '25L' },
      { label: 'Laptop', value: 'Up to 16"' },
      { label: 'Weight', value: '1.2 kg' },
    ],
    isNew: false, isFeatured: true, isTrending: false, isBestSeller: true, discount: 0,
    stock: 55, sku: 'SKU-BAG-001',
    seo: { title: 'Premium Canvas Backpack', description: 'Waxed canvas backpack', keywords: ['backpack', 'canvas', 'leather'] },
    createdAt: daysAgo(35),
  },
  {
    id: 'prod-18', name: 'Nordic Oak Coffee Table', slug: 'nordic-oak-coffee-table',
    description: 'Mid-century modern design crafted from solid white oak with a Danish oil finish. The minimalist silhouette features tapered legs and a lower shelf for magazines or decor.',
    shortDescription: 'Solid White Oak | Danish Oil Finish | Tapered Legs',
    price: 599.00, compareAtPrice: 749.00, currency: 'USD',
    images: [
      { id: 'img-18a', url: 'https://images.unsplash.com/photo-1532372576444-dda954194ad0?w=800&q=80&auto=format&fit=crop', alt: 'Nordic Oak Coffee Table', isPrimary: true },
    ],
    category: categories[4], brand: brands[4],
    variants: [
      { id: 'var-18a', name: 'Natural Oak', color: 'Natural Oak', colorHex: '#c19a6b', stock: 8, sku: 'SKU-TBL-NO' },
      { id: 'var-18b', name: 'Walnut Stain', color: 'Walnut', colorHex: '#5c4033', stock: 5, sku: 'SKU-TBL-WS' },
    ],
    tags: ['table', 'oak', 'mid-century', 'home'], rating: 4.8, reviewCount: 134,
    features: ['Solid White Oak', 'Danish Oil Finish', 'Lower Shelf', 'Tapered Legs', 'Handcrafted'],
    specifications: [
      { label: 'Material', value: 'Solid White Oak' },
      { label: 'Dimensions', value: '48" x 28" x 18"' },
      { label: 'Finish', value: 'Danish Oil' },
      { label: 'Weight', value: '22 kg' },
    ],
    isNew: false, isFeatured: true, isTrending: false, isBestSeller: false, discount: 20,
    stock: 15, sku: 'SKU-TBL-001',
    seo: { title: 'Nordic Oak Coffee Table', description: 'Solid oak mid-century table', keywords: ['coffee table', 'oak', 'mid-century'] },
    createdAt: daysAgo(30),
  },
  {
    id: 'prod-19', name: 'Cloud Loft Throw Blanket', slug: 'cloud-loft-throw-blanket',
    description: 'Wrap yourself in cloud-like softness. Made from ultra-plush microfiber with a double-sided sherpa fleece construction. Generously sized at 60" x 80" for curling up on the couch.',
    shortDescription: 'Ultra-Plush Microfiber | Double-Sided Sherpa | 60"x80"',
    price: 79.99, compareAtPrice: 0, currency: 'USD',
    images: [
      { id: 'img-19a', url: 'https://images.unsplash.com/photo-1544457070-4cd773b4d71e?w=800&q=80&auto=format&fit=crop', alt: 'Cloud Loft Throw Blanket', isPrimary: true },
    ],
    category: categories[4], brand: brands[4],
    variants: [
      { id: 'var-19a', name: 'Cream', color: 'Cream', colorHex: '#fffdd0', stock: 30, sku: 'SKU-BLNK-CR' },
      { id: 'var-19b', name: 'Dusty Rose', color: 'Dusty Rose', colorHex: '#c9a9a6', stock: 20, sku: 'SKU-BLNK-DR' },
      { id: 'var-19c', name: 'Slate Gray', color: 'Slate Gray', colorHex: '#708090', stock: 25, sku: 'SKU-BLNK-SG' },
    ],
    tags: ['blanket', 'throw', 'sherpa', 'home'], rating: 4.6, reviewCount: 876,
    features: ['Ultra-Plush Microfiber', 'Double-Sided Sherpa', 'Hypoallergenic', 'Machine Washable', 'Generous Size'],
    specifications: [
      { label: 'Material', value: '100% Microfiber Polyester' },
      { label: 'Size', value: '60" x 80"' },
      { label: 'Weight', value: '1.8 kg' },
      { label: 'Care', value: 'Machine Wash' },
    ],
    isNew: true, isFeatured: false, isTrending: true, isBestSeller: true, discount: 0,
    stock: 200, sku: 'SKU-BLNK-001',
    seo: { title: 'Cloud Loft Throw Blanket', description: 'Ultra-plush sherpa throw blanket', keywords: ['blanket', 'throw', 'sherpa'] },
    createdAt: daysAgo(6),
  },
  {
    id: 'prod-20', name: 'Lumina Aroma Diffuser', slug: 'lumina-aroma-diffuser',
    description: 'Transform your space into a sanctuary. Ultrasonic aroma diffuser with LED mood lighting, whisper-quiet operation, and automatic shut-off. Covers up to 500 sq ft with your favorite essential oils.',
    shortDescription: 'Ultrasonic | LED Mood Lighting | Auto Shut-Off | 500 sq ft',
    price: 54.99, compareAtPrice: 69.99, currency: 'USD',
    images: [
      { id: 'img-20a', url: 'https://images.unsplash.com/photo-1602928323610-63db2e3e2a8c?w=800&q=80&auto=format&fit=crop', alt: 'Lumina Aroma Diffuser', isPrimary: true },
    ],
    category: categories[4], brand: brands[4],
    variants: [
      { id: 'var-20a', name: 'White', color: 'White', stock: 35, sku: 'SKU-DIFF-WH' },
      { id: 'var-20b', name: 'Black', color: 'Black', stock: 25, sku: 'SKU-DIFF-BK' },
    ],
    tags: ['diffuser', 'aroma', 'essential oils', 'home'], rating: 4.4, reviewCount: 345,
    features: ['Ultrasonic Technology', 'LED Mood Lighting (7 Colors)', 'Whisper-Quiet', 'Auto Shut-Off', '500 sq ft Coverage'],
    specifications: [
      { label: 'Capacity', value: '300ml' },
      { label: 'Run Time', value: 'Up to 10 hours' },
      { label: 'Coverage', value: '500 sq ft' },
      { label: 'Material', value: 'PP / ABS' },
    ],
    isNew: false, isFeatured: false, isTrending: false, isBestSeller: true, discount: 21,
    stock: 60, sku: 'SKU-DIFF-001',
    seo: { title: 'Lumina Aroma Diffuser', description: 'Ultrasonic essential oil diffuser', keywords: ['diffuser', 'aroma', 'essential oils'] },
    createdAt: daysAgo(45),
  },
  {
    id: 'prod-21', name: 'HydraGlow Serum', slug: 'hydraglow-serum',
    description: 'Advanced hyaluronic acid serum with triple-weight molecular complex for deep hydration. Infused with vitamin C and niacinamide to brighten skin and reduce fine lines. Dermatologist-tested.',
    shortDescription: 'Triple HA Complex | Vitamin C | Niacinamide | Brightening',
    price: 68.00, compareAtPrice: 0, currency: 'USD',
    images: [
      { id: 'img-21a', url: 'https://images.unsplash.com/photo-1570194065650-d99fb4b8ccb0?w=800&q=80&auto=format&fit=crop', alt: 'HydraGlow Serum', isPrimary: true },
    ],
    category: categories[5], brand: brands[5],
    variants: [
      { id: 'var-21a', name: '30ml', size: '30ml', stock: 50, sku: 'SKU-SER-30' },
      { id: 'var-21b', name: '50ml', size: '50ml', stock: 35, sku: 'SKU-SER-50' },
    ],
    tags: ['serum', 'skincare', 'hyaluronic', 'beauty'], rating: 4.7, reviewCount: 923,
    features: ['Triple-Weight Hyaluronic Acid', 'Vitamin C Brightening', 'Niacinamide Complex', 'Dermatologist Tested', 'Non-Comedogenic'],
    specifications: [
      { label: 'Key Ingredients', value: 'HA, Vitamin C, Niacinamide' },
      { label: 'Size', value: '30ml / 50ml' },
      { label: 'Skin Type', value: 'All Skin Types' },
      { label: 'Cruelty Free', value: 'Yes' },
    ],
    isNew: false, isFeatured: true, isTrending: true, isBestSeller: true, discount: 0,
    stock: 150, sku: 'SKU-SER-001',
    seo: { title: 'HydraGlow Serum', description: 'Hyaluronic acid brightening serum', keywords: ['serum', 'skincare', 'hyaluronic'] },
    createdAt: daysAgo(12),
  },
  {
    id: 'prod-22', name: 'Velvet Matte Lipstick', slug: 'velvet-matte-lipstick',
    description: 'Luxurious, lightweight matte lipstick with a velvet finish. Enriched with shea butter and vitamin E for comfortable wear that lasts up to 12 hours. The precision bullet makes application effortless.',
    shortDescription: '12hr Wear | Velvet Finish | Shea Butter | Vitamin E',
    price: 32.00, compareAtPrice: 0, currency: 'USD',
    images: [
      { id: 'img-22a', url: 'https://images.unsplash.com/photo-1586495777744-4413f21062fa?w=800&q=80&auto=format&fit=crop', alt: 'Velvet Matte Lipstick', isPrimary: true },
    ],
    category: categories[5], brand: brands[5],
    variants: [
      { id: 'var-22a', name: 'Classic Red', color: 'Classic Red', colorHex: '#dc143c', stock: 30, sku: 'SKU-LIP-CR' },
      { id: 'var-22b', name: 'Berry Bliss', color: 'Berry Bliss', colorHex: '#8b008b', stock: 25, sku: 'SKU-LIP-BB' },
      { id: 'var-22c', name: 'Nude Rose', color: 'Nude Rose', colorHex: '#d4a0a0', stock: 35, sku: 'SKU-LIP-NR' },
      { id: 'var-22d', name: 'Mauve Dream', color: 'Mauve Dream', colorHex: '#b784a7', stock: 28, sku: 'SKU-LIP-MD' },
    ],
    tags: ['lipstick', 'matte', 'velvet', 'beauty', 'makeup'], rating: 4.5, reviewCount: 678,
    features: ['12-Hour Wear', 'Velvet Matte Finish', 'Shea Butter Infused', 'Vitamin E', 'Precision Bullet'],
    specifications: [
      { label: 'Finish', value: 'Velvet Matte' },
      { label: 'Weight', value: '4.2g' },
      { label: 'Ingredients', value: 'Shea Butter, Vitamin E' },
      { label: 'Cruelty Free', value: 'Yes' },
    ],
    isNew: false, isFeatured: false, isTrending: true, isBestSeller: false, discount: 0,
    stock: 120, sku: 'SKU-LIP-001',
    seo: { title: 'Velvet Matte Lipstick', description: 'Long-lasting velvet matte lipstick', keywords: ['lipstick', 'matte', 'velvet'] },
    createdAt: daysAgo(20),
  },
  {
    id: 'prod-23', name: 'ProFlex Yoga Mat', slug: 'proflex-yoga-mat',
    description: 'Premium 6mm thick yoga mat with alignment lines. Made from eco-friendly natural tree rubber with a microfiber suede top layer that grips better as you sweat. Includes carrying strap.',
    shortDescription: '6mm Thick | Natural Tree Rubber | Alignment Lines | Eco-Friendly',
    price: 89.99, compareAtPrice: 0, currency: 'USD',
    images: [
      { id: 'img-23a', url: 'https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=800&q=80&auto=format&fit=crop', alt: 'ProFlex Yoga Mat', isPrimary: true },
    ],
    category: categories[6], brand: brands[6],
    variants: [
      { id: 'var-23a', name: 'Lavender', color: 'Lavender', colorHex: '#e6e6fa', stock: 20, sku: 'SKU-YOGA-LV' },
      { id: 'var-23b', name: 'Ocean Teal', color: 'Ocean Teal', colorHex: '#008080', stock: 18, sku: 'SKU-YOGA-OT' },
      { id: 'var-23c', name: 'Charcoal', color: 'Charcoal', colorHex: '#36454f', stock: 25, sku: 'SKU-YOGA-CH' },
    ],
    tags: ['yoga', 'mat', 'fitness', 'eco-friendly', 'sports'], rating: 4.7, reviewCount: 534,
    features: ['Natural Tree Rubber Base', 'Microfiber Suede Top', 'Alignment Lines', '6mm Thick', 'Includes Carrying Strap'],
    specifications: [
      { label: 'Material', value: 'Natural Rubber / Microfiber Suede' },
      { label: 'Thickness', value: '6mm' },
      { label: 'Size', value: '72" x 26"' },
      { label: 'Weight', value: '2.5 kg' },
    ],
    isNew: true, isFeatured: true, isTrending: false, isBestSeller: false, discount: 0,
    stock: 70, sku: 'SKU-YOGA-001',
    seo: { title: 'ProFlex Yoga Mat', description: 'Eco-friendly yoga mat with alignment lines', keywords: ['yoga', 'mat', 'eco-friendly'] },
    createdAt: daysAgo(4),
  },
  {
    id: 'prod-24', name: 'Titan Resistance Bands Set', slug: 'titan-resistance-bands-set',
    description: 'Complete home gym in a bag. Set of 5 stacked resistance bands (10-50 lbs), each with anti-snap technology and reinforced stitching. Includes door anchor, ankle straps, and carrying bag.',
    shortDescription: '5 Bands (10-50 lbs) | Anti-Snap | Door Anchor | Carry Bag',
    price: 49.99, compareAtPrice: 64.99, currency: 'USD',
    images: [
      { id: 'img-24a', url: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=800&q=80&auto=format&fit=crop', alt: 'Titan Resistance Bands', isPrimary: true },
    ],
    category: categories[6], brand: brands[6],
    variants: [
      { id: 'var-24a', name: 'Standard Set', stock: 40, sku: 'SKU-BAND-STD' },
      { id: 'var-24b', name: 'Pro Set (Includes Handles)', stock: 25, sku: 'SKU-BAND-PRO' },
    ],
    tags: ['bands', 'resistance', 'fitness', 'home gym', 'sports'], rating: 4.4, reviewCount: 891,
    features: ['5 Resistance Levels (10-50 lbs)', 'Anti-Snap Technology', 'Reinforced Stitching', 'Door Anchor Included', 'Carrying Bag Included'],
    specifications: [
      { label: 'Resistance', value: '10 / 20 / 30 / 40 / 50 lbs' },
      { label: 'Material', value: 'Natural Latex' },
      { label: 'Includes', value: '5 Bands, Door Anchor, Ankle Straps, Bag' },
    ],
    isNew: false, isFeatured: false, isTrending: false, isBestSeller: true, discount: 23,
    stock: 180, sku: 'SKU-BAND-001',
    seo: { title: 'Titan Resistance Bands Set', description: 'Complete resistance bands home gym set', keywords: ['resistance bands', 'fitness', 'home gym'] },
    createdAt: daysAgo(55),
  },
  {
    id: 'prod-25', name: 'The Art of Code', slug: 'the-art-of-code',
    description: 'A beautifully bound hardcover exploration of software craftsmanship. From algorithms to architecture, this book distills decades of wisdom into practical, timeless principles for developers at every level.',
    shortDescription: 'Hardcover | Software Craftsmanship | 432 Pages',
    price: 39.99, compareAtPrice: 49.99, currency: 'USD',
    images: [
      { id: 'img-25a', url: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=800&q=80&auto=format&fit=crop', alt: 'The Art of Code Book', isPrimary: true },
    ],
    category: categories[7], brand: brands[7],
    variants: [
      { id: 'var-25a', name: 'Hardcover', stock: 50, sku: 'SKU-BOOK-HC' },
      { id: 'var-25b', name: 'Paperback', stock: 100, sku: 'SKU-BOOK-PB' },
    ],
    tags: ['book', 'programming', 'software', 'education'], rating: 4.8, reviewCount: 234,
    features: ['Hardcover Edition', '432 Pages', 'Illustrated Diagrams', 'Practical Exercises', 'Foreword by Industry Leaders'],
    specifications: [
      { label: 'Format', value: 'Hardcover / Paperback' },
      { label: 'Pages', value: '432' },
      { label: 'Publisher', value: 'Page & Quill Press' },
      { label: 'ISBN', value: '978-0-123456-78-9' },
    ],
    isNew: true, isFeatured: true, isTrending: false, isBestSeller: false, discount: 20,
    stock: 150, sku: 'SKU-BOOK-001',
    seo: { title: 'The Art of Code', description: 'Software craftsmanship book', keywords: ['book', 'programming', 'software'] },
    createdAt: daysAgo(1),
  },
  {
    id: 'prod-26', name: 'Mindful Design', slug: 'mindful-design',
    description: 'A comprehensive guide to creating digital products that respect human attention and foster well-being. Packed with research-backed principles, case studies, and actionable patterns for ethical design.',
    shortDescription: 'UX Design | Ethical Design | 320 Pages | Case Studies',
    price: 34.99, compareAtPrice: 0, currency: 'USD',
    images: [
      { id: 'img-26a', url: 'https://images.unsplash.com/photo-1495440639909-3df5b5b7f4c6?w=800&q=80&auto=format&fit=crop', alt: 'Mindful Design Book', isPrimary: true },
    ],
    category: categories[7], brand: brands[7],
    variants: [
      { id: 'var-26a', name: 'Paperback', stock: 80, sku: 'SKU-BOOK2-PB' },
      { id: 'var-26b', name: 'Kindle Edition', stock: 999, sku: 'SKU-BOOK2-KE' },
    ],
    tags: ['book', 'design', 'ux', 'ethics', 'education'], rating: 4.6, reviewCount: 178,
    features: ['Research-Backed Principles', 'Real-World Case Studies', 'Actionable Patterns', '320 Pages', 'Full-Color Illustrations'],
    specifications: [
      { label: 'Format', value: 'Paperback / Kindle' },
      { label: 'Pages', value: '320' },
      { label: 'Publisher', value: 'Page & Quill Press' },
      { label: 'ISBN', value: '978-0-987654-32-1' },
    ],
    isNew: false, isFeatured: false, isTrending: true, isBestSeller: false, discount: 0,
    stock: 200, sku: 'SKU-BOOK2-001',
    seo: { title: 'Mindful Design', description: 'Ethical UX design book', keywords: ['book', 'design', 'ux'] },
    createdAt: daysAgo(14),
  },
];

const testUser: User = {
  id: 'user-1',
  email: 'john@example.com',
  firstName: 'John',
  lastName: 'Doe',
  avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&q=80&auto=format&fit=crop',
  role: 'customer',
  phone: '+1 (555) 123-4567',
  isVerified: true,
  createdAt: daysAgo(365),
};

const mockAddresses: Address[] = [
  {
    id: 'addr-1',
    label: 'Home',
    firstName: 'John',
    lastName: 'Doe',
    street: '123 Main Street',
    city: 'San Francisco',
    state: 'CA',
    zipCode: '94105',
    country: 'United States',
    phone: '+1 (555) 123-4567',
    isDefault: true,
  },
  {
    id: 'addr-2',
    label: 'Office',
    firstName: 'John',
    lastName: 'Doe',
    street: '456 Market Street',
    city: 'San Francisco',
    state: 'CA',
    zipCode: '94107',
    country: 'United States',
    phone: '+1 (555) 987-6543',
    isDefault: false,
  },
];

const mockReviews: Review[] = [
  {
    id: 'rev-1',
    user: { id: 'user-2', firstName: 'Sarah', lastName: 'Chen', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&q=80&auto=format&fit=crop' },
    productId: 'prod-1',
    rating: 5,
    title: 'Best laptop I have ever owned',
    content: 'The display is absolutely stunning. I use it for both work and creative projects, and it handles everything with ease. The build quality is exceptional.',
    images: [],
    isVerifiedPurchase: true,
    helpfulCount: 47,
    createdAt: daysAgo(5),
  },
  {
    id: 'rev-2',
    user: { id: 'user-3', firstName: 'Marcus', lastName: 'Johnson', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&q=80&auto=format&fit=crop' },
    productId: 'prod-1',
    rating: 4,
    title: 'Almost perfect',
    content: 'Incredible machine, but the battery could be better. I get about 8-9 hours with mixed use, not quite the advertised 12.',
    images: [],
    isVerifiedPurchase: true,
    helpfulCount: 23,
    createdAt: daysAgo(8),
  },
  {
    id: 'rev-3',
    user: { id: 'user-4', firstName: 'Emily', lastName: 'Rodriguez', avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&q=80&auto=format&fit=crop' },
    productId: 'prod-11',
    rating: 5,
    title: 'Most comfortable sneakers ever',
    content: 'The air unit makes a huge difference. I can walk all day without any foot fatigue. They also look incredible.',
    images: [],
    isVerifiedPurchase: true,
    helpfulCount: 56,
    createdAt: daysAgo(3),
  },
  {
    id: 'rev-4',
    user: { id: 'user-5', firstName: 'Alex', lastName: 'Kim', avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&q=80&auto=format&fit=crop' },
    productId: 'prod-6',
    rating: 5,
    title: 'Perfect hoodie',
    content: 'The quality is unmatched. So soft, fits perfectly, and the organic cotton feels great against the skin.',
    images: [],
    isVerifiedPurchase: true,
    helpfulCount: 31,
    createdAt: daysAgo(10),
  },
  {
    id: 'rev-5',
    user: { id: 'user-6', firstName: 'Jessica', lastName: 'Taylor', avatar: 'https://images.unsplash.com/photo-1489424731084-a5d8b219a5bb?w=100&q=80&auto=format&fit=crop' },
    productId: 'prod-21',
    rating: 4,
    title: 'Skin feels amazing',
    content: 'After two weeks of use, my skin is noticeably brighter and more hydrated. A little goes a long way.',
    images: [],
    isVerifiedPurchase: true,
    helpfulCount: 18,
    createdAt: daysAgo(14),
  },
];

const mockFlashSales: FlashSale[] = [
  {
    id: 'flash-1',
    name: 'Summer Tech Blowout',
    description: 'Up to 40% off on premium electronics',
    startDate: daysAgo(1),
    endDate: daysFromNow(5),
    discount: 30,
    products: products.slice(0, 3),
    isActive: true,
  },
  {
    id: 'flash-2',
    name: 'Flash Sneaker Drop',
    description: 'Limited time deals on our most popular sneakers',
    startDate: daysAgo(0.5),
    endDate: daysFromNow(2),
    discount: 25,
    products: [products[10], products[11], products[12]],
    isActive: true,
  },
];

const mockFAQs: FAQ[] = [
  { id: 'faq-1', question: 'What is your return policy?', answer: 'We offer free returns within 30 days of delivery. Items must be unworn with tags attached.', category: 'Returns', isPopular: true },
  { id: 'faq-2', question: 'How long does shipping take?', answer: 'Standard shipping takes 5-7 business days. Express (2-3) and Next Day (1) options are available.', category: 'Shipping', isPopular: true },
  { id: 'faq-3', question: 'Do you ship internationally?', answer: 'Yes, we ship to over 50 countries worldwide. Duties and taxes may apply.', category: 'Shipping', isPopular: false },
  { id: 'faq-4', question: 'How do I track my order?', answer: 'Once shipped, you will receive a tracking number via email. You can also track in your account.', category: 'Orders', isPopular: true },
  { id: 'faq-5', question: 'Can I change or cancel my order?', answer: 'Orders can be modified within 1 hour of placement. Contact support immediately for changes.', category: 'Orders', isPopular: false },
  { id: 'faq-6', question: 'Is my payment information secure?', answer: 'Absolutely. We use 256-bit SSL encryption and never store your full card details.', category: 'Security', isPopular: true },
  { id: 'faq-7', question: 'Do you offer gift wrapping?', answer: 'Yes, gift wrapping is available for $4.99. You can add a personal message during checkout.', category: 'Services', isPopular: false },
  { id: 'faq-8', question: 'What is your price match policy?', answer: 'We match prices from major competitors up to 14 days after purchase. Restrictions apply.', category: 'Pricing', isPopular: false },
];

const mockNotifications: Notification[] = [
  { id: 'notif-1', type: 'order', title: 'Order Shipped', message: 'Your order #NC-2024-7842 has been shipped!', isRead: false, link: '/account/orders', createdAt: daysAgo(0.5) },
  { id: 'notif-2', type: 'flash_sale', title: 'Flash Sale Live', message: 'Up to 40% off electronics - ends in 5 days!', isRead: false, link: '/products', createdAt: daysAgo(1) },
  { id: 'notif-3', type: 'wishlist', title: 'Back in Stock', message: 'The Air Max Pulse 3000 is back in your size!', isRead: true, link: '/products/air-max-pulse-3000', createdAt: daysAgo(3) },
  { id: 'notif-4', type: 'price_drop', title: 'Price Drop Alert', message: 'Merino Wool Turtleneck dropped by 15%', isRead: true, link: '/products/merino-wool-turtleneck', createdAt: daysAgo(5) },
  { id: 'notif-5', type: 'promotion', title: 'Welcome Gift', message: 'Use code WELCOME15 for 15% off your next order!', isRead: true, link: '/products', createdAt: daysAgo(7) },
];

function paginate<T>(data: T[], page: number, limit = 12): PaginatedResponse<T> {
  const total = data.length;
  const totalPages = Math.ceil(total / limit);
  const safePage = Math.max(1, Math.min(page, totalPages || 1));
  const start = (safePage - 1) * limit;
  const paginatedData = data.slice(start, start + limit);

  return {
    data: paginatedData,
    total,
    page: safePage,
    limit,
    totalPages,
  };
}

function filterProducts(filters?: Partial<SearchFilters>): Product[] {
  let filtered = [...products];

  if (!filters) return filtered;

  if (filters.query) {
    const q = filters.query.toLowerCase();
    filtered = filtered.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.tags.some((t) => t.toLowerCase().includes(q)) ||
        p.brand.name.toLowerCase().includes(q) ||
        p.category.name.toLowerCase().includes(q)
    );
  }

  if (filters.category) {
    filtered = filtered.filter(
      (p) =>
        p.category.id === filters.category ||
        p.category.slug === filters.category
    );
  }

  if (filters.brand) {
    filtered = filtered.filter(
      (p) =>
        p.brand.id === filters.brand ||
        p.brand.slug === filters.brand
    );
  }

  if (filters.minPrice !== undefined) {
    filtered = filtered.filter((p) => p.price >= filters.minPrice!);
  }

  if (filters.maxPrice !== undefined) {
    filtered = filtered.filter((p) => p.price <= filters.maxPrice!);
  }

  if (filters.rating) {
    filtered = filtered.filter((p) => p.rating >= filters.rating!);
  }

  if (filters.colors && filters.colors.length > 0) {
    filtered = filtered.filter((p) =>
      p.variants.some((v) => filters.colors!.includes(v.color || ''))
    );
  }

  if (filters.sizes && filters.sizes.length > 0) {
    filtered = filtered.filter((p) =>
      p.variants.some((v) => filters.sizes!.includes(v.size || ''))
    );
  }

  if (filters.availability === 'in_stock') {
    filtered = filtered.filter((p) => p.stock > 0);
  } else if (filters.availability === 'out_of_stock') {
    filtered = filtered.filter((p) => p.stock <= 0);
  }

  if (filters.discount) {
    filtered = filtered.filter((p) => (p.discount || 0) >= filters.discount!);
  }

  if (filters.sortBy) {
    switch (filters.sortBy) {
      case 'newest':
        filtered.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        break;
      case 'price_asc':
        filtered.sort((a, b) => a.price - b.price);
        break;
      case 'price_desc':
        filtered.sort((a, b) => b.price - a.price);
        break;
      case 'rating':
        filtered.sort((a, b) => b.rating - a.rating);
        break;
      case 'popular':
        filtered.sort((a, b) => b.reviewCount - a.reviewCount);
        break;
      case 'discount':
        filtered.sort((a, b) => (b.discount || 0) - (a.discount || 0));
        break;
    }
  }

  return filtered;
}

export const api = {
  getProducts: async (filters?: Partial<SearchFilters>, page = 1): Promise<PaginatedResponse<Product>> => {
    await delay(randomBetween(200, 600));
    const filtered = filterProducts(filters);
    return paginate(filtered, page);
  },

  getProduct: async (slug: string): Promise<Product> => {
    await delay(randomBetween(100, 300));
    const product = products.find((p) => p.slug === slug);
    if (!product) throw new Error(`Product not found: ${slug}`);
    return product;
  },

  getFeaturedProducts: async (): Promise<Product[]> => {
    await delay(randomBetween(100, 300));
    return products.filter((p) => p.isFeatured).slice(0, 8);
  },

  getTrendingProducts: async (): Promise<Product[]> => {
    await delay(randomBetween(100, 300));
    return products.filter((p) => p.isTrending).slice(0, 8);
  },

  getBestSellers: async (): Promise<Product[]> => {
    await delay(randomBetween(100, 300));
    return products.filter((p) => p.isBestSeller).slice(0, 8);
  },

  getNewArrivals: async (): Promise<Product[]> => {
    await delay(randomBetween(100, 300));
    return products
      .filter((p) => p.isNew)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 8);
  },

  getRelatedProducts: async (productId: string): Promise<Product[]> => {
    await delay(randomBetween(100, 300));
    const product = products.find((p) => p.id === productId);
    if (!product) return [];
    return products
      .filter(
        (p) =>
          p.id !== productId &&
          (p.category.id === product.category.id || p.brand.id === product.brand.id)
      )
      .slice(0, 4);
  },

  getFrequentlyBoughtTogether: async (productId: string): Promise<Product[]> => {
    await delay(randomBetween(100, 300));
    const product = products.find((p) => p.id === productId);
    if (!product) return [];
    return products
      .filter(
        (p) =>
          p.id !== productId &&
          p.price < product.price * 0.5 &&
          p.tags.some((t) => product.tags.includes(t))
      )
      .slice(0, 3);
  },

  getCategories: async (): Promise<Category[]> => {
    await delay(randomBetween(100, 200));
    return categories;
  },

  getCategory: async (slug: string): Promise<Category> => {
    await delay(randomBetween(100, 200));
    const category = categories.find((c) => c.slug === slug);
    if (!category) throw new Error(`Category not found: ${slug}`);
    return category;
  },

  getBrands: async (): Promise<Brand[]> => {
    await delay(randomBetween(100, 200));
    return brands;
  },

  getProductReviews: async (productId: string): Promise<Review[]> => {
    await delay(randomBetween(100, 300));
    return mockReviews.filter((r) => r.productId === productId);
  },

  addReview: async (review: Omit<Review, 'id' | 'createdAt'>): Promise<Review> => {
    await delay(randomBetween(200, 500));
    const newReview: Review = {
      ...review,
      id: `rev-${randomId()}`,
      createdAt: new Date().toISOString(),
    };
    mockReviews.push(newReview);
    return newReview;
  },

  getOrders: async (_userId: string): Promise<Order[]> => {
    await delay(randomBetween(200, 400));
    return [];
  },

  getOrder: async (_orderId: string): Promise<Order> => {
    await delay(randomBetween(100, 200));
    throw new Error('Order not found');
  },

  createOrder: async (order: Omit<Order, 'id' | 'createdAt' | 'orderNumber'>): Promise<Order> => {
    await delay(randomBetween(500, 1000));
    const newOrder: Order = {
      ...order,
      id: `order-${randomId()}`,
      orderNumber: `NC-${now.getFullYear()}-${randomBetween(1000, 9999)}`,
      createdAt: new Date().toISOString(),
    };
    return newOrder;
  },

  login: async (email: string, _password: string): Promise<User> => {
    await delay(randomBetween(300, 700));
    if (email === testUser.email) return testUser;
    throw new Error('Invalid credentials');
  },

  register: async (userData: Partial<User>): Promise<User> => {
    await delay(randomBetween(300, 700));
    const newUser: User = {
      id: `user-${randomId()}`,
      email: userData.email || '',
      firstName: userData.firstName || '',
      lastName: userData.lastName || '',
      role: 'customer',
      isVerified: false,
      createdAt: new Date().toISOString(),
      ...userData,
    };
    return newUser;
  },

  getActiveFlashSales: async (): Promise<FlashSale[]> => {
    await delay(randomBetween(100, 200));
    return mockFlashSales;
  },

  searchProducts: async (query: string): Promise<Product[]> => {
    await delay(randomBetween(100, 400));
    if (!query.trim()) return [];
    const q = query.toLowerCase();
    return products
      .filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.brand.name.toLowerCase().includes(q) ||
          p.category.name.toLowerCase().includes(q)
      )
      .slice(0, 10);
  },

  getSearchSuggestions: async (query: string): Promise<SearchSuggestion[]> => {
    await delay(randomBetween(50, 150));
    if (!query.trim()) return [];
    const q = query.toLowerCase();
    const suggestions: SearchSuggestion[] = [];
    const matchedProducts = products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.brand.name.toLowerCase().includes(q)
    );

    matchedProducts.slice(0, 5).forEach((p) => {
      suggestions.push({ type: 'product', text: p.name, image: '', url: `/products/${p.slug}` });
    });

    const matchedBrand = brands.find((b) => b.name.toLowerCase().includes(q));
    if (matchedBrand) {
      suggestions.push({ type: 'brand', text: matchedBrand.name, image: '', url: `/products?brand=${matchedBrand.slug}` });
    }

    suggestions.push({ type: 'query', text: query, url: `/products?query=${encodeURIComponent(query)}` });

    return suggestions.slice(0, 8);
  },

  getFAQs: async (): Promise<FAQ[]> => {
    await delay(randomBetween(100, 200));
    return mockFAQs;
  },

  createSupportTicket: async (ticket: Partial<SupportTicket>): Promise<SupportTicket> => {
    await delay(randomBetween(200, 500));
    return {
      id: `ticket-${randomId()}`,
      subject: ticket.subject || '',
      category: ticket.category || 'general',
      status: 'open',
      priority: ticket.priority || 'medium',
      messages: ticket.messages || [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  },

  getAddresses: async (_userId: string): Promise<Address[]> => {
    await delay(randomBetween(100, 200));
    return mockAddresses;
  },

  addAddress: async (address: Address): Promise<Address> => {
    await delay(randomBetween(200, 400));
    mockAddresses.push(address);
    return address;
  },

  getNotifications: async (_userId: string): Promise<Notification[]> => {
    await delay(randomBetween(100, 200));
    return mockNotifications;
  },

  createProduct: async (product: Omit<Product, 'id'>): Promise<Product> => {
    await delay(randomBetween(300, 600));
    const newProduct: Product = {
      ...product,
      id: `prod-${randomId()}`,
    };
    products.push(newProduct);
    return newProduct;
  },

  updateProduct: async (product: Partial<Product>): Promise<Product> => {
    await delay(randomBetween(200, 500));
    const index = products.findIndex((p) => p.id === product.id);
    if (index === -1) throw new Error('Product not found');
    products[index] = { ...products[index], ...product };
    return products[index];
  },

  deleteProduct: async (productId: string): Promise<void> => {
    await delay(randomBetween(200, 400));
    const index = products.findIndex((p) => p.id === productId);
    if (index === -1) throw new Error('Product not found');
    products.splice(index, 1);
  },
};
