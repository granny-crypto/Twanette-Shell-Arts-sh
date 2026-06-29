export interface Product {
  id: string;
  title: string;
  title_en?: string;
  price: number;
  description: string;
  description_en?: string;
  category: string;
  details: string[];
  details_en?: string[];
  image: string;
  hoverImage: string;
  size: string;
  size_en?: string;
}

export interface Story {
  tag: string;
  tag_en?: string;
  title: string;
  title_en?: string;
  summary: string;
  summary_en?: string;
  readTime: string;
  readTime_en?: string;
  content?: string; // Long-form writing for the essay
  content_en?: string;
}

export interface CustomSection {
  id: string;
  title: string;
  title_en?: string;
  subtitle?: string;
  subtitle_en?: string;
  contentType: 'text' | 'bento' | 'faq' | 'contact';
  contentJson: string; // Dynamic content parsed based on contentType
  contentJson_en?: string;
  active: boolean;
}

export interface SiteConfig {
  adminLogoShape?: 'shell' | 'key' | 'lock';
  colors: {
    cream: string;
    creamDark: string;
    charcoal: string;
    charcoalLight: string;
    gold: string;
    sage: string;
  };
  fonts: {
    sans: string;
    serif: string;
    mono: string;
  };
  products: Product[];
  essays: Story[];
  customSections: CustomSection[];
  hero: {
    tag: string;
    tag_en?: string;
    title: string;
    title_en?: string;
    subtitle: string;
    subtitle_en?: string;
    ctaText: string;
    ctaText_en?: string;
    imageUrl?: string;
    secondaryImageUrl?: string;
    watermarkText?: string;
    watermarkText_en?: string;
  };
  about: {
    tag: string;
    tag_en?: string;
    title: string;
    title_en?: string;
    subtitle: string;
    subtitle_en?: string;
    pillars: Array<{ title: string; desc: string; title_en?: string; desc_en?: string }>;
    imageUrl?: string;
    coordinates?: string;
    coordinates_en?: string;
    atelierTown?: string;
    atelierTown_en?: string;
    pickupNoticeTitle?: string;
    pickupNoticeTitle_en?: string;
    pickupNoticeDesc?: string;
    pickupNoticeDesc_en?: string;
    authorQuote?: string;
    authorQuote_en?: string;
    cabinTag?: string;
    cabinTag_en?: string;
    cabinTitle?: string;
    cabinTitle_en?: string;
    facebookUrl?: string;
  };
  background?: {
    imageUrl?: string;
    opacity?: number;
    patternType?: string; // e.g. 'none' | 'ripple' | 'paper-grain' | 'custom'
    fixed?: boolean;
  };
  categories?: string[];
  layout?: SiteLayoutConfig;
  whatsappTemplates?: {
    af: string;
    en: string;
  };
}

export interface SiteLayoutConfig {
  sectionOrder?: string[]; // e.g. ['hero', 'products', 'about', 'journal', 'customSections']
  sectionVisibility?: Record<string, boolean>; // e.g. { hero: true, products: true, ... }
  heroLayoutStyle?: 'left-split' | 'centered-cinematic' | 'editorial-minimal';
  productsColumns?: 2 | 3 | 4;
  productsLayoutStyle?: 'elegant-grid' | 'masonry-card' | 'minimal-deck';
  aboutPillarsStyle?: 'columns' | 'grid' | 'timeline';
  journalDisplayStyle?: 'grid' | 'list' | 'cozy-slider';
  headerStyle?: 'floating-translucent' | 'classic-elegant' | 'minimal-hidden';
  footerStyle?: 'split-socials' | 'centered-signature' | 'cozy-compact';
  globalThemeLayout?: 'default-cream' | 'ocean-sand' | 'high-contrast-charcoal';
  cardCornersShape?: 'sharp-minimal' | 'rounded-atelier' | 'organic-curved';
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface SavedOrder {
  id: string;
  date: string;
  items: CartItem[];
  total: number;
  deliveryMethod: string;
  notes?: string;
}

export interface GlobalOrder {
  id: string;
  date: string;
  customerName: string;
  customerPhone: string;
  customerAddress?: string;
  customerEmail?: string;
  items: CartItem[];
  total: number;
  deliveryMethod: string;
  notes?: string;
  createdAt: number;
}

export interface UserAccount {
  id: string; // usually email based
  email: string;
  passwordHash?: string; // stored simple password
  name: string;
  phone: string;
  address: string;
  wishlist: string[]; // array of Product.id
  orders: SavedOrder[];
}

export interface OrderDetails {
  name: string;
  phone: string;
  address: string;
  deliveryMethod: 'shipping' | 'collection';
  customNotes: string;
}

export function formatWhatsAppNumber(phone: string): string {
  if (!phone) return '';
  const clean = phone.replace(/[^\d]/g, '');
  
  // Format matching the South African requested style first
  if (clean.startsWith('27') && clean.length === 11) {
    const rest = clean.slice(2);
    return `+27 ${rest.slice(0, 2)} ${rest.slice(2, 5)} ${rest.slice(5)}`;
  }
  
  if (clean.startsWith('0') && clean.length === 10) {
    return `+27 ${clean.slice(1, 3)} ${clean.slice(3, 6)} ${clean.slice(6)}`;
  }
  
  if (clean.length === 9) {
    return `+27 ${clean.slice(0, 2)} ${clean.slice(2, 5)} ${clean.slice(5)}`;
  }
  
  if (clean.length === 10) {
    return `+${clean.slice(0, 3)} ${clean.slice(3, 6)} ${clean.slice(6)}`;
  }

  // Format any generic string with spaces for nice scannability
  return phone.replace(/(\d{3})(?=\d)/g, '$1 ').trim();
}

export function isVideoUrl(url?: string): boolean {
  if (!url) return false;
  const normalized = url.toLowerCase().trim();
  if (normalized.startsWith('data:video/')) return true;
  return (
    normalized.endsWith('.mp4') ||
    normalized.endsWith('.webm') ||
    normalized.endsWith('.ogg') ||
    normalized.endsWith('.mov') ||
    normalized.endsWith('.m4v') ||
    normalized.includes('video/mp4') ||
    normalized.includes('video/webm')
  );
}


