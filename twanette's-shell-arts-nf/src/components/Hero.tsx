import { motion, useScroll, useTransform } from 'motion/react';
import { useRef } from 'react';
import { ArrowRight, Waves } from 'lucide-react';
import { ScallopSketch, NautilusSketch } from './ShellDrawings';
import { isVideoUrl } from '../types';
import { useMediaUrl } from '../utils/dbStorage';
import LoopingVideo from './LoopingVideo';
import SafeImage from './SafeImage';

interface HeroProps {
  onScrollToProducts: () => void;
  hero: {
    tag: string;
    title: string;
    subtitle: string;
    ctaText: string;
    imageUrl?: string;
    secondaryImageUrl?: string;
    watermarkText?: string;
  };
  layoutStyle?: 'left-split' | 'centered-cinematic' | 'editorial-minimal';
}

export default function Hero({ onScrollToProducts, hero, layoutStyle = 'left-split' }: HeroProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const resolvedImageUrl = useMediaUrl(hero.imageUrl);
  
  // Track scroll inside Hero to animate images & sketches with a subtle physical parallax feel
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"]
  });

  const imageY = useTransform(scrollYProgress, [0, 1], ["0%", "15%"]);
  const imageScale = useTransform(scrollYProgress, [0, 1], [1, 1.12]);
  const secondaryY = useTransform(scrollYProgress, [0, 1], [0, -45]);
  const sketchFloatingY1 = useTransform(scrollYProgress, [0, 1], [0, -60]);
  const sketchFloatingY2 = useTransform(scrollYProgress, [0, 1], [0, 75]);

  return (
    <section 
      ref={containerRef}
      className="relative min-h-[90vh] md:min-h-screen z-10 overflow-hidden bg-transparent py-10 px-6 md:px-12 flex flex-col justify-center"
    >
      {/* Delicate Hand-Ink style floating shells at section margins */}
      <motion.div
        style={{ y: sketchFloatingY1 }}
        animate={{ rotate: [0, 4, 0] }}
        transition={{ repeat: Infinity, duration: 12, ease: "easeInOut" }}
        className="absolute left-2 top-4 w-10 h-10 md:left-6 md:top-12 md:w-32 md:h-32 select-none pointer-events-none z-0 opacity-40 md:opacity-100"
      >
        <ScallopSketch stroke="var(--color-brand-gold)" strokeWidth={1} opacity={0.65} />
      </motion.div>

      <motion.div
        style={{ y: sketchFloatingY2 }}
        animate={{ rotate: [0, -6, 0] }}
        transition={{ repeat: Infinity, duration: 15, ease: "easeInOut" }}
        className="absolute right-2 bottom-4 w-10 h-10 md:right-8 md:bottom-12 md:w-36 md:h-36 select-none pointer-events-none z-0 opacity-40 md:opacity-100"
      >
        <NautilusSketch stroke="var(--color-brand-charcoal)" strokeWidth={0.9} opacity={0.5} />
      </motion.div>

      {/* Background Subtle Watermark Text */}
      <div className="absolute right-0 top-1/4 opacity-[0.02] text-brand-charcoal text-[22vw] leading-none font-serif select-none pointer-events-none italic font-semibold">
        {hero.watermarkText || 'Ocean Shell'}
      </div>

      {/* 1. LEFT SPLIT (DEFAULT ORIGINAL) */}
      {layoutStyle === 'left-split' && (
        <div className="max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-12 items-center relative z-10">
          
          {/* Left Grid: Elegant Visual Cards showcasing Custom Shell Arts */}
          <div className="lg:col-span-7 grid grid-cols-12 gap-4 relative">
            
            {/* Main Visual Block */}
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
              className="col-span-12 md:col-span-8 aspect-[4/5] rounded bg-gradient-to-br from-brand-sage/20 via-brand-cream-dark to-brand-gold/15 border border-brand-charcoal/10 p-1 shadow-2xl relative group overflow-hidden"
            >
              {hero.imageUrl ? (
                isVideoUrl(hero.imageUrl) ? (
                  <motion.div 
                    style={{ y: imageY, scale: imageScale }}
                    className="absolute inset-0 w-full h-full z-0 origin-center"
                  >
                    <LoopingVideo 
                      src={hero.imageUrl} 
                      autoPlay
                      muted
                      playsInline
                      className="w-full h-full object-cover"
                    />
                  </motion.div>
                ) : (
                  <motion.img 
                    src={resolvedImageUrl || undefined} 
                    alt="Studio Hero Visual" 
                    style={{ y: imageY, scale: imageScale }}
                    className="absolute inset-0 w-full h-full object-cover z-0 origin-center"
                    referrerPolicy="no-referrer"
                  />
                )
              ) : (
                <>
                  <div className="absolute inset-0 bg-radial-gradient(ellipse_at_top,_var(--tw-gradient-stops)) from-[#FAF7F2]/40 via-stone-100/30 to-[#2A323A]/5 z-10" />
                  
                  {/* Artistic Shell Silhouette & Golden Circles */}
                  <div className="absolute inset-0 flex items-center justify-center p-8">
                    <div className="relative w-full h-full flex items-center justify-center">
                      <motion.div 
                        animate={{ scale: [1, 1.05, 1], rotate: [0, 8, 0] }}
                        transition={{ repeat: Infinity, duration: 10, ease: "easeInOut" }}
                        className="absolute w-44 h-44 rounded-full border border-dashed border-brand-charcoal/10" 
                      />
                      <motion.div 
                        animate={{ scale: [1, 0.96, 1], rotate: [0, -6, 0] }}
                        transition={{ repeat: Infinity, duration: 8, ease: "easeInOut" }}
                        className="absolute w-56 h-56 rounded-full border border-brand-charcoal/5" 
                      />
                      
                      <div className="text-center space-y-4 max-w-xs z-20">
                        <div className="w-16 h-16 mx-auto rounded-full bg-brand-cream border border-brand-charcoal/10 flex items-center justify-center shadow-lg">
                          <Waves className="w-6 h-6 text-brand-gold" />
                        </div>
                        <h3 className="font-serif italic text-xl text-brand-charcoal font-medium">Bespoke Tidal Sculptures</h3>
                        <p className="text-[10px] tracking-widest uppercase text-brand-charcoal-light/70 font-mono">Slow Shore Harvesting</p>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </motion.div>

            {/* Secondary Layered Card */}
            <motion.div
              style={{ y: secondaryY }}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 1.2, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className="hidden md:flex col-span-4 self-end aspect-[3/4] rounded bg-brand-cream-dark border border-brand-charcoal/10 p-6 flex-col justify-between shadow-xl relative z-10 overflow-hidden"
            >
              {hero.secondaryImageUrl && (
                isVideoUrl(hero.secondaryImageUrl) ? (
                  <LoopingVideo 
                    src={hero.secondaryImageUrl} 
                    autoPlay
                    muted
                    playsInline
                    className="absolute inset-0 w-full h-full object-cover z-0 opacity-25" 
                  />
                ) : (
                  <SafeImage 
                    src={hero.secondaryImageUrl} 
                    className="absolute inset-0 w-full h-full object-cover z-0 opacity-25" 
                    alt="" 
                    referrerPolicy="no-referrer"
                  />
                )
              )}
              <div className="relative z-10">
                <span className="block text-[8px] font-mono tracking-[0.25em] uppercase text-brand-gold font-bold mb-1">Hand-Gilded</span>
                <p className="font-serif italic text-xs leading-relaxed text-brand-charcoal">
                  "Each shell reflects ocean contours gilded in 24k leaf."
                </p>
              </div>
            </motion.div>

          </div>

          {/* Right Grid: Bold Editorial Text Overlay with a highly polished frosted glass card wrapper */}
          <div className="lg:col-span-5 relative z-20">
            <div className="space-y-6 md:space-y-8 p-5 sm:p-6 md:p-10 rounded-2xl bg-brand-cream/85 backdrop-blur-[12px] border border-brand-charcoal/5 shadow-xl">
              <div className="space-y-4">
                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.8 }}
                  className="inline-flex items-center space-x-2 text-[11px] font-mono uppercase tracking-[0.3em] text-brand-gold"
                >
                  <span>{hero.tag || 'Twanette Atelier'}</span>
                </motion.div>

                <motion.h2
                  initial={{ opacity: 0, y: 25 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.9, delay: 0.1 }}
                  className="font-serif italic text-4xl md:text-5xl lg:text-[46px] lg:leading-[1.15] text-brand-charcoal font-normal tracking-tight"
                >
                  {hero.title}
                </motion.h2>
              </div>

              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.2 }}
                className="text-brand-charcoal-light leading-relaxed font-sans font-light text-[14px] md:text-base"
              >
                {hero.subtitle}
              </motion.p>

              {/* Action Link Button */}
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.3 }}
                className="pt-2"
              >
                <button
                  onClick={onScrollToProducts}
                  className="group inline-flex items-center space-x-6 text-[12px] md:text-[13px] tracking-[0.25em] uppercase font-bold text-brand-charcoal hover:text-brand-charcoal-light transition-colors relative"
                  id="hero-shop-btn"
                >
                  <span>{hero.ctaText}</span>
                  <div className="w-10 h-10 rounded-full border border-brand-charcoal flex items-center justify-center group-hover:bg-brand-charcoal group-hover:text-brand-cream transition-all duration-300">
                    <ArrowRight className="w-4 h-4 transform group-hover:translate-x-0.5 transition-transform" />
                  </div>
                </button>
              </motion.div>
            </div>
          </div>

        </div>
      )}

      {/* 2. CENTERED CINEMATIC LAYOUT */}
      {layoutStyle === 'centered-cinematic' && (
        <div className="max-w-4xl mx-auto w-full text-center relative z-10 py-16 px-4 flex flex-col items-center justify-center space-y-8 bg-brand-cream/65 backdrop-blur-[10px] rounded-2xl border border-brand-charcoal/5 shadow-2xl overflow-hidden min-h-[60vh] md:min-h-[70vh]">
          {/* Subtle cinematic visual background inside the card */}
          {hero.imageUrl && (
            <div className="absolute inset-0 -z-10 opacity-[0.08] pointer-events-none overflow-hidden h-full w-full">
              {isVideoUrl(hero.imageUrl) ? (
                <LoopingVideo src={hero.imageUrl} autoPlay muted playsInline className="w-full h-full object-cover" />
              ) : (
                <SafeImage src={hero.imageUrl} className="w-full h-full object-cover" />
              )}
            </div>
          )}
          
          <div className="space-y-4">
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              className="inline-flex items-center space-x-2 text-[11px] font-mono uppercase tracking-[0.3em] text-brand-gold font-semibold"
            >
              <span>{hero.tag || 'Twanette Atelier ZAR'}</span>
            </motion.div>

            <motion.h2
              initial={{ opacity: 0, y: 25 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, delay: 0.1 }}
              className="font-serif italic text-4xl sm:text-5xl md:text-6xl text-brand-charcoal tracking-tight max-w-2xl mx-auto leading-[1.12]"
            >
              {hero.title}
            </motion.h2>
          </div>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-brand-charcoal-light leading-relaxed font-sans font-light text-[14px] md:text-lg max-w-2xl mx-auto px-4"
          >
            {hero.subtitle}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="pt-4"
          >
            <button
              onClick={onScrollToProducts}
              className="group inline-flex items-center space-x-4 text-[12px] md:text-[13px] tracking-[0.2em] uppercase font-bold text-brand-cream bg-brand-charcoal hover:bg-brand-gold py-3.5 px-8 rounded-full shadow-lg transition-all duration-300"
            >
              <span>{hero.ctaText}</span>
              <ArrowRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
            </button>
          </motion.div>
        </div>
      )}

      {/* 3. EDITORIAL MINIMAL LAYOUT (SIDE BANNER) */}
      {layoutStyle === 'editorial-minimal' && (
        <div className="max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-12 items-center relative z-10 px-4 md:px-0">
          
          {/* Left: Beautifully balanced text block */}
          <div className="lg:col-span-5 space-y-8">
            <div className="space-y-4">
              <span className="block text-[11px] font-mono uppercase tracking-[0.3em] text-brand-gold font-semibold">{hero.tag || 'Twanette Atelier'}</span>
              <h2 className="font-serif italic text-4xl md:text-[48px] lg:text-[52px] lg:leading-[1.15] text-brand-charcoal tracking-tight">
                {hero.title}
              </h2>
            </div>
            
            <p className="text-brand-charcoal-light leading-relaxed font-sans font-light text-[14px] md:text-base">
              {hero.subtitle}
            </p>
            
            <div className="pt-2">
              <button
                onClick={onScrollToProducts}
                className="group inline-flex items-center space-x-4 text-[12px] md:text-[13px] tracking-[0.2em] uppercase font-bold text-brand-charcoal hover:text-brand-gold transition-colors"
              >
                <span className="border-b border-brand-charcoal group-hover:border-brand-gold pb-0.5">{hero.ctaText}</span>
                <ArrowRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform text-brand-gold" />
              </button>
            </div>
          </div>

          {/* Right: Massive Asymmetric Visual Showcase */}
          <div className="lg:col-span-7">
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 1 }}
              className="aspect-[16/10] md:aspect-[1.5] rounded-xl overflow-hidden border border-brand-charcoal/10 relative shadow-2xl bg-brand-cream-dark"
            >
              {hero.imageUrl ? (
                isVideoUrl(hero.imageUrl) ? (
                  <LoopingVideo src={hero.imageUrl} autoPlay muted playsInline className="w-full h-full object-cover" />
                ) : (
                  <SafeImage src={hero.imageUrl} className="w-full h-full object-cover" />
                )
              ) : (
                <div className="absolute inset-0 bg-gradient-to-tr from-brand-cream-dark via-brand-sage/10 to-brand-gold/10 flex items-center justify-center">
                  <Waves className="w-12 h-12 text-brand-gold/20 animate-pulse" />
                </div>
              )}

              {hero.secondaryImageUrl && (
                <div className="absolute bottom-6 left-6 w-1/3 aspect-[3/4] rounded overflow-hidden border-2 border-brand-cream shadow-2xl z-20 hidden md:block">
                  {isVideoUrl(hero.secondaryImageUrl) ? (
                    <LoopingVideo src={hero.secondaryImageUrl} autoPlay muted playsInline className="w-full h-full object-cover" />
                  ) : (
                    <SafeImage src={hero.secondaryImageUrl} className="w-full h-full object-cover" />
                  )}
                </div>
              )}
            </motion.div>
          </div>

        </div>
      )}

    </section>
  );
}
