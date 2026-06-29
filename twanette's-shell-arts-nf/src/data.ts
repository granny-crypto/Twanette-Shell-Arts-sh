import { Product } from './types';

export const PRODUCTS: Product[] = [
  {
    id: 'shell-flowers',
    title: 'Shell Flowers & Flower Sculptures',
    price: 150,
    category: 'Coastal Sculptures',
    description: 'Beautiful, hand-shaped flowers and designs made from the finest selected shells.',
    details: [
      '100% sustainably-sourced local shells',
      'Individually hand-formed and bonded',
      'Protected with a professional durable lacquer',
      'Custom sizes and combinations available'
    ],
    image: 'bg-radial-gradient(ellipse_at_bottom_left,_var(--tw-gradient-stops)) from-emerald-100 via-stone-200 to-amber-50',
    hoverImage: 'bg-radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops)) from-emerald-50 via-[#FAF7F2] to-amber-100',
    size: 'Various Sizes'
  },
  {
    id: 'shell-dishes',
    title: 'Shell Dishes & Decorative Plates',
    price: 180,
    category: 'Fine Storage',
    description: 'Exclusive decorative dishes and plates finished with resin and gold leaf, perfect as a centerpiece in any room.',
    details: [
      'Natural scallop and oyster backdrops',
      'Finished with thick high-gloss resin',
      'Accented with real gold leaf (Rub n Buff)',
      'Water-resistant and highly durable'
    ],
    image: 'bg-radial-gradient(ellipse_at_bottom_left,_var(--tw-gradient-stops)) from-cyan-100 via-teal-50 to-indigo-100',
    hoverImage: 'bg-radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops)) from-cyan-200 via-stone-100 to-indigo-50',
    size: 'Unique Shapes'
  },
  {
    id: 'commemorative-designs',
    title: "Special Commemorative Designs ('Eileen' Rose)",
    price: 290,
    category: 'Coastal Sculptures',
    description: 'Unique, custom-made artworks where shells can even be collected specially for you or sent to us for a personalized keepsake.',
    details: [
      'Bespoke composition and arrangement',
      'Custom keepsake collection options',
      'A beautiful personal monument for your home',
      'Handcrafted with pristine attention to detail'
    ],
    image: 'bg-radial-gradient(ellipse_at_bottom_left,_var(--tw-gradient-stops)) from-amber-100 via-yellow-50 to-stone-200',
    hoverImage: 'bg-radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops)) from-amber-200 via-stone-50 to-yellow-100',
    size: 'Bespoke Custom'
  }
];

export const WORKSHOPS = [
  {
    date: '28th June, 2026',
    title: 'Sea-Glass & Slate Crafting',
    status: 'ALMOST FULL',
    price: 130,
    time: '2:30 PM - 5:30 PM',
    description: 'Master the delicate task of hand-wiring beach combed glass shards with pure copper cord over slate. Sip Tasmanian organic cider and eat native cheeses.'
  },
  {
    date: '12th July, 2026',
    title: 'Hand-Gilding & Oyster Lacquer',
    status: '6 SPOTS LEFT',
    price: 145,
    time: '1:00 PM - 4:00 PM',
    description: 'Learn the ancient Japanese gilding techniques utilizing gold leaf and plant lacquers on raw Pacific oyster shells. Take home a beautiful pair of soy candle dishes.'
  },
  {
    date: '25th July, 2026',
    title: 'Shell-Poured Scented Soy Candles',
    status: 'SELLING FAST',
    price: 160,
    time: '3:00 PM - 6:00 PM',
    description: 'A comprehensive guide to wax tempering and botanic oil formulation. Blend your custom island cypress fragrance and pour it inside natural cone and scallops.'
  }
];

export const STORIES = [
  {
    tag: 'Artisan Profile',
    title: 'Whispering Depths: The Craft of Tasmanian Shell Polishing',
    summary: 'A long journey down to the rocky channels of the D’Entrecasteaux Channel where our premium abalone are sought, following a fourth-generation slow-polishing methodology that reveals the rainbow soul of the calcium carbonate core.',
    readTime: '6 min read'
  },
  {
    tag: 'Living Space',
    title: 'Quiet Tide: Bringing Sea Aesthetics Into Minimalist Architecture',
    summary: 'How to structure home sanctuaries around negative space, utilizing tactile, high-texture ocean finds like bleached trumpet shells or gold-leafed oyster tea-lights to ground high-fidelity modern urban living.',
    readTime: '4 min read'
  },
  {
    tag: 'Recipe',
    title: 'Warm Salt: Ocean-Scented Autumn Sourdough & Herbed Butter',
    summary: 'An earthy recipe inspired by morning shore walks. Simple wood-fired dark rye sourdough with coarse sea-salt, fresh dill, wild sweet-fennel blossoms, and whipped cultured salted butter.',
    readTime: '5 min read'
  }
];
