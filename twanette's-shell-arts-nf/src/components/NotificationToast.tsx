import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ShoppingBag, X } from 'lucide-react';
import { Product } from '../types';
import SafeImage from './SafeImage';

interface Toast {
  id: string;
  product: Product;
}

interface NotificationToastProps {
  toasts: Toast[];
  onClose: (id: string) => void;
  onViewCart: () => void;
}

export default function NotificationToast({ toasts, onClose, onViewCart }: NotificationToastProps) {
  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col space-y-3 w-full max-w-[340px] pointer-events-none">
      <AnimatePresence mode="popLayout">
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            layout
            initial={{ opacity: 0, y: 30, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9, y: 15 }}
            transition={{ type: 'spring', stiffness: 350, damping: 25 }}
            className="pointer-events-auto w-full bg-[#FAF7F2] border border-brand-charcoal/10 rounded shadow-[0_12px_30px_rgba(42,50,58,0.08)] border-l-2 border-l-[#BC9060] p-4 flex items-start space-x-3.5 overflow-hidden relative group"
            id={`toast-${toast.id}`}
          >
            {/* Product Thumbnail image */}
            {toast.product.image && (
              <div className="w-12 h-14 bg-brand-cream-dark/20 rounded-sm overflow-hidden shrink-0 border border-brand-charcoal/5 relative">
                {toast.product.image.includes('bg-') || toast.product.image.includes('from-') ? (
                  <div className={`absolute inset-0 w-full h-full ${toast.product.image}`} />
                ) : (
                  <SafeImage
                    src={toast.product.image}
                    alt={toast.product.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    referrerPolicy="no-referrer"
                  />
                )}
              </div>
            )}

            {/* Notification content */}
            <div className="flex-1 min-w-0 pr-4 space-y-1">
              <div>
                <span className="block text-[8px] font-mono tracking-widest text-[#BC9060] uppercase leading-none font-bold">
                  Added to Cart
                </span>
                <h4 className="text-xs font-serif italic text-brand-charcoal mt-0.5 truncate leading-snug">
                  {toast.product.title}
                </h4>
              </div>

              {/* Quick contextual action buttons */}
              <div className="flex items-center space-x-3 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    onViewCart();
                    onClose(toast.id);
                  }}
                  className="text-[9px] font-mono text-brand-charcoal hover:text-[#BC9060] font-semibold underline underline-offset-2 decoration-brand-charcoal/25 hover:decoration-[#BC9060] transition-colors leading-none"
                  id={`toast-view-cart-${toast.id}`}
                >
                  View Cart
                </button>
                <span className="text-[9px] font-mono text-brand-charcoal/30 select-none">|</span>
                <button
                  type="button"
                  onClick={() => onClose(toast.id)}
                  className="text-[9px] font-mono text-brand-charcoal/60 hover:text-brand-charcoal transition-colors leading-none"
                  id={`toast-dismiss-${toast.id}`}
                >
                  Dismiss
                </button>
              </div>
            </div>

            {/* Direct close "X" top corner */}
            <button
              onClick={() => onClose(toast.id)}
              type="button"
              className="absolute top-3 right-3 text-brand-charcoal/30 hover:text-brand-charcoal p-0.5 rounded-full hover:bg-brand-charcoal/5 transition-colors"
              title="Close notification"
              id={`toast-close-btn-${toast.id}`}
            >
              <X className="w-3 h-3" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
