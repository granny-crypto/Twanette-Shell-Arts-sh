import { motion, AnimatePresence } from 'motion/react';
import { Trash2, Plus, Minus, X, ShoppingBag, ArrowRight } from 'lucide-react';
import { CartItem, Product, SiteConfig } from '../types';
import SafeImage from './SafeImage';
import { TRANSLATIONS, Language, getTranslatedCategory, TranslationKey } from '../utils/translations';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cart: CartItem[];
  onUpdateQty: (productId: string, delta: number) => void;
  onRemoveItem: (productId: string) => void;
  onProceedToCheckout: () => void;
  currentLanguage: Language;
  config?: SiteConfig;
}

export default function CartDrawer({
  isOpen,
  onClose,
  cart,
  onUpdateQty,
  onRemoveItem,
  onProceedToCheckout,
  currentLanguage,
  config,
}: CartDrawerProps) {
  const subtotal = cart.reduce((acc, item) => acc + item.product.price * item.quantity, 0);
  const freeShippingLimit = 150;
  const deliveryLeft = freeShippingLimit - subtotal;

  const t = (key: TranslationKey) => {
    return TRANSLATIONS[currentLanguage][key] || TRANSLATIONS['af'][key] || key;
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          {/* Backdrop absolute overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-brand-charcoal/50 backdrop-blur-xs"
          />

          {/* Slider Drawer Panel container */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 220 }}
            className="relative w-full max-w-md h-full bg-[#FAF7F2] shadow-2xl flex flex-col justify-between z-10 border-l border-brand-charcoal/5"
          >
            {/* Header */}
            <div className="p-6 border-b border-brand-charcoal/5 flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <ShoppingBag className="w-5 h-5 text-brand-charcoal" />
                <h2 className="font-serif italic text-2xl text-brand-charcoal font-semibold">{t('shopping_bag')}</h2>
                <span className="text-[11px] font-mono tracking-wider font-semibold text-brand-charcoal/60 bg-brand-cream-dark px-2.5 py-0.5 rounded-full border border-brand-charcoal/5">
                  {cart.reduce((acc, item) => acc + item.quantity, 0)}
                </span>
              </div>
              <button 
                onClick={onClose}
                className="p-1 rounded-full text-brand-charcoal hover:bg-brand-cream-dark hover:opacity-80 transition-colors"
                id="close-cart-btn"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Main Cart Items List */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4 no-scrollbar">
              
              {/* Studio Pick-up Notice */}
              {subtotal > 0 && (
                <div className="bg-brand-cream border border-brand-charcoal/5 rounded p-4 text-center space-y-1 select-none">
                  <p className="text-[11px] tracking-widest text-[#B28A55] uppercase font-mono-bold font-bold font-mono">
                    {currentLanguage === 'af' 
                      ? (config?.about?.pickupNoticeTitle || '⚓ Enkel Afhaal By Atelier')
                      : (config?.about?.pickupNoticeTitle_en || '⚓ Atelier Pick-Up Only')}
                  </p>
                  <p className="text-[10px] text-brand-charcoal-light leading-relaxed font-sans normal-case">
                    {currentLanguage === 'af' 
                      ? (config?.about?.pickupNoticeDesc || `Ons unieke skulpkunswerke kan direk by Twanette se hawe-ateljee in ${config?.about?.atelierTown || 'Jeffreysbaai'} opgetel of per koerier gestuur word.`)
                      : (config?.about?.pickupNoticeDesc_en || `Our unique coastal shell art pieces can be collected directly from Twanette's harbor studio cabin in ${config?.about?.atelierTown_en || 'Jeffreys Bay'} or couriered.`)}
                  </p>
                </div>
              )}

              {cart.length === 0 ? (
                <div className="h-4/5 flex flex-col items-center justify-center text-center space-y-4 py-20 select-none">
                  <div className="w-16 h-16 rounded-full bg-brand-cream border border-brand-charcoal/10 flex items-center justify-center text-brand-charcoal/40">
                    <ShoppingBag className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-serif italic text-xl text-brand-charcoal">{t('bag_empty')}</h3>
                    <p className="text-xs text-brand-charcoal-light mt-1 max-w-[200px] leading-relaxed mx-auto font-sans normal-case tracking-normal">
                      {currentLanguage === 'af' 
                        ? 'Ontdek ons handversamelde en son-gesuiwerde skulp-kunswerke.'
                        : 'Explore our handcollected and solar-cleansed shell products list.'}
                    </p>
                  </div>
                  <button
                    onClick={onClose}
                    className="py-2 px-5 bg-brand-charcoal text-brand-cream text-[10px] tracking-widest uppercase font-bold rounded hover:bg-brand-gold transition-colors font-mono"
                  >
                    {t('explore_collection')}
                  </button>
                </div>
              ) : (
                <div className="space-y-3.5 pt-1">
                  {cart.map((item, i) => (
                    <motion.div
                      layout
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex items-start justify-between bg-brand-cream border border-brand-charcoal/5 rounded p-3 select-none"
                      key={item.product.id}
                    >
                      <div className="flex items-start space-x-3.5">
                        
                        {/* Static gradient/image shell shape container */}
                        <div className="w-14 h-18 rounded border border-brand-charcoal/5 flex flex-col justify-end p-2 relative shadow-inner bg-brand-cream-dark overflow-hidden flex-shrink-0">
                          {item.product.image.includes('bg-') || item.product.image.includes('from-') ? (
                            <div className={`absolute inset-0 ${item.product.image}`} />
                          ) : (
                            <SafeImage src={item.product.image} alt={item.product.title} className="absolute inset-0 w-full h-full object-cover" />
                          )}
                          <div className="absolute inset-0 bg-[#2A323A]/5 select-none z-10" />
                          <span className="text-[7px] font-mono tracking-widest uppercase text-brand-charcoal text-center relative z-20">Art {i+1}</span>
                        </div>

                        {/* Title and details */}
                        <div className="space-y-1">
                          <h4 className="font-serif italic text-base text-brand-charcoal leading-tight pr-2">
                            {item.product.title}
                          </h4>
                          <span className="block text-[9px] font-mono tracking-widest text-[#B28A55] uppercase font-bold">{item.product.size}</span>
                          <span className="block text-[11px] font-mono text-brand-charcoal-light">
                            R {item.product.price.toFixed(2)} each
                          </span>
                        </div>
                      </div>

                      {/* Controls and prices */}
                      <div className="flex flex-col items-end justify-between h-18 text-right min-w-[80px]">
                        <button
                          onClick={() => onRemoveItem(item.product.id)}
                          className="p-1 hover:text-red-700 text-brand-charcoal/40 transition-colors"
                          title="Remove item"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>

                        <div className="flex items-center space-x-2">
                          <span className="font-mono text-xs font-bold text-brand-charcoal">
                            R {(item.product.price * item.quantity).toFixed(2)}
                          </span>
                          <div className="flex items-center space-x-1.5 border border-brand-charcoal/15 bg-[#FAF7F2] rounded p-0.5 font-mono text-xs font-semibold">
                            <button
                              onClick={() => onUpdateQty(item.product.id, -1)}
                              className="p-0.5 hover:bg-brand-cream-dark text-brand-charcoal/70 rounded transition-colors"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="w-3 text-center text-[11px]">{item.quantity}</span>
                            <button
                              onClick={() => onUpdateQty(item.product.id, 1)}
                              className="p-0.5 hover:bg-brand-cream-dark text-brand-charcoal/70 rounded transition-colors"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      </div>

                    </motion.div>
                  ))}
                </div>
              )}

            </div>

            {/* Footer Pricing Panel & Actions checkout button */}
            {cart.length > 0 && (
              <div className="p-6 bg-brand-cream border-t border-brand-charcoal/10 space-y-4">
                <div className="space-y-1.5 select-none font-mono">
                  <div className="flex items-center justify-between text-xs text-brand-charcoal-light">
                    <span className="uppercase tracking-widest font-sans font-medium">
                      {currentLanguage === 'af' ? 'Kar Subtotaal' : 'Cart Subtotal'}
                    </span>
                    <span className="font-bold">R {subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex items-center justify-between text-xs text-brand-charcoal-light">
                    <span className="uppercase tracking-widest font-sans font-medium">
                      {currentLanguage === 'af' ? 'HAWE-ATELIER AFHAAL' : 'Atelier Pick-Up'}
                    </span>
                    <span className="font-bold text-brand-gold font-mono-bold">
                      {currentLanguage === 'af' ? 'GRATIS' : 'COMPLIMENTARY'}
                    </span>
                  </div>
                  <div className="border-t border-brand-charcoal/5 pt-2 flex items-center justify-between text-sm text-brand-charcoal">
                    <span className="uppercase tracking-widest font-sans font-bold">
                      {currentLanguage === 'af' ? 'GESKATTE TOTAAL' : 'Estimated Total'}
                    </span>
                    <span className="font-bold font-mono-bold">R {subtotal.toFixed(2)}</span>
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    onClick={onProceedToCheckout}
                    className="w-full py-4 bg-brand-charcoal text-brand-cream hover:bg-brand-gold font-sans uppercase font-bold tracking-[0.2em] text-[12px] rounded flex items-center justify-center space-x-3.5 shadow-xl shadow-brand-charcoal/5 select-none transition-colors duration-300"
                    id="checkout-drawer-btn"
                  >
                    <span>{t('proceed_whatsapp')}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>

                <p className="text-[10px] text-center text-brand-charcoal/45 normal-case font-sans">
                  {currentLanguage === 'af'
                    ? 'Betaling berei jou unieke kunswerke voor in ’n eenvoudige bestelvorm en maak WhatsApp oop om jou bestelling direk met Twanette se ateljee te koördineer.'
                    : 'Checkout formats your customized art pieces into a simple order request and opens WhatsApp to finalize secure details with Twanette\'s harbor studio.'}
                </p>
              </div>
            )}

          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
