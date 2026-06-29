import { useState, FormEvent, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Send, Store, Truck, ClipboardCheck, Printer } from 'lucide-react';
import { CartItem, OrderDetails, UserAccount, SiteConfig } from '../types';
import { Language } from '../utils/translations';

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  cart: CartItem[];
  whatsappNumber: string;
  currentUser: UserAccount | null;
  onCheckoutSuccess?: (name: string, phone: string, address: string, notes: string, orderId: string) => void;
  currentLanguage?: Language;
  whatsappTemplates?: { af: string; en: string };
  config?: SiteConfig;
}

export default function CheckoutModal({
  isOpen,
  onClose,
  cart,
  whatsappNumber,
  currentUser,
  onCheckoutSuccess,
  currentLanguage = 'af',
  whatsappTemplates,
  config,
}: CheckoutModalProps) {
  const [details, setDetails] = useState<OrderDetails>({
    name: '',
    phone: '',
    address: '',
    deliveryMethod: 'collection',
    customNotes: '',
  });
  const [loading, setLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [snapshotCart, setSnapshotCart] = useState<CartItem[]>([]);
  const [snapshotTotal, setSnapshotTotal] = useState<number>(0);
  const [snapshotSubtotal, setSnapshotSubtotal] = useState<number>(0);
  const [orderId, setOrderId] = useState<string>('');

  // Reset success state and sync details when modal opens
  useEffect(() => {
    if (isOpen) {
      setIsSuccess(false);
      if (currentUser) {
        setDetails((prev) => ({
          ...prev,
          name: prev.name || currentUser.name || '',
          phone: prev.phone || currentUser.phone || '',
          address: prev.address || currentUser.address || '',
        }));
      }
    }
  }, [currentUser, isOpen]);

  const subtotal = cart.reduce((acc, item) => acc + item.product.price * item.quantity, 0);
  const total = subtotal;

  const afTown = config?.about?.atelierTown || 'Jeffreysbaai';
  const enTown = config?.about?.atelierTown_en || 'Jeffreys Bay';

  const handleCheckoutSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!details.name) {
      alert(currentLanguage === 'af' ? 'Voer asseblief jou volle naam in.' : 'Please enter your full name.');
      return;
    }

    setLoading(true);

    // Snapshot current cart details for print view/success receipt
    setSnapshotCart([...cart]);
    setSnapshotSubtotal(subtotal);
    setSnapshotTotal(total);
    const generatedOrderId = `ORD-${Math.floor(1000 + Math.random() * 9000)}`;
    setOrderId(generatedOrderId);

    // Format professional slow-made WhatsApp order blueprint message
    const orderItemsText = cart
      .map(
        (item, i) =>
          `• *${item.product.title}*  
  _${currentLanguage === 'af' ? 'Aantal' : 'Qty'}: ${item.quantity} | ${currentLanguage === 'af' ? 'Grootte' : 'Size'}: ${item.product.size}_  
  ${currentLanguage === 'af' ? 'Prys' : 'Price'}: R ${(item.product.price * item.quantity).toFixed(2)}`
      )
      .join('\n\n');

    const notesText = details.customNotes
      ? (currentLanguage === 'af' 
          ? `*SPESIALE REWES / GESKENKNOTAS:*\n_${details.customNotes}_`
          : `*BESPOKE / CUSTOMIZATION NOTES:*\n_${details.customNotes}_`)
      : '';

    let messageTemplate = '';
    const userTemplate = whatsappTemplates?.[currentLanguage];
    
    if (userTemplate) {
      const replaceAll = (str: string, search: string, replacement: string) => {
        return str.split(search).join(replacement);
      };
      
      messageTemplate = userTemplate;
      messageTemplate = replaceAll(messageTemplate, '{name}', details.name);
      messageTemplate = replaceAll(messageTemplate, '{phone}', details.phone || (currentLanguage === 'af' ? 'Verskaf op Whatsapp' : 'Provided on Whatsapp'));
      messageTemplate = replaceAll(messageTemplate, '{items}', orderItemsText);
      messageTemplate = replaceAll(messageTemplate, '{subtotal}', subtotal.toFixed(2));
      messageTemplate = replaceAll(messageTemplate, '{total}', total.toFixed(2));
      messageTemplate = replaceAll(messageTemplate, '{notes}', notesText);
    } else {
      messageTemplate = currentLanguage === 'af' 
        ? `*TWANETTE SE SKULPKUNS — SPESIALE BESTELLING* 🐚✨

*DEALER / KLIËNT INLIGTING:*
• *Naam:* ${details.name}
• *Kontak Foon:* ${details.phone || 'Verskaf op Whatsapp'}
• *Afleweringsmetode:* Afhaal by Hawekajuit-Ateljee 🏡 (Gratis)

*BESTELLINGSLYS:*
${orderItemsText}

*OPSOMMING BESONDERHEDE:*
• Subtotaal: R ${subtotal.toFixed(2)}
• Afhaalkoste: GRATIS
• *HOOF TOTAAL:* *R ${total.toFixed(2)}*

${notesText}

*Goeiedag Twanette! Ek het hierdie skulpkuns-bestelling via die webwerf saamgestel. Laat weet my asseblief wanneer my gekose kunswerke gereed sal wees vir afhaal en hoe ons die bankbesonderhede kan koördineer. Baie dankie!* 🌊`
        : `*TWANETTE'S SHELL ARTS — CUSTOM ORDER* 🐚✨

*CUSTOMER INFO:*
• *Name:* ${details.name}
• *Contact Phone:* ${details.phone || 'Provided on Whatsapp'}
• *Delivery Method:* Studio Atelier Pick-Up at Harbour Cabin 🏡 (Complimentary)

*ORDER LIST:*
${orderItemsText}

*SUMMARY DETAILS:*
• Subtotal: R ${subtotal.toFixed(2)}
• Pickup Fee: COMPLIMENTARY
• *TOTAL VALUE:* *R ${total.toFixed(2)}*

${notesText}

*Hello Twanette! I have compiled this slow-made shell request from your gallery applet. Let me know when my collection pieces will be ready for Atelier Pick-Up and we can coordinate secure bank transfer details. Thank you!* 🌊`;
    }

    const encodedMessage = encodeURIComponent(messageTemplate);
    const whatsappLink = `https://wa.me/${whatsappNumber}?text=${encodedMessage}`;

    // Micro wait for interactive effect
    setTimeout(() => {
      setLoading(false);
      try {
        window.open(whatsappLink, '_blank');
      } catch (e) {
        console.warn('Redirect popup blocked', e);
      }
      onCheckoutSuccess?.(details.name, details.phone, details.address || '', details.customNotes, generatedOrderId);
      setIsSuccess(true);
    }, 1200);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop blur relative overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-brand-charcoal/60 backdrop-blur-sm"
          />

          {/* Modal Container */}
          <motion.div
            initial={{ scale: 0.95, opacity: 0, y: 15 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 15 }}
            transition={{ type: 'spring', damping: 25, stiffness: 220 }}
            className="bg-[#FAF7F2] border border-brand-charcoal/15 rounded-lg p-6 md:p-8 max-w-lg w-full max-h-[90vh] overflow-y-auto shadow-2xl relative z-10 flex flex-col justify-between"
          >
            <div>
              <style dangerouslySetInnerHTML={{ __html: `
                @media print {
                  body * {
                    visibility: hidden !important;
                  }
                  #print-receipt-area, #print-receipt-area * {
                    visibility: visible !important;
                  }
                  #print-receipt-area {
                    position: absolute !important;
                    left: 0 !important;
                    top: 0 !important;
                    width: 100% !important;
                    background: white !important;
                    color: black !important;
                    font-family: Georgia, serif !important;
                    box-shadow: none !important;
                    border: none !important;
                    padding: 30px !important;
                    margin: 0 !important;
                  }
                  .no-print {
                    display: none !important;
                  }
                }
              `}} />

              {/* Header Title */}
              <div className="flex justify-between items-start border-b border-brand-charcoal/10 pb-5 mb-6 no-print">
                <div className="flex items-center space-x-3 text-brand-charcoal">
                  <ClipboardCheck className="w-6 h-6 text-brand-gold" />
                  <div>
                    <h3 className="font-serif italic text-2xl font-semibold">
                      {isSuccess 
                        ? (currentLanguage === 'af' ? 'Bestelling Suksesvol' : 'Order Successful')
                        : (currentLanguage === 'af' ? 'Kus-Uitteken' : 'Tidal Checkout')}
                    </h3>
                    <p className="text-[10px] tracking-widest uppercase font-mono text-brand-charcoal/50">
                      {isSuccess 
                        ? (currentLanguage === 'af' ? 'Jou kwitansie is gereed' : 'Your receipt is ready')
                        : (currentLanguage === 'af' ? 'WhatsApp-bestellingformulier' : 'WhatsApp Order Assembler')}
                    </p>
                  </div>
                </div>
                <button 
                  onClick={onClose}
                  className="p-1 rounded-full text-brand-charcoal-light hover:text-brand-charcoal hover:bg-brand-cream-dark transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {loading ? (
                <div className="py-12 flex flex-col items-center justify-center text-center space-y-4 font-mono select-none">
                  <div className="w-12 h-12 rounded-full border-2 border-brand-gold border-t-transparent animate-spin" />
                  <h4 className="text-base text-brand-charcoal font-serif italic">
                    {currentLanguage === 'af' ? 'Bestelling word saamgestel...' : 'Compiling customized shell request...'}
                  </h4>
                  <p className="text-xs text-brand-charcoal-light max-w-sm">
                    {currentLanguage === 'af' 
                      ? 'Ons stel jou bestellingbesonderhede saam. Jy sal dadelik na WhatsApp herlei word om hierdie boodskap aan Twanette se ateljee te stuur.'
                      : "We are compiling your order summary details. You will be instantly redirected to WhatsApp to submit this text directly to Twanette's harbor studio."}
                  </p>
                </div>
              ) : isSuccess ? (
                <div className="space-y-6">
                  {/* Success Announcement Header */}
                  <div className="bg-emerald-50 border border-emerald-200/60 rounded p-4 text-center select-none no-print">
                    <div className="flex items-center justify-center space-x-2 text-emerald-700 font-bold text-xs uppercase tracking-widest mb-1">
                      <span className="text-emerald-500 text-sm">✓</span>
                      <span>{currentLanguage === 'af' ? 'Bestelling Gestuur' : 'Order Generated'}</span>
                    </div>
                    <p className="text-[10px] text-emerald-800 leading-relaxed font-sans normal-case">
                      {currentLanguage === 'af'
                        ? 'Ons het die WhatsApp-bestellingboodskap vir jou oopgemaak. Stuur dit asseblief aan Twanette om jou kunswerk te reserveer!'
                        : "We've initiated the WhatsApp order transfer. Please send the message to Twanette to reserve your bespoke shell artwork!"}
                    </p>
                  </div>

                  {/* Print-friendly Receipt Area */}
                  <div 
                    id="print-receipt-area" 
                    className="bg-brand-cream border border-brand-charcoal/10 rounded p-6 shadow-sm space-y-4 text-brand-charcoal text-xs"
                  >
                    {/* Brand header */}
                    <div className="text-center pb-4 border-b border-brand-charcoal/10">
                      <h4 className="font-serif italic text-xl font-bold tracking-wide">
                        Twanette's Shell Arts
                      </h4>
                      <p className="text-[9px] tracking-widest uppercase font-mono text-brand-charcoal/40 mt-1">
                        {currentLanguage === 'af' ? "Waar die see se skatte verander in tydlose kuns" : "Where the sea's treasures turn into timeless art"}
                      </p>
                    </div>

                    {/* Meta info block */}
                    <div className="grid grid-cols-2 gap-4 text-[11px] font-mono border-b border-brand-charcoal/5 pb-4">
                      <div className="space-y-1">
                        <div>
                          <span className="text-brand-charcoal/50 text-[10px] uppercase block">{currentLanguage === 'af' ? 'Bestelling No' : 'Order No'}:</span>
                          <span className="font-bold text-brand-charcoal">{orderId}</span>
                        </div>
                        <div>
                          <span className="text-brand-charcoal/50 text-[10px] uppercase block">{currentLanguage === 'af' ? 'Datum' : 'Date'}:</span>
                          <span>{new Date().toLocaleDateString()}</span>
                        </div>
                      </div>
                      <div className="space-y-1">
                        <div>
                          <span className="text-brand-charcoal/50 text-[10px] uppercase block">{currentLanguage === 'af' ? 'Kliënt' : 'Customer'}:</span>
                          <span className="font-sans font-medium text-brand-charcoal">{details.name}</span>
                        </div>
                        <div>
                          <span className="text-brand-charcoal/50 text-[10px] uppercase block">{currentLanguage === 'af' ? 'Foon' : 'Phone'}:</span>
                          <span>{details.phone}</span>
                        </div>
                      </div>
                    </div>

                    {/* Order details list */}
                    <div className="space-y-3 pb-3 border-b border-brand-charcoal/5">
                      <span className="text-[10px] tracking-wider uppercase text-brand-charcoal/50 font-semibold block font-mono">
                        {currentLanguage === 'af' ? 'Gekose Kunswerke' : 'Selected Artworks'}
                      </span>
                      <div className="space-y-2">
                        {snapshotCart.map((item, idx) => (
                          <div key={idx} className="flex justify-between items-start text-xs leading-tight">
                            <div>
                              <div className="font-serif italic font-medium">{item.product.title}</div>
                              <div className="text-[10px] text-brand-charcoal-light font-mono">
                                {currentLanguage === 'af' ? 'Grootte' : 'Size'}: {item.product.size} | {currentLanguage === 'af' ? 'Aantal' : 'Qty'}: {item.quantity}
                              </div>
                            </div>
                            <div className="font-mono text-brand-charcoal font-medium">
                              R {(item.product.price * item.quantity).toFixed(2)}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Delivery and Notes Info */}
                    <div className="space-y-2 text-[10px] border-b border-brand-charcoal/5 pb-4 leading-relaxed font-sans">
                      <div>
                        <strong className="font-mono text-[9px] uppercase tracking-wider text-brand-charcoal/50 block mb-0.5">
                          {currentLanguage === 'af' ? 'Afleweringsmetode' : 'Delivery Method'}
                        </strong>
                        <span>
                          {currentLanguage === 'af'
                            ? `Afhaal by Hawekajuit-Ateljee, ${afTown} 🏡 (Gratis)`
                            : `Atelier Pick-Up, Harbour Cabin Studio (${enTown}) 🏡 (Complimentary)`
                          }
                        </span>
                      </div>
                      {details.customNotes && (
                        <div>
                          <strong className="font-mono text-[9px] uppercase tracking-wider text-brand-charcoal/50 block mb-0.5">
                            {currentLanguage === 'af' ? 'Spesiale Notas' : 'Bespoke Requests'}
                          </strong>
                          <span className="italic text-brand-charcoal-light font-sans">"{details.customNotes}"</span>
                        </div>
                      )}
                    </div>

                    {/* Total summary */}
                    <div className="font-mono text-xs space-y-1.5 pt-1">
                      <div className="flex justify-between text-brand-charcoal-light text-[11px]">
                        <span>{currentLanguage === 'af' ? 'Subtotaal:' : 'Subtotal:'}</span>
                        <span>R {snapshotSubtotal.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between text-brand-charcoal-light text-[11px]">
                        <span>{currentLanguage === 'af' ? 'Afhaalkoste:' : 'Atelier Pickup:'}</span>
                        <span className="uppercase text-[10px] text-emerald-700 font-bold">
                          {currentLanguage === 'af' ? 'Gratis' : 'Complimentary'}
                        </span>
                      </div>
                      <div className="flex justify-between font-bold text-brand-charcoal text-sm pt-2 border-t border-brand-charcoal/10">
                        <span>{currentLanguage === 'af' ? 'HOOF TOTAAL:' : 'GRAND TOTAL:'}</span>
                        <span className="font-mono text-brand-gold">R {snapshotTotal.toFixed(2)}</span>
                      </div>
                    </div>

                    {/* Fine print footnote */}
                    <div className="text-center pt-4 border-t border-dashed border-brand-charcoal/10">
                      <p className="text-[10px] text-brand-charcoal-light font-serif italic">
                        {currentLanguage === 'af'
                          ? "Dankie dat u volhoubare, stadig-gemaakte skulpkuns ondersteun."
                          : "Thank you for supporting sustainable, slow-made coastal art."}
                      </p>
                      <p className="text-[8px] tracking-widest text-brand-charcoal/30 font-mono uppercase mt-1">
                        {enTown}, South Africa
                      </p>
                    </div>
                  </div>

                  {/* Receipt Action Buttons */}
                  <div className="pt-3 flex space-x-3.5 font-mono select-none no-print">
                    <button
                      type="button"
                      onClick={() => {
                        setIsSuccess(false);
                        onClose();
                      }}
                      className="flex-1 py-3 text-[10px] uppercase font-bold tracking-widest bg-brand-cream border border-brand-charcoal/15 text-brand-charcoal rounded hover:bg-brand-cream-dark transition-all duration-300"
                    >
                      {currentLanguage === 'af' ? 'Sluit Venster' : 'Close window'}
                    </button>
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="flex-1 py-3 text-[11px] uppercase font-bold tracking-widest bg-brand-charcoal hover:bg-brand-charcoal-light text-brand-cream rounded flex items-center justify-center space-x-2 transition-all duration-300 shadow-xl shadow-brand-charcoal/10"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      <span>{currentLanguage === 'af' ? 'Druk Kwitansie' : 'Print Receipt'}</span>
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleCheckoutSubmit} className="space-y-5 text-brand-charcoal text-xs">
                  
                  {/* Delivery Selection Tab buttons */}
                  <div className="bg-brand-cream border border-brand-charcoal/5 rounded p-4 text-center select-none font-mono">
                    <div className="flex items-center justify-center space-x-2 text-[#B28A55] font-bold text-[11px] uppercase tracking-widest mb-1">
                      <Store className="w-4 h-4 text-[#B28A55]" />
                      <span>{currentLanguage === 'af' ? 'Slegs Ateljee-afhaal' : 'Atelier Pick-Up Only'}</span>
                    </div>
                    <p className="text-[10px] text-brand-charcoal-light leading-relaxed font-sans normal-case">
                      {currentLanguage === 'af' 
                        ? `Kunswerke kan by Twanette se hawekajuit-ateljee by ${afTown} afgehaal word.`
                        : `Sustainably assembled shell products can be picked up from Twanette's harbor cabin studio in ${enTown}.`}
                    </p>
                  </div>

                  {/* Customer Inputs */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] tracking-wider uppercase text-brand-charcoal/60 font-semibold mb-1 font-mono">
                        {currentLanguage === 'af' ? 'Ontvanger-Naam' : 'Recipient Name'}
                      </label>
                      <input
                        type="text"
                        value={details.name}
                        onChange={(e) => setDetails((prev) => ({ ...prev, name: e.target.value }))}
                        required
                        placeholder={currentLanguage === 'af' ? 'jou volle naam' : 'your full name'}
                        className="w-full py-2 px-3 bg-brand-cream border border-brand-charcoal/10 rounded focus:outline-none focus:border-brand-gold text-brand-charcoal font-medium"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] tracking-wider uppercase text-brand-charcoal/60 font-semibold mb-1 font-mono">
                        {currentLanguage === 'af' ? 'Kontak-Telefoon' : 'Contact Phone'}
                      </label>
                      <input
                        type="tel"
                        value={details.phone}
                        maxLength={15}
                        onChange={(e) => setDetails((prev) => ({ ...prev, phone: e.target.value.replace(/[^\d]/g, '').slice(0, 15) }))}
                        required
                        placeholder="e.g. 27780557638"
                        className="w-full py-2 px-3 bg-brand-cream border border-brand-charcoal/10 rounded focus:outline-none focus:border-brand-gold text-brand-charcoal font-medium font-mono"
                      />
                    </div>
                  </div>

                  {/* Bespoke Customs Notes */}
                  <div className="space-y-1">
                    <label className="block text-[10px] tracking-wider uppercase text-brand-charcoal/60 font-semibold mb-1 font-mono">
                      {currentLanguage === 'af' ? 'Spesiale Skulp-aanpassings / Geskenk-boodskappe' : 'Bespoke Shell Customization Requests / Gift details'}
                    </label>
                    <textarea
                      value={details.customNotes}
                      onChange={(e) => setDetails((prev) => ({ ...prev, customNotes: e.target.value }))}
                      placeholder={currentLanguage === 'af' 
                        ? "bv. 'Verkies skulpe met ryk pers kleure' of 'Skryf 'n handgeskrewe kaartjie vir ma se verjaarsdag'"
                        : "e.g. 'Highly prefer shells with rich violet iridescence' or 'Write a hand-penned card saying Happy Birthday Mom'"}
                      rows={2.5}
                      className="w-full py-2 px-3 bg-brand-cream border border-brand-charcoal/10 rounded focus:outline-none focus:border-brand-gold text-brand-charcoal leading-relaxed font-sans normal-case tracking-normal"
                    />
                  </div>

                  {/* Small Summary list before submit */}
                  <div className="bg-brand-cream border border-brand-charcoal/5 rounded p-4 font-mono select-none space-y-1">
                    <span className="text-[9px] tracking-wider uppercase text-brand-charcoal/40 block mb-1">
                      {currentLanguage === 'af' ? 'Mandjie Snelkontrole' : 'Basket Quick-Check'}
                    </span>
                    <div className="text-[11px] leading-relaxed text-brand-charcoal-light space-y-0.5">
                      {cart.map((item, idx) => (
                        <div key={idx} className="flex justify-between">
                          <span>{item.quantity} x {item.product.title}</span>
                          <span>R {(item.product.price * item.quantity).toFixed(2)}</span>
                        </div>
                      ))}
                      <div className="border-t border-brand-charcoal/5 mt-2 pt-1.5 flex justify-between font-bold text-brand-charcoal text-xs">
                        <span>{currentLanguage === 'af' ? 'Totaal (Ateljee-afhaal ingesluit):' : 'Total (Atelier Pick-Up included):'}</span>
                        <span>R {total.toFixed(2)}</span>
                      </div>
                    </div>
                  </div>

                  {/* Submission and Close buttons */}
                  <div className="pt-3 flex space-x-3.5 font-mono select-none">
                    <button
                      type="button"
                      onClick={onClose}
                      className="flex-1 py-3 text-[10px] uppercase font-bold tracking-widest bg-brand-cream border border-brand-charcoal/15 text-brand-charcoal-light rounded hover:bg-brand-cream-dark transition-all duration-300"
                    >
                      {currentLanguage === 'af' ? 'Verstel Bestelling' : 'Refine order'}
                    </button>
                    <button
                      type="submit"
                      className="flex-1 py-3 text-[11px] uppercase font-bold tracking-widest bg-brand-charcoal hover:bg-brand-charcoal-light text-brand-cream rounded flex items-center justify-center space-x-2 transition-all duration-300 shadow-xl shadow-brand-charcoal/10"
                      id="confirm-checkout-btn"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>{currentLanguage === 'af' ? 'Bevestig & Stuur' : 'Confirm & Send'}</span>
                    </button>
                  </div>

                </form>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
