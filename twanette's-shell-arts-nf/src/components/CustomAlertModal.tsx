import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, AlertCircle, CheckCircle2, Info } from 'lucide-react';

interface CustomAlertModalProps {
  isOpen: boolean;
  message: string;
  type: 'info' | 'error' | 'success';
  currentLanguage: 'af' | 'en';
  onClose: () => void;
}

export default function CustomAlertModal({
  isOpen,
  message,
  type,
  currentLanguage,
  onClose,
}: CustomAlertModalProps) {
  const getIcon = () => {
    switch (type) {
      case 'success':
        return <CheckCircle2 className="w-10 h-10 text-green-650" style={{ color: '#2e7d32' }} />;
      case 'error':
        return <AlertCircle className="w-10 h-10 text-red-500" style={{ color: '#d32f2f' }} />;
      default:
        return <Info className="w-10 h-10 text-brand-gold" style={{ color: '#BC9060' }} />;
    }
  };

  const getTitle = () => {
    if (currentLanguage === 'af') {
      switch (type) {
        case 'success':
          return 'Sukses!';
        case 'error':
          return 'Kennisgewing / Waarskuwing';
        default:
          return 'Ateljee-boodskap';
      }
    } else {
      switch (type) {
        case 'success':
          return 'Success!';
        case 'error':
          return 'Notice / Warning';
        default:
          return 'Atelier Message';
      }
    }
  };

  const getButtonText = () => {
    return currentLanguage === 'af' ? 'Verstaan' : 'Understood';
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-brand-charcoal/65 backdrop-blur-sm"
          />

          {/* Modal box */}
          <motion.div
            initial={{ scale: 0.95, opacity: 0, y: 15 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 15 }}
            transition={{ type: 'spring', damping: 25, stiffness: 220 }}
            className="bg-[#FAF7F2] border border-brand-charcoal/15 rounded-lg max-w-sm w-full shadow-2xl relative z-10 p-6 flex flex-col items-center text-center select-none"
            id="custom-alert-box"
          >
            {/* Close button */}
            <button
              onClick={onClose}
              className="absolute top-3 right-3 p-1 rounded-full hover:bg-brand-cream-dark transition-colors text-brand-charcoal-light hover:text-brand-charcoal"
              title="Close"
              id="custom-alert-close"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Icon */}
            <div className="mb-4 mt-2">
              {getIcon()}
            </div>

            {/* Title */}
            <h3 className="font-serif italic text-xl font-semibold text-brand-charcoal mb-2">
              {getTitle()}
            </h3>

            {/* Message */}
            <p className="text-xs text-brand-charcoal-light leading-relaxed mb-6 whitespace-pre-line max-w-[280px]">
              {message}
            </p>

            {/* Dismiss CTA */}
            <button
              onClick={onClose}
              className="w-full py-2.5 bg-brand-charcoal hover:bg-brand-charcoal-light text-brand-cream text-xs font-mono font-bold uppercase tracking-widest rounded transition-all shadow-md"
              id="custom-alert-dismiss"
            >
              {getButtonText()}
            </button>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
