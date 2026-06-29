import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ShoppingBag, Star, HelpCircle, BadgeCheck, Compass, Heart } from 'lucide-react';
import { Product, UserAccount } from '../types';
import { ClamSketch, getProductSketch } from './ShellDrawings';
import SafeImage from './SafeImage';
import { TRANSLATIONS, Language, getTranslatedCategory, TranslationKey } from '../utils/translations';

interface FeaturedProductsProps {
  products: Product[];
  onAddToCart: (product: Product) => void;
  onOpenProductInfo: (product: Product) => void;
  categories?: string[];
  columns?: 2 | 3 | 4;
  layoutStyle?: 'elegant-grid' | 'masonry-card' | 'minimal-deck';
  cardCornersShape?: 'sharp-minimal' | 'rounded-atelier' | 'organic-curved';
  currentUser: UserAccount | null;
  onToggleWishlist: (productId: string) => void;
  currentLanguage: Language;
}

export default function FeaturedProducts({ 
  products, 
  onAddToCart, 
  onOpenProductInfo, 
  categories: customCategories,
  columns = 4,
  layoutStyle = 'elegant-grid',
  cardCornersShape = 'rounded-atelier',
  currentUser,
  onToggleWishlist,
  currentLanguage
}: FeaturedProductsProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('All Artworks');
  const [visibleCount, setVisibleCount] = useState<number>(8);

  const t = (key: TranslationKey) => {
    return TRANSLATIONS[currentLanguage][key] || TRANSLATIONS['af'][key] || key;
  };

  const categories = ['All Artworks', ...(customCategories || Array.from(new Set(products.map((p) => p.category))))];

  // Filter products based on selected category
  const filteredProducts = selectedCategory === 'All Artworks'
    ? products
    : products.filter((p) => p.category === selectedCategory);

  const displayedProducts = filteredProducts.slice(0, visibleCount);

  const handleCategoryChange = (cat: string) => {
    setSelectedCategory(cat);
    setVisibleCount(8);
  };

  const colClass = columns === 2 ? 'lg:grid-cols-2' : columns === 3 ? 'lg:grid-cols-3' : 'lg:grid-cols-4';

  let roundingClass = "rounded";
  if (cardCornersShape === 'sharp-minimal') {
    roundingClass = "rounded-none";
  } else if (cardCornersShape === 'organic-curved') {
    roundingClass = "rounded-[2.25rem] rounded-tl-md rounded-br-md";
  } else if (cardCornersShape === 'rounded-atelier') {
    roundingClass = "rounded-2xl";
  }

  let cardBgClass = `group flex flex-col justify-between h-full bg-brand-cream border border-brand-charcoal/5 ${roundingClass} hover:shadow-xl hover:shadow-brand-charcoal/5 transition-all duration-350 p-3.5 sm:p-4 md:p-5`;
  if (layoutStyle === 'masonry-card') {
    cardBgClass = `group flex flex-col justify-between h-full bg-white border-2 border-brand-gold/15 ${roundingClass} hover:shadow-2xl hover:border-brand-gold/50 transition-all duration-350 p-4 sm:p-5 md:p-6`;
  } else if (layoutStyle === 'minimal-deck') {
    cardBgClass = `group flex flex-col justify-between h-full bg-transparent border-b border-brand-charcoal/10 rounded-none transition-all duration-350 p-2 py-3.5 md:py-4`;
  }

  return (
    <section id="featured-products" className="py-24 px-6 md:px-12 bg-brand-cream/95 backdrop-blur-[4px] relative z-10 border-t border-brand-charcoal/5">
      {/* Absolute floating hand-drawn clam shell layout detail */}
      <div className="absolute left-2 top-1/4 -translate-y-1/2 w-24 h-24 md:w-56 md:h-56 select-none pointer-events-none z-0">
        <ClamSketch stroke="var(--color-brand-gold)" strokeWidth={1} opacity={0.5} />
      </div>

      <div className="max-w-7xl mx-auto relative z-10">
        
        {/* Editorial Title & Categories Header */}
        <motion.div 
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, amount: 0.15 }}
          transition={{ duration: 1.0, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col lg:flex-row lg:items-end justify-between mb-16 gap-8"
        >
          <div>
            <div className="flex items-center space-x-2 text-[10px] tracking-[0.3em] uppercase text-brand-gold font-mono mb-2">
              <Compass className="w-3.5 h-3.5 animate-pulse" />
              <span>{currentLanguage === 'af' ? 'Met die hand vergul, gevorm deur getye' : 'Gilded by hands, shaped by tides'}</span>
            </div>
            <h2 className="font-serif italic text-4xl md:text-5xl lg:text-6xl text-brand-charcoal leading-none">
              {currentLanguage === 'af' ? 'Die Stadige Versameling' : 'The Slow Collection'}
            </h2>
          </div>

          {/* Clean Category Filters */}
          <div className="flex flex-nowrap md:flex-wrap overflow-x-auto no-scrollbar gap-2 text-[11px] tracking-widest uppercase font-sans font-medium pb-2 md:pb-0 -mx-6 px-6 md:mx-0 md:px-0 scroll-smooth">
            {categories.map((cat, i) => (
              <button
                key={i}
                onClick={() => handleCategoryChange(cat)}
                className={`shrink-0 px-4 py-2 rounded transition-all duration-300 font-mono relative ${
                  selectedCategory === cat
                    ? 'bg-brand-charcoal text-brand-cream border border-brand-charcoal shadow-lg shadow-brand-charcoal/5 font-bold scale-102'
                    : 'bg-brand-cream text-brand-charcoal-light border border-brand-charcoal/10 hover:border-brand-charcoal/40 hover:text-brand-charcoal'
                }`}
                id={`filter-btn-${i}`}
              >
                {getTranslatedCategory(cat, currentLanguage)}
              </button>
            ))}
          </div>
        </motion.div>

        {/* Product Cards Grid with stagger animate */}
        <motion.div 
          layout
          className={`grid grid-cols-1 md:grid-cols-2 ${colClass} gap-4 sm:gap-6 md:gap-8`}
        >
          <AnimatePresence mode="popLayout">
            {displayedProducts.map((product, i) => {
              const ProductSketch = getProductSketch(product.id);
              return (
                <motion.div
                  layout
                  id={`product-card-${product.id}`}
                  key={product.id}
                  initial={{ opacity: 0, y: 40 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: false, amount: 0.1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ 
                    duration: 0.9, 
                    ease: [0.16, 1, 0.3, 1],
                    delay: (i % 4) * 0.08 // cascading delay
                  }}
                  whileHover={{ y: -6, transition: { duration: 0.3 } }}
                  className={cardBgClass}
                >
                  {/* Product Image Stage (Elegant Gradient Placeholder box) */}
                  <div 
                    onClick={() => onOpenProductInfo(product)}
                    className="aspect-[4/5] rounded overflow-hidden relative cursor-pointer mb-5 shadow-inner border border-brand-charcoal/5 flex flex-col items-center justify-center relative p-6"
                  >
                    {/* Subtle watermarks and ripples inside image stage */}
                    <div className="absolute top-4 right-4 z-10 text-[9px] font-mono tracking-widest uppercase text-brand-charcoal-light bg-[#FAF7F2]/80 px-2 py-0.5 rounded border border-brand-charcoal/5">
                      {t('original')}
                    </div>

                    {/* Golden Heart Wishlist Toggle Button */}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation(); // prevent opening details modal
                        onToggleWishlist(product.id);
                      }}
                      className="absolute top-4 left-4 z-10 p-1.5 rounded-full bg-white/90 hover:bg-white backdrop-blur-sm shadow hover:scale-110 active:scale-95 transition-all text-brand-gold duration-200"
                      title={currentUser?.wishlist?.includes(product.id) 
                        ? (currentLanguage === 'af' ? 'Verwyder van Wenslys' : 'Remove from Wishlist') 
                        : (currentLanguage === 'af' ? 'Voeg by Wenslys' : 'Add to Wishlist')}
                      id={`wishlist-btn-${product.id}`}
                    >
                      <Heart 
                        className={`w-3.5 h-3.5 ${currentUser?.wishlist?.includes(product.id) ? 'fill-brand-gold stroke-brand-gold' : 'stroke-brand-charcoal/65'}`} 
                      />
                    </button>

                    {/* Backdrop artwork placeholder */}
                    {product.image.includes('bg-') || product.image.includes('from-') ? (
                      <>
                        <div className={`absolute inset-0 transition-transform duration-700 ease-out group-hover:scale-105 ${product.image}`} />
                        <div className={`absolute inset-0 transition-opacity duration-700 ease-out opacity-0 group-hover:opacity-100 ${product.hoverImage}`} />
                      </>
                    ) : (
                      <SafeImage 
                        src={product.image} 
                        alt={product.title} 
                        className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                        referrerPolicy="no-referrer"
                      />
                    )}

                    {/* High Quality Abstract Outline/Circle representing the shell container */}
                    <div className="relative z-10 w-28 h-28 flex items-center justify-center">
                      <motion.div 
                        animate={{ rotate: 360 }}
                        transition={{ repeat: Infinity, duration: 40, ease: 'linear' }}
                        className="absolute inset-0 rounded-full border border-brand-charcoal/10" 
                      />
                      {/* Natural golden ratio wave spirals replaced with gorgeous exact shell drawing */}
                      <div className="relative w-16 h-16 group-hover:scale-110 transition-transform duration-300">
                        <ProductSketch stroke="var(--color-brand-charcoal)" strokeWidth={1} opacity={0.6} />
                      </div>
                    </div>

                  {/* Description snippet overlay */}
                  <div className="absolute inset-x-4 bottom-4 bg-[#FAF7F2]/90 backdrop-blur-sm p-3 rounded border border-brand-charcoal/5 translate-y-3 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300 z-10 text-center">
                    <span className="text-[10px] tracking-widest uppercase text-brand-gold font-bold font-mono">
                      {currentLanguage === 'af' ? 'Sien Besonderhede' : 'View Details'}
                    </span>
                  </div>
                </div>

                {/* Text Content */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-[11px] font-mono tracking-widest uppercase text-brand-charcoal-light/65">
                    <span>{getTranslatedCategory(product.category, currentLanguage)}</span>
                  </div>

                  <h3 
                    onClick={() => onOpenProductInfo(product)}
                    className="font-serif italic text-xl md:text-2xl text-brand-charcoal hover:text-brand-gold transition-colors cursor-pointer leading-snug"
                  >
                    {product.title}
                  </h3>

                  <p className="text-[12px] text-brand-charcoal-light leading-relaxed line-clamp-2 font-sans font-light normal-case">
                    {product.description}
                  </p>

                  {product.size && (
                    <div className="text-[10px] font-mono text-[#BC9060] flex items-center space-x-1 select-none pt-0.5">
                      <Compass className="w-3.5 h-3.5 shrink-0" />
                      <span>{currentLanguage === 'af' ? `Afmetings: ${product.size}` : `Dimensions: ${product.size}`}</span>
                    </div>
                  )}

                  <div className="border-t border-brand-charcoal/5 pt-4 mt-2 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] uppercase tracking-widest text-brand-charcoal/45 block font-mono">
                        {currentLanguage === 'af' ? 'Stadige Prys' : 'Slow Price'}
                      </span>
                      <span className="font-mono text-base font-bold text-brand-charcoal">
                        R {product.price.toFixed(2)}
                      </span>
                    </div>

                    <button
                      onClick={() => onAddToCart(product)}
                      className="inline-flex items-center space-x-1 track py-1.5 px-3.5 bg-brand-cream border border-brand-charcoal/15 text-brand-charcoal hover:bg-brand-charcoal hover:text-brand-cream hover:border-brand-charcoal text-[11px] font-bold tracking-widest uppercase rounded transition-all duration-300 shadow-md shadow-brand-charcoal/1"
                      id={`add-btn-${product.id}`}
                    >
                      <ShoppingBag className="w-3.5 h-3.5" />
                      <span>{currentLanguage === 'af' ? 'Voeg By' : 'Add'}</span>
                    </button>
                  </div>
                </div>

                </motion.div>
              );
            })}
          </AnimatePresence>
        </motion.div>

        {/* Elegant Centered "Show More" / "Show Less" Buttons */}
        {(filteredProducts.length > visibleCount || visibleCount > 8) && (
          <motion.div 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col sm:flex-row justify-center items-center gap-4 mt-12 mb-4"
          >
            {filteredProducts.length > visibleCount && (
              <button
                onClick={() => setVisibleCount((prev) => prev + 8)}
                className="py-3 px-10 bg-brand-charcoal text-brand-cream hover:bg-[#2A2A2A] text-[11px] uppercase tracking-[0.25em] font-mono font-bold transition-all duration-300 rounded shadow-lg shadow-brand-charcoal/10 hover:shadow-xl active:scale-98 border border-brand-charcoal/10 w-full sm:w-auto"
              >
                {currentLanguage === 'af' ? 'Sien Meer Skulpkuns' : 'Show More Artworks'}
              </button>
            )}
            {visibleCount > 8 && (
              <button
                onClick={() => setVisibleCount(8)}
                className="py-3 px-10 bg-brand-cream border border-brand-charcoal/20 text-brand-charcoal hover:bg-brand-cream-dark text-[11px] uppercase tracking-[0.25em] font-mono font-bold transition-all duration-300 rounded shadow-md active:scale-98 w-full sm:w-auto"
              >
                {currentLanguage === 'af' ? 'Sien Minder' : 'Show Less'}
              </button>
            )}
          </motion.div>
        )}

      </div>
    </section>
  );
}
