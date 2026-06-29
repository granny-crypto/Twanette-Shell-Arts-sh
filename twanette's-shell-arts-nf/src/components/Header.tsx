import { useState, useEffect, FormEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ShoppingBag, HelpCircle, Phone, Menu, X, ArrowRight, Settings, Lock, User, Globe } from 'lucide-react';
import { CartItem, formatWhatsAppNumber, UserAccount } from '../types';
import { ScallopSketch, BoutiqueKeySketch, BoutiqueLockSketch } from './ShellDrawings';
import { TRANSLATIONS, Language, getTranslatedCategory, TranslationKey } from '../utils/translations';

interface HeaderProps {
  cart: CartItem[];
  onOpenCart: () => void;
  whatsappNumber: string;
  onChangeWhatsapp: (num: string) => void;
  onScrollToSection: (id: string) => void;
  onOpenAdmin: () => void;
  adminLogoShape?: 'shell' | 'key' | 'lock';
  headerStyle?: 'floating-translucent' | 'classic-elegant' | 'minimal-hidden';
  currentUser: UserAccount | null;
  onOpenAuth: () => void;
  currentLanguage: Language;
  onLanguageChange: (lang: Language) => void;
}

export default function Header({
  cart,
  onOpenCart,
  whatsappNumber,
  onChangeWhatsapp,
  onScrollToSection,
  onOpenAdmin,
  adminLogoShape,
  headerStyle = 'floating-translucent',
  currentUser,
  onOpenAuth,
  currentLanguage,
  onLanguageChange,
}: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [showConfig, setShowConfig] = useState(false);
  const [phoneInput, setPhoneInput] = useState(whatsappNumber);
  const [showShopDropdown, setShowShopDropdown] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  const t = (key: TranslationKey) => {
    return TRANSLATIONS[currentLanguage][key] || TRANSLATIONS['af'][key] || key;
  };

  const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);

  // Shrink header padding and deepen background blur during scrolling
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 40) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handlePhoneSave = (e: FormEvent) => {
    e.preventDefault();
    const cleanNum = phoneInput.replace(/[^\d]/g, '');
    if (cleanNum.length > 5) {
      onChangeWhatsapp(cleanNum);
      setShowConfig(false);
    } else {
      alert('Please enter a valid phone number with country code (e.g., 61400123456 or 15551234567).');
    }
  };

  const isBeforeAugust2026 = new Date() < new Date('2026-08-01T00:00:00');

  const categories = [
    { name: t('all_artworks'), id: 'featured-products' },
    { name: getTranslatedCategory('Aroma & Incense', currentLanguage), id: 'featured-products' },
    { name: getTranslatedCategory('Coastal Sculptures', currentLanguage), id: 'featured-products' },
    { name: getTranslatedCategory('Fine Storage', currentLanguage), id: 'featured-products' },
  ];

  return (
    <>
      {/* 0. Vacation / Holiday Notice Announcement Bar */}
      {isBeforeAugust2026 && (
        <div className="w-full bg-[#FFF3CD] border-b border-[#FFEBAA] text-[#856404] text-xs font-semibold py-3 px-6 text-center relative z-50 shadow-sm">
          <div className="max-w-7xl mx-auto flex items-center justify-center space-x-2">
            <span className="text-sm">📢</span>
            <span className="font-sans leading-relaxed text-xs">
              {currentLanguage === 'af' ? (
                <>
                  <strong>Belangrike Kennisgewing:</strong> Ek is tans gedurende Julie 2026 op 'n welverdiende vakansie om tyd saam met my kinders en kleinkinders te spandeer. Ek aanvaar weer amptelik nuwe bestellings vanaf die <strong>begin van Augustus 2026</strong>!
                </>
              ) : (
                <>
                  <strong>Important Notice:</strong> I am currently on a well-deserved holiday during July 2026 to spend time with my children and grandchildren. I will officially accept new orders again from the <strong>beginning of August 2026</strong>!
                </>
              )}
            </span>
          </div>
        </div>
      )}

      {/* 1. Ultra-Aesthetic Top Gilded Account Utility Bar */}
      <div className="w-full bg-brand-charcoal text-brand-cream text-[10.5px] uppercase tracking-[0.2em] font-mono py-2 px-4 sm:px-6 md:px-12 flex justify-between items-center z-40 relative border-b border-brand-cream/15 shadow-sm select-none">
        <div></div>
        
        <div className="flex items-center space-x-3 sm:space-x-4">
          {currentUser ? (
            <div className="flex items-center space-x-2 sm:space-x-3 text-brand-cream">
              <span className="hidden sm:inline text-brand-gold font-bold font-serif italic tracking-normal capitalize text-xs">
                {t('welcome')}, {currentUser.name}!
              </span>
              <span className="hidden sm:inline text-[#FAF7F2]/25">|</span>
              <button 
                onClick={onOpenAuth}
                className="hover:text-brand-gold text-brand-cream/90 font-bold transition-all text-[9.5px] sm:text-[10px] tracking-wider"
                id="header-my-account-lnk"
              >
                {t('my_account')}
              </button>
            </div>
          ) : (
            <div className="flex items-center space-x-2.5 sm:space-x-4">
              <button 
                onClick={onOpenAuth}
                className="hover:text-brand-gold text-[#FAF7F2]/90 font-bold transition-all text-[9.5px] sm:text-[10px]"
                id="header-login-lnk"
              >
                {t('log_in')}
              </button>
              <span className="text-[#FAF7F2]/20">|</span>
              <button 
                onClick={onOpenAuth}
                className="hover:text-brand-gold text-[#FAF7F2]/95 font-black transition-all text-[9.5px] sm:text-[10px]"
                id="header-register-lnk"
              >
                {t('register')}
              </button>
            </div>
          )}

          {/* Elegant Language Selector Button with Smooth Transition */}
          <div className="flex items-center space-x-1.5 sm:space-x-2">
            <span className="text-[#FAF7F2]/20">|</span>
            <button
              onClick={() => onLanguageChange(currentLanguage === 'en' ? 'af' : 'en')}
              className="relative flex items-center bg-brand-charcoal text-brand-cream border border-brand-cream/15 rounded-md hover:border-brand-gold transition-colors px-2.5 py-1 text-[9px] sm:text-[9.5px] font-mono tracking-widest focus:outline-none cursor-pointer uppercase font-bold space-x-1.5 overflow-hidden select-none"
              id="language-toggle-btn"
              title={currentLanguage === 'en' ? 'Skakel na Afrikaans' : 'Switch to English'}
            >
              <Globe className="w-3 h-3 text-brand-gold transition-transform duration-500 hover:rotate-12 shrink-0" />
              <AnimatePresence mode="wait">
                <motion.span
                  key={currentLanguage}
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 4 }}
                  transition={{ duration: 0.2, ease: "easeInOut" }}
                  className="inline-block min-w-[16px] text-center"
                >
                  {currentLanguage}
                </motion.span>
              </AnimatePresence>
            </button>
          </div>

        </div>
      </div>

      {/* 2. Primary Navigation */}
      <header className={`sticky top-0 w-full z-30 transition-all duration-300 ${
        headerStyle === 'classic-elegant'
          ? 'bg-brand-cream border-b-2 border-brand-charcoal py-4'
          : headerStyle === 'minimal-hidden'
            ? isScrolled
              ? 'bg-[#FFF]/95 backdrop-blur-sm border-b border-brand-charcoal/10 py-2.5 shadow'
              : 'bg-transparent py-4 border-b border-transparent'
            : isScrolled 
              ? 'bg-brand-cream/90 backdrop-blur-lg border-b border-brand-charcoal/10 py-3.5 shadow-sm' 
              : 'bg-brand-cream/80 backdrop-blur-md border-b border-brand-charcoal/5 py-5'
      }`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-12 flex items-center justify-between">
          
          {/* Left: Desktop Nav Links */}
          <nav className="hidden lg:flex items-center space-x-10 text-[13px] tracking-[0.2em] uppercase font-sans text-brand-charcoal-light font-medium">
            <div 
              className="relative group py-1 cursor-pointer hover:text-brand-charcoal transition-colors duration-200"
              onMouseEnter={() => setShowShopDropdown(true)}
              onMouseLeave={() => setShowShopDropdown(false)}
            >
              {t('shop')}
              <span className="absolute bottom-0 left-0 w-full h-[1px] bg-brand-charcoal scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left" />
            </div>
            <button 
              onClick={() => onScrollToSection('about')}
              className="relative group py-1 cursor-pointer hover:text-brand-charcoal transition-colors duration-200"
            >
              {t('our_story')}
              <span className="absolute bottom-0 left-0 w-full h-[1px] bg-brand-charcoal scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left" />
            </button>
            <button 
              onClick={() => onScrollToSection('journal')}
              className="relative group py-1 cursor-pointer hover:text-brand-charcoal transition-colors duration-200"
            >
              {t('ocean_journal')}
              <span className="absolute bottom-0 left-0 w-full h-[1px] bg-brand-charcoal scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left" />
            </button>
          </nav>

          {/* Left spacer for perfect centering on mobile */}
          <div className="flex-1 lg:hidden" />

          {/* Middle: Brand Logo */}
          <div className="text-center flex-1 lg:flex-none">
            <button
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="inline-block group focus:outline-none"
            >
              <h1 className="font-serif italic font-semibold text-2xl md:text-3xl tracking-wide text-brand-charcoal group-hover:opacity-85 transition-opacity">
                Twanette's
              </h1>
              <p className="text-[10px] tracking-[0.4em] uppercase text-brand-charcoal/60 mt-0.5 ml-1 transition-all duration-300 group-hover:tracking-[0.45em]">
                Shell Arts
              </p>
            </button>
          </div>

          {/* Right: Controls, Shopping Cart & Menu */}
          <div className="flex-1 lg:flex-none flex items-center justify-end space-x-3 md:space-x-6 text-[13px] tracking-[0.15em] uppercase font-sans">
            
            {/* WhatsApp Config Trigger */}
            <button 
              onClick={() => setShowConfig(!showConfig)}
              className="p-1 items-center space-x-1.5 hover:text-brand-gold transition-colors duration-200 text-brand-charcoal-light flex"
              title="Creator WhatsApp Phone Configuration"
              id="whatsapp-config-btn"
            >
              <Phone className="w-4 h-4 text-brand-gold animate-pulse" />
              <span className="hidden md:inline text-[11px] font-mono tracking-wider font-semibold text-brand-charcoal/70 bg-brand-cream px-2 py-0.5 rounded border border-brand-charcoal/10 hover:border-brand-gold/40 transition-colors">
                wa: {formatWhatsAppNumber(whatsappNumber)}
              </span>
            </button>

            {/* Shopping Cart Button */}
            <button 
              onClick={onOpenCart}
              className="flex items-center space-x-2 text-brand-charcoal hover:text-brand-charcoal-light transition-colors group relative py-1"
              id="header-cart-btn"
            >
              <ShoppingBag className="w-4.5 h-4.5 group-hover:scale-105 transition-transform" />
              <span className="hidden md:inline font-medium">Order</span>
              <AnimatePresence mode="popLayout">
                <motion.span 
                  key={cartCount}
                  initial={{ scale: 0.6, rotate: -20 }}
                  animate={{ scale: 1, rotate: 0 }}
                  exit={{ scale: 0.6 }}
                  transition={{ type: 'spring', damping: 10, stiffness: 350 }}
                  className="flex items-center justify-center w-5 h-5 rounded-full bg-brand-charcoal text-brand-cream text-[10px] font-mono font-bold group-hover:bg-brand-charcoal-light transition-colors"
                >
                  {cartCount}
                </motion.span>
              </AnimatePresence>
            </button>

            {/* Top-Right Menu Trigger (3 lines) always accessible */}
            <button 
              onClick={() => setMenuOpen(true)}
              className="p-1 text-brand-charcoal hover:opacity-75 transition-opacity flex items-center justify-center"
              id="mobile-menu-btn"
              title="Open Menu"
            >
              <Menu className="w-5 h-5 animate-pulse" style={{ animationDuration: '3s' }} />
            </button>
          </div>

        </div>

        {/* 3. Smooth Desktop Shop dropdown */}
        <AnimatePresence>
          {showShopDropdown && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25 }}
              onMouseEnter={() => setShowShopDropdown(true)}
              onMouseLeave={() => setShowShopDropdown(false)}
              className="absolute left-0 w-full bg-brand-cream-dark border-b border-brand-charcoal/5 shadow-lg shadow-brand-charcoal/5 z-20 py-8 px-12 block"
            >
              <div className="max-w-7xl mx-auto grid grid-cols-4 gap-8">
                <div>
                  <h4 className="font-serif italic text-lg text-brand-charcoal border-b border-brand-charcoal/10 pb-2 mb-3">
                    {currentLanguage === 'af' ? 'Handgemaakte Versamelings' : 'Handmade Collections'}
                  </h4>
                  <ul className="space-y-2 text-[12px] uppercase tracking-widest font-sans text-brand-charcoal-light font-medium">
                    {categories.map((cat, i) => (
                      <li key={i}>
                        <button
                          onClick={() => {
                            onScrollToSection(cat.id);
                            setShowShopDropdown(false);
                          }}
                          className="hover:text-brand-gold transition-colors block text-left"
                        >
                          {cat.name}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="col-span-2">
                  <h4 className="font-serif italic text-lg text-brand-charcoal border-b border-brand-charcoal/10 pb-2 mb-3">
                    {currentLanguage === 'af' ? 'Die Kuns van Stadige Skepping' : 'The Art of Slow Made'}
                  </h4>
                  <p className="text-xs text-brand-charcoal-light leading-relaxed font-sans normal-case tracking-normal">
                    {currentLanguage === 'af' 
                      ? "Elke skepping van Twanette's Shell Arts word volhoubaar van Suid-Afrikaanse kuswaters versamel, in die son gesuiwer, en met die hand afgewerk met natuurlike gegote metale, hout of delikate goudblaar. Geen twee skulpe is ooit identies nie."
                      : "Each and every creation from Twanette's Shell Arts is sustainably handcollected, solar-cleansed, and hand-finished with either natural oiled timbers, solid cast metals, or delicate gold leaves. No two shells are ever identical."}
                  </p>
                  <p className="text-xs text-brand-gold font-serif italic mt-3">
                    {currentLanguage === 'af' 
                      ? '"Skulpturele vorms gesmee deur gety-energie."' 
                      : '"Sculptural shapes forged by tidal energy."'}
                  </p>
                </div>

                <div className="aspect-[4/3] bg-brand-cream border border-brand-charcoal/5 rounded overflow-hidden relative flex flex-col justify-end p-4">
                  <div className="absolute inset-0 bg-gradient-to-t from-brand-charcoal/70 via-brand-charcoal/20 to-transparent z-10" />
                  <div className="absolute inset-0 bg-radial-gradient(ellipse_at_bottom_left,_var(--tw-gradient-stops)) from-amber-100 via-stone-200 to-amber-50" />
                  <div className="relative z-20 text-brand-cream">
                    <span className="text-[9px] uppercase tracking-[0.2em] font-mono">
                      {currentLanguage === 'af' ? 'Stadige Kuns' : 'Slow Made Art'}
                    </span>
                    <h5 className="font-serif italic text-base mt-1">
                      {currentLanguage === 'af' ? 'Geurige Skulp en Goue Kerse' : 'Scented Gilded Shell Candle'}
                    </h5>
                    <button 
                      onClick={() => {
                        onScrollToSection('featured-products');
                        setShowShopDropdown(false);
                      }}
                      className="text-[10px] uppercase font-sans font-bold tracking-widest flex items-center space-x-1 mt-2 hover:opacity-85"
                    >
                      <span>{currentLanguage === 'af' ? 'Verken' : 'Explore'}</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* 4. Settings Overlay to Configure WhatsApp Business Mobile Phone Number */}
      <AnimatePresence>
        {showConfig && (
          <div className="fixed inset-0 bg-brand-charcoal/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-brand-cream border border-brand-charcoal/10 rounded-lg p-6 max-w-sm w-full shadow-2xl relative"
            >
              <button 
                onClick={() => setShowConfig(false)}
                className="absolute top-4 right-4 p-1 text-brand-charcoal-light hover:text-brand-charcoal"
              >
                <X className="w-4.5 h-4.5" />
              </button>

              <div className="flex items-center space-x-3 mb-4">
                <div className="p-2.5 rounded-full bg-brand-cream border border-brand-charcoal/10 text-brand-gold">
                  <Settings className="w-5 h-5 animate-spin" style={{ animationDuration: '6s' }} />
                </div>
                <div>
                  <h3 className="font-serif italic text-lg text-brand-charcoal">
                    {currentLanguage === 'af' ? 'Bestemming vir Bestelling' : 'Checkout Destination'}
                  </h3>
                  <p className="text-[10px] tracking-widest uppercase text-brand-charcoal/55 font-mono">
                    {currentLanguage === 'af' ? 'WhatsApp Stellings' : 'WhatsApp Settings'}
                  </p>
                </div>
              </div>

              <p className="text-xs text-brand-charcoal-light leading-relaxed mb-4">
                {currentLanguage === 'af' 
                  ? 'Voer die skepper se WhatsApp-foonnommer in (met landskode, geen spasies of simbole). Jou finale inkopiemandjie sal dadelik in ’n pragtige WhatsApp-boodskap omskep word!'
                  : "Enter the creator's WhatsApp phone number (with country code, no space or symbols). Your completed checkout cart will be instantly generated into a gorgeous text message to send directly to this WhatsApp contact!"}
              </p>

              <form onSubmit={handlePhoneSave} className="space-y-4">
                <div>
                  <label className="block text-[10px] tracking-wider uppercase text-brand-charcoal/60 font-semibold mb-1.5 font-mono">
                    {currentLanguage === 'af' ? 'WhatsApp-Foonnommer (E.164-syfers)' : 'WhatsApp Phone Number (E.164 digits)'}
                  </label>
                  <input
                    type="text"
                    value={phoneInput}
                    maxLength={15}
                    onChange={(e) => setPhoneInput(e.target.value.replace(/[^\d]/g, '').slice(0, 15))}
                    placeholder="e.g. 27780557638"
                    className="w-full text-sm py-2.5 px-3 bg-brand-cream-dark border border-brand-charcoal/10 rounded text-brand-charcoal focus:outline-none focus:border-brand-gold font-mono tracking-wider"
                    required
                  />
                  <span className="block mt-1.5 text-[10.5px] text-brand-charcoal/50 font-sans italic leading-normal">
                    {currentLanguage === 'af' ? (
                      <>Voer slegs syfers in (bv. <strong className="text-brand-gold font-semibold uppercase">27780557638</strong> vir Suid-Afrika).</>
                    ) : (
                      <>Enter only digits (e.g. <strong className="text-brand-gold font-semibold uppercase">27780557638</strong> for South Africa).</>
                    )}
                  </span>
                  {phoneInput && (
                    <div className="mt-3.5 p-3 bg-[#FAF7F2] rounded border border-brand-charcoal/10 flex flex-col space-y-1 select-none">
                      <span className="text-[9px] uppercase tracking-widest font-bold text-brand-charcoal/45 font-mono">
                        {currentLanguage === 'af' ? 'Regstreekse Spasiebepaling-Voorskou' : 'Live Spacing Preview'}
                      </span>
                      <span className="font-serif italic text-base text-brand-gold font-bold leading-tight tracking-wider">
                        {formatWhatsAppNumber(phoneInput)}
                      </span>
                    </div>
                  )}
                </div>

                <div className="flex space-x-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowConfig(false)}
                    className="flex-1 py-2 text-[11px] font-medium uppercase tracking-widest text-brand-charcoal-light bg-brand-cream border border-brand-charcoal/15 rounded hover:bg-brand-cream-dark transition-colors"
                  >
                    {currentLanguage === 'af' ? 'Kanselleer' : 'Cancel'}
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-2 text-[11px] font-bold uppercase tracking-widest text-brand-cream bg-brand-charcoal hover:bg-brand-charcoal-light transition-colors"
                  >
                    {currentLanguage === 'af' ? 'Stoor Nommer' : 'Save Number'}
                  </button>
                </div>
              </form>

              {/* Creator Administrative Lock Cabin Access */}
              <div className="border-t border-brand-charcoal/10 pt-4 mt-4 text-left">
                <span className="block text-[10px] tracking-wider uppercase text-brand-charcoal/60 font-medium mb-1.5 font-mono">
                  {currentLanguage === 'af' ? 'Skepperspaneel Ontsluit' : 'Creator Panel Unlock'}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setShowConfig(false);
                    onOpenAdmin();
                  }}
                  id="header-open-admin-btn"
                  className="w-full py-2 px-3 text-[11px] font-bold uppercase tracking-widest text-brand-cream bg-brand-charcoal hover:bg-brand-charcoal-light transition-all rounded text-center font-mono flex items-center justify-center space-x-1.5 shadow"
                >
                  {(!adminLogoShape || adminLogoShape === 'shell') && (
                    <ScallopSketch className="w-3.5 h-3.5 text-brand-gold" stroke="#BC9060" strokeWidth={1.5} />
                  )}
                  {adminLogoShape === 'key' && (
                    <BoutiqueKeySketch className="w-4 h-4 text-brand-gold" stroke="#BC9060" strokeWidth={1.5} />
                  )}
                  {adminLogoShape === 'lock' && (
                    <BoutiqueLockSketch className="w-4 h-4 text-brand-gold" stroke="#BC9060" strokeWidth={1.5} />
                  )}
                  <span>{currentLanguage === 'af' ? 'Maak Ateljee-Admin Oop' : 'Open Atelier Admin'}</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 5. Fullscreen Mobile Navigation Slide-Over */}
      <AnimatePresence>
        {menuOpen && (
          <div className="fixed inset-0 z-[10000] flex">
            {/* Backdrop */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMenuOpen(false)}
              className="absolute inset-0 bg-brand-charcoal/50 backdrop-blur-sm"
            />
            {/* Drawer */}
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 220 }}
              className="relative w-4/5 max-w-sm h-full bg-brand-cream p-8 flex flex-col justify-between shadow-2xl border-r border-brand-charcoal/5"
            >
              <div>
                <div className="flex justify-between items-center mb-10">
                  <span className="font-serif italic text-xl text-brand-charcoal font-semibold">Twanette's Art</span>
                  <button 
                    onClick={() => setMenuOpen(false)}
                    className="p-1 text-brand-charcoal hover:opacity-75"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <nav className="space-y-6 text-[14px] uppercase tracking-[0.25em] font-sans font-medium text-brand-charcoal-light">
                  <button
                    onClick={() => {
                      onScrollToSection('featured-products');
                      setMenuOpen(false);
                    }}
                    className="block hover:text-brand-charcoal transition-colors w-full text-left"
                  >
                    {t('shop')}
                  </button>
                  <button
                    onClick={() => {
                      onScrollToSection('about');
                      setMenuOpen(false);
                    }}
                    className="block hover:text-brand-charcoal transition-colors w-full text-left"
                  >
                    {t('our_story')}
                  </button>
                  <button
                    onClick={() => {
                      onScrollToSection('journal');
                      setMenuOpen(false);
                    }}
                    className="block hover:text-brand-charcoal transition-colors w-full text-left font-medium"
                  >
                    {t('ocean_journal')}
                  </button>
                  
                  <div className="border-t border-brand-charcoal/10 my-4" />
                  
                  <button
                    onClick={() => {
                       onOpenAuth();
                       setMenuOpen(false);
                    }}
                    className="block hover:text-brand-gold text-brand-charcoal font-bold tracking-widest text-[#B28A55] text-left transition-all w-full flex items-center space-x-2"
                  >
                    <User className="w-4 h-4 text-brand-gold" />
                    <span>{currentUser ? t('my_account') : t('please_login_first')}</span>
                  </button>
                </nav>
              </div>

              <div className="border-t border-brand-charcoal/10 pt-8 space-y-4">
                <div className="text-[10px] tracking-wider uppercase text-brand-charcoal/50 font-mono">
                  {currentLanguage === 'af' ? 'WhatsApp Bestemmingnommer' : 'WhatsApp Destination Number'}
                </div>
                <div className="flex items-center space-x-2 text-brand-charcoal font-sans text-xs text-brand-charcoal-light font-bold">
                  <Phone className="w-4 h-4 text-brand-gold" />
                  <span>{formatWhatsAppNumber(whatsappNumber)}</span>
                </div>
                <button
                  onClick={() => {
                    setMenuOpen(false);
                    setShowConfig(true);
                  }}
                  className="w-full text-center py-2.5 text-[10px] uppercase font-bold tracking-widest bg-brand-cream border border-brand-charcoal/20 text-brand-charcoal rounded hover:bg-brand-cream-dark transition-colors"
                >
                  {currentLanguage === 'af' ? 'Stel Bestemming Op' : 'Configure Destination'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
