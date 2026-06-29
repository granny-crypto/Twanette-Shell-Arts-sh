import { Mail, Compass, ShieldCheck, HelpCircle, Heart, ArrowUp, Facebook } from 'lucide-react';
import { formatWhatsAppNumber } from '../types';
import { Language } from '../utils/translations';

interface FooterProps {
  onScrollToSection: (id: string) => void;
  whatsappNumber: string;
  onOpenAdmin?: () => void;
  footerStyle?: 'split-socials' | 'centered-signature' | 'cozy-compact';
  currentLanguage?: Language;
  facebookUrl?: string;
  atelierTown?: string;
  atelierTown_en?: string;
}

export default function Footer({ 
  onScrollToSection, 
  whatsappNumber, 
  onOpenAdmin, 
  footerStyle = 'split-socials',
  currentLanguage = 'af',
  facebookUrl = 'https://www.facebook.com/twanetteshellarts',
  atelierTown,
  atelierTown_en,
}: FooterProps) {
  const currentYear = new Date().getFullYear();

  return (
    <footer id="footer" className="bg-brand-charcoal text-brand-cream py-20 px-6 md:px-12 relative z-10 select-none">
      <div className="max-w-7xl mx-auto space-y-16">
        
        {/* 1. SPLIT SOCIALS (DEFAULT ORIGINAL) */}
        {footerStyle === 'split-socials' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 border-b border-brand-cream/10 pb-16 items-start">
            
            {/* Brand Intro Block */}
            <div className="lg:col-span-4 space-y-4">
              <h3 className="font-serif italic font-semibold text-3xl tracking-wide text-brand-cream">
                Twanette's Shell Arts
              </h3>
              <p className="text-xs text-brand-cream/70 leading-relaxed font-sans font-light normal-case animate-none">
                {currentLanguage === 'af' 
                  ? 'Stadig-gemaakte skakels tussen oseaan-kalsium en moderne beskermingsruimtes. Ons droog, kerf en vergul skulpe van Suid-Afrikaanse strande op ’n volhoubare wyse sonder om die ekologie te beskadig.'
                  : 'Forging slow-made connection between oceanic calcium and modern architectural sanctuaries. We dry-season, salt-carve, and handgild Pacific ocean discarded shells sustainably from Australian coastal shores. No oceans are harmed.'}
              </p>
              <div className="flex items-center space-x-2 text-[10px] tracking-widest text-[#B28A55] uppercase font-mono pt-2">
                <Compass className="w-3.5 h-3.5 text-[#B28A55]" />
                <span>{currentLanguage === 'af' ? `Hawekajuit Ateljee, ${atelierTown || 'Jeffreysbaai'}` : `Harbour Cabin Studio (${atelierTown_en || 'Jeffreys Bay'})`}</span>
              </div>
            </div>

            {/* Navigational Quick Links */}
            <div className="lg:col-span-5 grid grid-cols-2 gap-8 text-[11px] tracking-widest uppercase font-mono lg:pl-16">
              <div className="space-y-4">
                <h5 className="text-[10px] text-brand-cream/40 uppercase tracking-[0.25em]">{currentLanguage === 'af' ? 'Inhoud' : 'Sitemap'}</h5>
                <ul className="space-y-2.5 font-bold text-brand-cream/80">
                  <li>
                    <button onClick={() => onScrollToSection('featured-products')} className="hover:text-brand-gold transition-colors block text-left">
                      {currentLanguage === 'af' ? 'Verken Kunswerke' : 'Explore Artworks'}
                    </button>
                  </li>
                  <li>
                    <button onClick={() => onScrollToSection('about')} className="hover:text-brand-gold transition-colors block text-left">
                      {currentLanguage === 'af' ? 'Ateljee Storie' : 'Atelier Story'}
                    </button>
                  </li>
                  <li>
                    <button onClick={() => onScrollToSection('journal')} className="hover:text-brand-gold transition-colors block text-left">
                      {currentLanguage === 'af' ? 'Kus Opstelle' : 'Coast Essays'}
                    </button>
                  </li>
                  {onOpenAdmin && (
                    <li className="pt-2 border-t border-brand-cream/10">
                      <button onClick={onOpenAdmin} id="footer-admin-btn" className="hover:text-brand-gold text-brand-gold/90 transition-colors block text-left flex items-center space-x-1 uppercase font-bold text-[10px]">
                        <span>{currentLanguage === 'af' ? 'Ateljee Toegang' : 'Atelier Access'}</span>
                      </button>
                    </li>
                  )}
                </ul>
              </div>

              <div className="space-y-4">
                <h5 className="text-[10px] text-brand-cream/40 uppercase tracking-[0.25em]">{currentLanguage === 'af' ? 'Direkte Hulp' : 'Direct Help'}</h5>
                <ul className="space-y-2.5 text-brand-cream/70 leading-relaxed normal-case font-sans">
                  <li className="font-mono uppercase text-[11px] text-brand-cream/80 font-bold">
                    {currentLanguage === 'af' ? 'WhatsApp-Hulplyn:' : 'WhatsApp Helpline:'}
                    <a href={`https://wa.me/${whatsappNumber}`} target="_blank" className="block text-brand-gold hover:opacity-85 font-semibold mt-1 font-sans text-xs tracking-wider">
                      {formatWhatsAppNumber(whatsappNumber)}
                    </a>
                  </li>
                  <li className="text-[11px] pt-1">
                    {currentLanguage === 'af'
                      ? 'Bestellings word onmiddellik via WhatsApp gereël. Inligting vir bankinbetalings word verskaf sodra skulp-groottes bevestig is.'
                      : 'Secure direct orders are organized immediately over WhatsApp. Bank deposit info provided once custom pieces sizing is verified.'}
                  </li>
                </ul>
              </div>
            </div>

            {/* Facebook Curation Link */}
            <div className="lg:col-span-3 space-y-4">
              <h5 className="text-[10px] text-brand-cream/40 uppercase tracking-[0.25em] font-mono">
                {currentLanguage === 'af' ? 'Facebook Ateljee' : 'Facebook Atelier'}
              </h5>
              <p className="text-xs text-brand-cream/75 leading-relaxed font-sans font-light font-light text-brand-cream/80">
                {currentLanguage === 'af'
                  ? 'Volg Twanette se skulpkuns op Facebook vir die nuutste ontwerpe, nuwe kunsversamelings en daaglikse stories.'
                  : 'Follow Twanettes shell art on Facebook for the latest custom designs, coastal collections, and daily stories.'}
              </p>
              
              <a 
                href={facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center space-x-2.5 w-full py-2.5 px-4 bg-brand-cream hover:bg-[#FAF7F2] text-brand-charcoal text-[10px] uppercase tracking-widest font-mono font-bold transition-all rounded shadow-md mt-2 border border-brand-cream/10 hover:border-brand-gold/25"
              >
                <Facebook className="w-3.5 h-3.5 text-[#1877F2] fill-[#1877F2]" />
                <span>{currentLanguage === 'af' ? 'Besoek Facebook' : 'Visit Facebook'}</span>
              </a>
            </div>

          </div>
        )}

        {/* 2. CENTERED SIGNATURE LAYOUT */}
        {footerStyle === 'centered-signature' && (
          <div className="flex flex-col items-center text-center space-y-8 border-b border-brand-cream/10 pb-16">
            <div className="space-y-3 max-w-xl">
              <h3 className="font-serif italic font-semibold text-4xl text-brand-gold">
                Twanette
              </h3>
              <p className="text-xs text-brand-cream/80 font-sans tracking-wide leading-relaxed">
                {currentLanguage === 'af'
                  ? '"Ons ontwerpe respekteer stadige getyciklusse en stil kuslyne." Handgemaak en volhoubaar versier op ons strande.'
                  : '"Our designs respect slow tide cycles and silent coastlines." Handgilded and sustainably cured on Australian sands.'}
              </p>
            </div>

            <nav className="flex flex-wrap justify-center gap-8 text-[11px] font-mono uppercase tracking-[0.2em] font-semibold text-brand-cream/70">
              <button onClick={() => onScrollToSection('featured-products')} className="hover:text-brand-gold transition-colors">
                {currentLanguage === 'af' ? 'Kunswerke' : 'Artworks'}
              </button>
              <button onClick={() => onScrollToSection('about')} className="hover:text-brand-gold transition-colors">
                {currentLanguage === 'af' ? 'Narratief' : 'Narrative'}
              </button>
              <button onClick={() => onScrollToSection('journal')} className="hover:text-brand-gold transition-colors">
                {currentLanguage === 'af' ? 'Journal' : 'Journal'}
              </button>
              {onOpenAdmin && (
                <button onClick={onOpenAdmin} className="hover:text-brand-gold text-brand-gold/80 font-bold transition-colors">
                  {currentLanguage === 'af' ? 'Ateljee Toegang' : 'Atelier Security'}
                </button>
              )}
            </nav>

            <div className="pt-2">
              <a 
                href={`https://wa.me/${whatsappNumber}`} 
                target="_blank" 
                className="inline-flex items-center space-x-3 text-xs bg-brand-cream/10 border border-brand-cream/20 hover:bg-brand-cream/20 hover:border-brand-gold/40 px-6 py-3 rounded-full transition-all text-brand-cream font-bold uppercase tracking-widest"
              >
                <span>{currentLanguage === 'af' ? 'Direkte WhatsApp-Bestelkamer' : 'Direct WhatsApp Order Room'}</span>
              </a>
            </div>
          </div>
        )}

        {/* 3. COZY COMPACT LAYOUT */}
        {footerStyle === 'cozy-compact' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 border-b border-brand-cream/10 pb-8 items-center">
            <div>
              <h3 className="font-serif italic font-bold text-xl text-brand-cream">
                Twanette's Shell Arts
              </h3>
              <p className="text-[11px] text-brand-cream/60 mt-1 uppercase font-mono tracking-widest">
                {currentLanguage === 'af' ? 'Volhoubare Kusontwerpe' : 'Sustainable Shore Curation'}
              </p>
            </div>
            <div className="flex md:justify-end gap-4 text-[10px] font-mono uppercase tracking-widest">
              <button onClick={() => onScrollToSection('featured-products')} className="hover:text-brand-gold">{currentLanguage === 'af' ? 'Verken' : 'Explore'}</button>
              <span className="text-brand-cream/20">•</span>
              <button onClick={() => onScrollToSection('about')} className="hover:text-brand-gold">{currentLanguage === 'af' ? 'Ateljee' : 'Atelier'}</button>
              <span className="text-brand-cream/20">•</span>
              <a href={`https://wa.me/${whatsappNumber}`} target="_blank" className="hover:text-brand-gold text-brand-gold font-bold">{currentLanguage === 'af' ? 'Kontak Ateljee' : 'Contact Studio'}</a>
            </div>
          </div>
        )}

        {/* Bottom: Legal metadata & Return to Top button */}
        <div className="flex flex-col lg:flex-row items-center justify-between text-[11px] font-mono tracking-widest uppercase text-brand-cream/40 pt-4 gap-6 border-t border-brand-cream/10">
          <div className="flex flex-col sm:flex-row items-center gap-4">
            <div className="flex items-center space-x-2">
              <span>© {currentYear} Twanette's Shell Arts.</span>
              <span>•</span>
              <span className="flex items-center space-x-0.5 text-red-400">
                <Heart className="w-3 h-3 fill-red-400" />
              </span>
              <span>{currentLanguage === 'af' ? 'Stadig-Gemaakte Huisware' : 'Slow-Made Homewares'}</span>
            </div>

            {/* Subtle, craft-oriented Keyboard shortcut labels */}
            <div className="flex items-center gap-x-2.5 text-[9px] text-brand-gold/60 border border-brand-cream/10 rounded px-2.5 py-0.5 bg-brand-charcoal-light/30">
              <span className="font-bold">{currentLanguage === 'af' ? 'Skoot-Sleutels:' : 'Studio Keys:'}</span>
              <span><kbd className="bg-brand-cream/10 px-1 rounded text-brand-cream/90 font-bold">C</kbd> {currentLanguage === 'af' ? 'Sak' : 'Cart'}</span>
              <span><kbd className="bg-brand-cream/10 px-1 rounded text-brand-cream/90 font-bold">A</kbd> {currentLanguage === 'af' ? 'Administrasie' : 'Admin'}</span>
              <span><kbd className="bg-brand-cream/10 px-1 rounded text-brand-cream/90 font-bold">Esc</kbd> {currentLanguage === 'af' ? 'Sluit' : 'Close'}</span>
            </div>
          </div>

          <div className="flex items-center space-x-6">
            <span>{currentLanguage === 'af' ? 'Geskep vir Oseaangedigte' : 'Designed for Sea poetry'}</span>
            
            <button
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="w-10 h-10 rounded-full border border-brand-cream/20 flex items-center justify-center text-brand-cream/70 hover:bg-brand-cream hover:text-brand-charcoal hover:border-brand-cream transition-all duration-350"
              title="Return to top"
            >
              <ArrowUp className="w-4 h-4" />
            </button>
          </div>
        </div>

      </div>
    </footer>
  );
}
