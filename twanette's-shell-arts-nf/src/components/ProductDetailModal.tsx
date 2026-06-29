import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Star, ShoppingBag, Truck, Compass, CheckCircle } from 'lucide-react';
import { Product, SiteConfig } from '../types';
import { Language } from '../utils/translations';
import SafeImage from './SafeImage';

interface ProductDetailModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (product: Product) => void;
  currentLanguage?: Language;
  config?: SiteConfig;
}

export default function ProductDetailModal({
  product,
  onClose,
  onAddToCart,
  currentLanguage = 'af',
  config,
}: ProductDetailModalProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [zoomPos, setZoomPos] = useState({ x: 50, y: 50 });
  const [isHovered, setIsHovered] = useState(false);
  const [isLocked, setIsLocked] = useState(false);

  const isZoomActive = isHovered || isLocked;

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    const { left, top, width, height } = containerRef.current.getBoundingClientRect();
    const x = ((e.clientX - left) / width) * 100;
    const y = ((e.clientY - top) / height) * 100;
    setZoomPos({ x: Math.max(0, Math.min(100, x)), y: Math.max(0, Math.min(100, y)) });
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (!containerRef.current || e.touches.length === 0) return;
    const touch = e.touches[0];
    const { left, top, width, height } = containerRef.current.getBoundingClientRect();
    const x = ((touch.clientX - left) / width) * 100;
    const y = ((touch.clientY - top) / height) * 100;
    setZoomPos({ x: Math.max(0, Math.min(100, x)), y: Math.max(0, Math.min(100, y)) });
  };

  const toggleLock = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsLocked(!isLocked);
  };

  return (
    <AnimatePresence>
      {product && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop absolute overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-brand-charcoal/65 backdrop-blur-sm"
          />

          {/* Modal Container Body */}
          <motion.div
            initial={{ scale: 0.95, opacity: 0, y: 15 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 15 }}
            transition={{ type: 'spring', damping: 25, stiffness: 220 }}
            className="bg-[#FAF7F2] border border-brand-charcoal/15 rounded-lg max-w-2xl w-full max-h-[90vh] shadow-2xl relative z-10 flex flex-col overflow-hidden"
          >
            {/* Close trigger button (fixed at top-right of modal frame, outside scrollable area, high-contrast) */}
            <button
              onClick={onClose}
              className="absolute top-3 right-3 md:top-4 md:right-4 z-50 p-2.5 rounded-full bg-brand-charcoal hover:bg-brand-gold text-brand-cream shadow-xl hover:shadow-2xl transition-all duration-200 active:scale-90 flex items-center justify-center cursor-pointer"
              id="close-detail-modal"
              aria-label="Close details"
              style={{ width: '44px', height: '44px' }} // Highly accessible mobile touch target (44x44px)
            >
              <X className="w-5.5 h-5.5 text-brand-cream stroke-[2.5]" />
            </button>

            {/* Scrollable Content Wrapper */}
            <div className="overflow-y-auto p-6 md:p-8 flex-grow">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start pt-6 md:pt-0">
              
              {/* Left Column: Stylized Shell Image Stage */}
              <motion.div 
                ref={containerRef}
                onMouseEnter={() => setIsHovered(true)}
                onMouseMove={handleMouseMove}
                onMouseLeave={() => setIsHovered(false)}
                onTouchStart={() => setIsHovered(true)}
                onTouchMove={handleTouchMove}
                onTouchEnd={() => setIsHovered(false)}
                onClick={toggleLock}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.6, delay: 0.05 }}
                className={`aspect-[4/5] rounded overflow-hidden relative shadow-md border border-brand-charcoal/5 flex flex-col items-center justify-center p-6 bg-brand-cream select-none transition-shadow duration-300 ${
                  isZoomActive ? "shadow-lg border-brand-gold/20" : ""
                } ${
                  isZoomActive ? (isLocked ? 'cursor-zoom-out' : 'cursor-crosshair') : 'cursor-zoom-in'
                }`}
              >
                {product.image.includes('bg-') || product.image.includes('from-') ? (
                  <div 
                    className={`absolute inset-0 ${product.image}`} 
                    style={{
                      transformOrigin: `${zoomPos.x}% ${zoomPos.y}%`,
                      transform: isZoomActive ? 'scale(2.3)' : 'scale(1)',
                      transition: isZoomActive && isHovered ? 'none' : 'transform 0.4s cubic-bezier(0.16, 1, 0.3, 1), transform-origin 0.4s cubic-bezier(0.16, 1, 0.3, 1)'
                    }}
                  />
                ) : (
                  <SafeImage 
                    src={product.image} 
                    alt={product.title} 
                    className="absolute inset-0 w-full h-full object-cover animate-fade-in"
                    style={{
                      transformOrigin: `${zoomPos.x}% ${zoomPos.y}%`,
                      transform: isZoomActive ? 'scale(2.3)' : 'scale(1)',
                      transition: isZoomActive && isHovered ? 'none' : 'transform 0.4s cubic-bezier(0.16, 1, 0.3, 1), transform-origin 0.4s cubic-bezier(0.16, 1, 0.3, 1)'
                    }}
                    referrerPolicy="no-referrer"
                  />
                )}
                <div className="absolute inset-0 bg-[#2A323A]/5 pointer-events-none" />
                
                {/* Visual Shell Spiral wireframe representation */}
                <div 
                  className="relative z-10 w-36 h-36 flex items-center justify-center transition-opacity duration-300 pointer-events-none"
                  style={{ opacity: isZoomActive ? 0.04 : 1 }}
                >
                  <motion.div 
                    animate={{ rotate: 360 }}
                    transition={{ repeat: Infinity, duration: 60, ease: 'linear' }}
                    className="absolute inset-0 rounded-full border border-dashed border-brand-charcoal/15" 
                  />
                  <svg className="w-20 h-20 text-brand-charcoal/30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1">
                    <path d="M12 2A10 10 0 0 0 2 12a10 10 0 0 0 10 10 10 10 0 0 0 10-10C22 6.48 17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm0-14a6 6 0 0 0-6 6 6 6 0 0 0 6 6 6 6 0 0 0 6-6C18 8.68 15.32 6 12 6zm0 10c-2.21 0-4-1.79-4-4s1.79-4 4-4 4 1.79 4 4-1.79 4-4 4z" />
                  </svg>
                </div>

                <div 
                  className="absolute bottom-4 left-4 z-10 bg-brand-cream/80 backdrop-blur-xs py-1 px-2.5 rounded text-[8px] font-mono tracking-widest uppercase text-brand-gold border border-brand-charcoal/5 font-bold transition-opacity duration-300 pointer-events-none"
                  style={{ opacity: isZoomActive ? 0.25 : 1 }}
                >
                  {currentLanguage === 'af' ? 'Volhoubaar Verkry' : 'Sustainably Sourced'}
                </div>

                <div 
                  className="absolute bottom-4 right-4 z-10 bg-[#FAF7F2]/90 backdrop-blur-xs py-1 px-2 rounded text-[8px] font-mono tracking-widest uppercase text-brand-charcoal/80 border border-brand-charcoal/10 font-bold transition-opacity duration-300 pointer-events-none flex items-center space-x-1 shadow-sm"
                  style={{ opacity: isZoomActive ? (isLocked ? 1 : 0.4) : 1 }}
                >
                  <Compass className="w-2.5 h-2.5 text-[#BC9060] shrink-0" />
                  <span>
                    {isLocked 
                      ? (currentLanguage === 'af' ? "Zoom Gesluit" : "Zoom Locked") 
                      : (isHovered 
                        ? (currentLanguage === 'af' ? "Beweeg wyser" : "Move cursor") 
                        : (currentLanguage === 'af' ? "Tik / Beweeg oor" : "Tap / Hover to Zoom"))}
                  </span>
                </div>
              </motion.div>

              {/* Right Column: Detailed product details & descriptions */}
              <motion.div 
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.12 }}
                className="space-y-5"
              >
                <div className="space-y-1.5 select-none">
                  <span className="text-[9px] font-mono tracking-widest uppercase text-brand-charcoal/45 block">{product.category}</span>
                  <h2 className="font-serif italic text-3xl text-brand-charcoal leading-tight pr-6">{product.title}</h2>
                  
                  <div className="flex items-center space-x-2 pt-1 font-mono text-xs">
                    <span className="font-bold text-brand-charcoal">R {product.price.toFixed(2)}</span>
                  </div>
                </div>

                <p className="text-xs text-brand-charcoal-light leading-relaxed font-sans font-light normal-case">
                  {product.description}
                </p>

                <div className="border-t border-brand-charcoal/5 pt-4 mt-2 space-y-3.5">
                  <h4 className="text-[10px] tracking-wider uppercase text-brand-charcoal font-semibold font-mono">
                    {currentLanguage === 'af' ? 'Spesifikasies:' : 'Bespoke Specifications:'}
                  </h4>
                  
                  <ul className="space-y-1.5 text-xs text-brand-charcoal-light font-sans font-light">
                    {product.size && (
                      <motion.li 
                        initial={{ opacity: 0, x: -5 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.4, delay: 0.2 }}
                        className="flex items-start space-x-2"
                      >
                        <Compass className="w-3.5 h-3.5 text-[#BC9060] shrink-0 mt-0.5" />
                        <span>
                          <strong className="font-mono text-[10px] tracking-wider uppercase text-brand-charcoal pr-1">
                            {currentLanguage === 'af' ? 'Afmetings:' : 'Dimensions:'}
                          </strong>{' '}
                          {product.size}
                        </span>
                      </motion.li>
                    )}
                    {product.details.map((detail, idx) => (
                      <motion.li 
                        key={idx} 
                        initial={{ opacity: 0, x: -5 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.4, delay: 0.25 + idx * 0.05 }}
                        className="flex items-start space-x-2"
                      >
                        <CheckCircle className="w-3.5 h-3.5 text-brand-gold shrink-0 mt-0.5" />
                        <span>{detail}</span>
                      </motion.li>
                    ))}
                  </ul>
                </div>

                {/* Sub-panels warnings and shipping speed details */}
                <div className="bg-brand-cream-dark/40 border border-brand-charcoal/10 rounded-lg p-3.5 space-y-1 select-none font-mono">
                  <span className="text-[8px] tracking-wider uppercase text-brand-charcoal/50 block font-bold">
                    {currentLanguage === 'af' ? 'Gratis Verpakking' : 'Complimentary Packaging'}
                  </span>
                  <p className="text-[10px] text-brand-charcoal-light font-sans tracking-normal font-light">
                    {currentLanguage === 'af' 
                      ? 'Niel-deurdringende verpakking in herwonne natuurlike vesels, seesout-linnesak en handgemaakte handelsmerkboks. Met sorg verpak.'
                      : `Meticulously wrapped in recycled natural craft fibers, sea salt linen pouch, and custom brand box. Handcrafted near ${config?.about?.atelierTown_en || 'Jeffreys Bay'} with care.`}
                  </p>
                </div>

                <div className="pt-2 flex space-x-3 font-mono text-xs">
                  <button
                    onClick={() => {
                      onAddToCart(product);
                      onClose();
                    }}
                    className="flex-1 py-3 bg-brand-charcoal text-white rounded hover:bg-brand-gold hover:text-white transition-colors flex items-center justify-center space-x-2 font-bold uppercase tracking-widest shadow-md"
                    id="add-detail-to-cart-btn"
                  >
                    <ShoppingBag className="w-4 h-4 animate-pulse" />
                    <span>{currentLanguage === 'af' ? 'Voeg by Sak' : 'Add to Order'}</span>
                  </button>
                </div>

              </motion.div>

            </div>
          </div>
        </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
