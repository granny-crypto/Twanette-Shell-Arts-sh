import { SiteConfig } from './types';
import { PRODUCTS, STORIES } from './data';

export const DEFAULT_SITE_CONFIG: SiteConfig = {
  adminLogoShape: 'shell',
  colors: {
    cream: '#FAF7F2',
    creamDark: '#F3EFE9',
    charcoal: '#2A323A',
    charcoalLight: '#4A535C',
    gold: '#BC9060',
    sage: '#8A9D98'
  },
  fonts: {
    sans: 'Inter',
    serif: 'Cormorant Garamond',
    mono: 'JetBrains Mono'
  },
  products: PRODUCTS,
  essays: STORIES,
  customSections: [
    {
      id: 'studio-location-hours',
      title: 'Our Coastal Harbour Cabin',
      subtitle: 'Pick-Up Hours & Guidelines',
      contentType: 'contact',
      contentJson: JSON.stringify({
        studioDescription: 'Our South African shop is tucked overlooking the beautiful blue waters of Saldanha, where each bespoke creation is detailed and hand-polished.',
        address: '12 Beach Road, Saldanha, 7395, South Africa',
        hours: [
          { days: 'Thursday - Saturday', time: '11:00 AM - 4:00 PM' },
          { days: 'Sunday', time: '12:00 PM - 3:00 PM' },
          { days: 'Monday - Wednesday', time: 'Atelier Closed for Gathering' }
        ],
        coordinates: 'Saldanha Bay, West Coast',
        whatsappInstructions: 'Click checkout on your basket to send us a direct message. We will package your selected shell art piece up, label it, and hold it in our secure studio lockboxes. You can pick it up at your absolute convenience.'
      }),
      active: true
    }
  ],
  hero: {
    tag: 'Twanette Atelier ZAR',
    title: 'Slow-Made, Sculptured Shell Artworks',
    subtitle: 'A quiet, seaside inventory of organic vessel structures forged by heavy Southern ocean tidal currents. Cleaned, refined, and hand-tailored near Saldanha, South Africa.',
    ctaText: 'Explore Collection',
    imageUrl: '',
    secondaryImageUrl: '',
    watermarkText: 'Ocean Shell'
  },
  about: {
    tag: 'Welcome to My Studio',
    title: "Twanette's Shell Arts",
    subtitle: "Welcome to Twanette's Shell Arts! I am Twanette Oosthuizen, a professional shell artist based in Saldanha on the beautiful West Coast. My passion is to transform the natural beauty of the ocean into unique, handmade flower sculptures and lush decor items for your home.",
    pillars: [
      {
        title: '100% Regenerative',
        desc: 'Only empty, hollow valves are acquired from Saldanha and West Coast tidal pools.'
      },
      {
        title: 'Slow Calibrated',
        desc: 'Each gilded scallops box demands over six hours of delicate hand-work.'
      },
      {
        title: 'Everlasting Use',
        desc: 'Built to be reused as salt pits, jewelry cases, or tea-light dishes.'
      }
    ],
    imageUrl: '',
    coordinates: '12 Beach Road, Saldanha, 7395',
    atelierTown: 'Saldanha',
    atelierTown_en: 'Saldanha',
    pickupNoticeTitle: '⚓ Enkel Afhaal By Atelier',
    pickupNoticeTitle_en: '⚓ Atelier Pick-Up Only',
    pickupNoticeDesc: 'Ons unieke skulpkunswerke kan direk by Twanette se hawe-ateljee opgetel of per koerier gestuur word.',
    pickupNoticeDesc_en: 'Our unique coastal shell art pieces can be collected directly from Twanette\'s harbor studio cabin or couriered.',
    authorQuote: 'Each artwork is hand-shaped from natural marine materials such as sandgaper, oyster, mussel, and scallop shells. To protect the unique textures and ensure a durable, glossy finish, I use advanced techniques such as resin, gums, and fine gold leaf accents (Rub n Buff). Please note that I focus exclusively on unique shell dishes and flower sculptures and do not manufacture handmade jewelry.',
    cabinTag: 'Our Atelier Blueprint',
    cabinTitle: "Twanette's Harbor Cabin",
    facebookUrl: 'https://www.facebook.com/twanetteshellarts'
  },
  background: {
    imageUrl: '',
    opacity: 0.15,
    patternType: 'none',
    fixed: true
  },
  categories: [
    'Aroma & Incense',
    'Coastal Sculptures',
    'Fine Storage',
    'Ritual & Cleanse',
    'Fine Stationery'
  ],
  layout: {
    sectionOrder: ['hero', 'products', 'about', 'journal', 'customSections'],
    sectionVisibility: {
      hero: true,
      products: true,
      about: true,
      journal: true,
      customSections: true
    },
    heroLayoutStyle: 'left-split',
    productsColumns: 4,
    productsLayoutStyle: 'elegant-grid',
    aboutPillarsStyle: 'columns',
    journalDisplayStyle: 'grid',
    headerStyle: 'floating-translucent',
    footerStyle: 'split-socials',
    globalThemeLayout: 'default-cream',
    cardCornersShape: 'rounded-atelier'
  },
  whatsappTemplates: {
    af: `*TWANETTE SE SKULPKUNS — SPESIALE BESTELLING* 🐚✨

*DEALER / KLIËNT INLIGTING:*
• *Naam:* {name}
• *Kontak Foon:* {phone}
• *Afleweringsmetode:* Afhaal by Hawekajuit-Ateljee 🏡 (Gratis)

*BESTELLINGSLYS:*
{items}

*OPSOMMING BESONDERHEDE:*
• Subtotaal: R {subtotal}
• Afhaalkoste: GRATIS
• *HOOF TOTAAL:* *R {total}*

{notes}

*Goeiedag Twanette! Ek het hierdie skulpkuns-bestelling via die webwerf saamgestel. Laat weet my asseblief wanneer my gekose kunswerke gereed sal wees vir afhaal en hoe ons die bankbesonderhede kan koördineer. Baie dankie!* 🌊`,
    en: `*TWANETTE'S SHELL ARTS — CUSTOM ORDER* 🐚✨

*CUSTOMER INFO:*
• *Name:* {name}
• *Contact Phone:* {phone}
• *Delivery Method:* Studio Atelier Pick-Up at Harbour Cabin 🏡 (Complimentary)

*ORDER LIST:*
{items}

*SUMMARY DETAILS:*
• Subtotal: R {subtotal}
• Pickup Fee: COMPLIMENTARY
• *TOTAL VALUE:* *R {total}*

{notes}

*Hello Twanette! I have compiled this slow-made shell request from your gallery applet. Let me know when my collection pieces will be ready for Atelier Pick-Up and we can coordinate secure bank transfer details. Thank you!* 🌊`
  }
};

export const COLOR_THEMES = [
  {
    name: 'Original Coastal Lodge',
    colors: {
      cream: '#FAF7F2',
      creamDark: '#F3EFE9',
      charcoal: '#2A323A',
      charcoalLight: '#4A535C',
      gold: '#BC9060',
      sage: '#8A9D98'
    }
  },
  {
    name: 'Ocean Blue Slate',
    colors: {
      cream: '#F2F6F8',
      creamDark: '#E4ECF0',
      charcoal: '#1A2936',
      charcoalLight: '#3D5466',
      gold: '#A58055',
      sage: '#7C93A4'
    }
  },
  {
    name: 'Sunset Terracotta',
    colors: {
      cream: '#FAF5EE',
      creamDark: '#F2E9DD',
      charcoal: '#3A2722',
      charcoalLight: '#5C443D',
      gold: '#C57E65',
      sage: '#98978B'
    }
  },
  {
    name: 'Minimalist Olive',
    colors: {
      cream: '#FAF9F5',
      creamDark: '#F1EFE6',
      charcoal: '#252924',
      charcoalLight: '#4A5048',
      gold: '#9A8256',
      sage: '#76856E'
    }
  },
  {
    name: 'Deep Oyster Black',
    colors: {
      cream: '#1C1F22',
      creamDark: '#141618',
      charcoal: '#FAF7F2',
      charcoalLight: '#CFCABF',
      gold: '#D6A66E',
      sage: '#798C81'
    }
  }
];

export const GOOGLE_SERIF_FONTS = [
  'Cormorant Garamond',
  'Playfair Display',
  'Lora',
  'Cinzel',
  'Prata',
  'EB Garamond'
];

export const GOOGLE_SANS_FONTS = [
  'Inter',
  'Space Grotesk',
  'Montserrat',
  'Work Sans',
  'Archivo',
  'Outfit'
];

export const GOOGLE_MONO_FONTS = [
  'JetBrains Mono',
  'Fira Code',
  'Space Mono',
  'DM Mono',
  'Courier Prime'
];
