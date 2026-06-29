import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { AlertCircle, LogIn, ShoppingBag, X } from 'lucide-react';
import { Language } from '../utils/translations';

interface LoginWarningModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenAuth: () => void;
  onContinue: () => void;
  productTitle: string;
  currentLanguage: Language;
}

export default function LoginWarningModal({
  isOpen,
  onClose,
  onOpenAuth,
  onContinue,
  productTitle,
  currentLanguage,
}: LoginWarningModalProps) {
  const [rememberPreference, setRememberPreference] = useState(false);

  const handleContinue = () => {
    if (rememberPreference) {
      localStorage.setItem('twanettes_skip_guest_warning', 'true');
    }
    onContinue();
    onClose();
  };

  const handleOpenAuth = () => {
    onOpenAuth();
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[11000] flex items-center justify-center p-4">
          {/* Backdrop overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-brand-charcoal/50 backdrop-blur-sm"
          />

          {/* Dialog Container */}
          <motion.div
            initial={{ scale: 0.95, opacity: 0, y: 10 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 10 }}
            className="bg-[#FAF7F2] border border-brand-charcoal/15 rounded-lg p-6 max-w-sm w-full shadow-2xl relative z-10"
          >
            {/* Close Button */}
            <button 
              onClick={onClose}
              className="absolute top-4.5 right-4.5 p-1 text-brand-charcoal-light hover:text-brand-charcoal"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Warning Header */}
            <div className="flex items-center space-x-3 mb-4 select-none">
              <div className="p-2.5 rounded-full bg-[#FAF7F2] border border-brand-charcoal/10 text-brand-gold">
                <AlertCircle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-serif italic text-base text-brand-charcoal font-bold leading-tight">
                  {currentLanguage === 'af' ? 'Gassessie Kennisgewing' : 'Guest Session Notice'}
                </h3>
                <p className="text-[9px] tracking-widest uppercase text-brand-charcoal/45 font-mono">
                  {currentLanguage === 'af' ? 'Winkelmandjie Status' : 'Shopping Bag Status'}
                </p>
              </div>
            </div>

            {/* Content description */}
            <div className="text-xs text-brand-charcoal-light leading-relaxed mb-5 font-sans space-y-2">
              <p>
                {currentLanguage === 'af' ? (
                  <span>Jy voeg op die oomblik <strong className="text-brand-charcoal font-serif italic">"{productTitle}"</strong> as ’n Gaskliënt by jou mandjie.</span>
                ) : (
                  <span>You are adding <strong className="text-brand-charcoal font-serif italic">"{productTitle}"</strong> to your cart as a Guest.</span>
                )}
              </p>
              <p className="bg-brand-cream/60 border border-brand-charcoal/5 rounded p-2.5 text-[11px]">
                 {currentLanguage === 'af' ? (
                   <span>⚠️ Gas-inkopies, bestellingsgeskiedenis en wenslyste sal <strong className="text-brand-gold font-bold">nie bewaar word</strong> as jy jou blaaiergeheue skoonmaak of ander toestelle gebruik nie. Meld asseblief aan om jou keuses permanent te stoor.</span>
                 ) : (
                   <span>⚠️ Guest cart items, purchase records, and favored wishlists will <strong className="text-brand-gold font-bold">not be saved</strong> across multiple devices or cleared browser cache. Log in to permanently persist your Slow-Made selections.</span>
                 )}
              </p>
            </div>

            {/* Remember prefered checkbox */}
            <label className="flex items-start space-x-2.5 py-1 mb-5 text-[10.5px] text-brand-charcoal-light cursor-pointer select-none">
              <input
                type="checkbox"
                checked={rememberPreference}
                onChange={(e) => setRememberPreference(e.target.checked)}
                className="mt-0.5 rounded border-brand-charcoal/20 text-[#B28A55] focus:ring-[#B28A55]"
              />
              <span>{currentLanguage === 'af' ? 'Moenie my weer waarsku gedurende hierdie sessie nie' : 'Do not caution me during this session'}</span>
            </label>

            {/* Buttons row */}
            <div className="flex flex-col space-y-2">
              <button
                onClick={handleOpenAuth}
                className="w-full py-2 bg-brand-charcoal hover:bg-brand-charcoal-light text-[#FFF] text-[11px] font-bold uppercase tracking-widest rounded transition-colors flex items-center justify-center space-x-2"
              >
                <LogIn className="w-3.5 h-3.5 text-brand-gold" />
                <span>{currentLanguage === 'af' ? 'Teken In / Registreer Eers' : 'Log In / Sign In First'}</span>
              </button>
              
              <button
                onClick={handleContinue}
                className="w-full py-2 bg-brand-cream border border-brand-charcoal/15 text-brand-charcoal-light hover:bg-brand-cream-dark text-[11px] font-medium uppercase tracking-widest rounded transition-colors"
              >
                {currentLanguage === 'af' ? 'Gaan voort as Gaskliënt' : 'Continue as Guest'}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
