import { motion } from 'motion/react';
import { Mail, MapPin, Clock, Compass, HelpCircle, Star, Grid } from 'lucide-react';
import { CustomSection } from '../types';

interface CustomSectionsViewProps {
  customSections: CustomSection[];
  currentLanguage: 'af' | 'en';
}

export default function CustomSectionsView({ customSections, currentLanguage }: CustomSectionsViewProps) {
  const activeSections = customSections?.filter((s) => s.active) || [];
  const isAf = currentLanguage === 'af';

  if (activeSections.length === 0) return null;

  return (
    <>
      {activeSections.map((section, idx) => {
        let parsedContent: any = {};
        try {
          parsedContent = JSON.parse(section.contentJson);
        } catch (e) {
          console.error('Failed to parse section json for:', section.id, e);
        }

        return (
          <section
            key={section.id}
            id={`custom-section-${section.id}`}
            className="py-24 px-6 md:px-12 bg-brand-cream/95 backdrop-blur-[4px] border-t border-brand-charcoal/5 relative z-10 font-sans"
          >
            <div className="max-w-7xl mx-auto">
              
              {/* Common Section Header */}
              <motion.div
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: false, amount: 0.15 }}
                transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
                className="mb-14 text-left"
              >
                <div className="flex items-center space-x-2 text-[10px] tracking-[0.3em] uppercase text-brand-gold font-mono mb-2 font-semibold">
                  <Compass className="w-3.5 h-3.5" />
                  <span>{section.subtitle || 'Custom Atelier Addition'}</span>
                </div>
                <h2 className="font-serif italic text-4xl md:text-5xl lg:text-6xl text-brand-charcoal leading-tight">
                  {section.title}
                </h2>
              </motion.div>

              {/* Conditional Content by Type */}
              {section.contentType === 'text' && (
                <motion.div
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: false, amount: 0.15 }}
                  transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
                  className="max-w-4xl space-y-6 text-brand-charcoal-light text-sm md:text-base leading-relaxed"
                >
                  {parsedContent.quote && (
                    <blockquote className="bg-brand-cream-dark border-l-4 border-brand-gold p-6 rounded italic font-serif text-brand-charcoal text-lg md:text-xl my-4">
                      "{parsedContent.quote}"
                    </blockquote>
                  )}
                  {parsedContent.body && (
                    <div className="whitespace-pre-line space-y-4">
                      {parsedContent.body.split('\n').map((paragraph: string, pIdx: number) => (
                        <p key={pIdx}>{paragraph}</p>
                      ))}
                    </div>
                  )}
                </motion.div>
              )}

              {section.contentType === 'contact' && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
                  <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: false, amount: 0.15 }}
                    transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
                    className="p-8 bg-brand-cream-dark/50 border border-brand-charcoal/5 rounded-lg space-y-6"
                  >
                    <div className="space-y-2">
                      <h4 className="font-serif italic text-2xl text-brand-charcoal">Studio Details</h4>
                      <p className="text-xs text-brand-charcoal-light leading-relaxed">
                        {parsedContent.studioDescription || parsedContent.description || 'Our seaside studio is tucked overlooking the boathouse pier, where each creation is polished.'}
                      </p>
                    </div>

                    {parsedContent.address && (
                      <div className="flex items-start space-x-3 text-xs">
                        <MapPin className="w-4 h-4 text-brand-gold mt-0.5 shrink-0" />
                        <div>
                          <strong className="block text-brand-charcoal font-mono uppercase text-[10px] tracking-widest mb-0.5">{isAf ? 'Ateljee-ligging' : 'Atelier Location'}</strong>
                          <span className="text-brand-charcoal-light">{parsedContent.address}</span>
                          {parsedContent.coordinates && (
                            <span className="block text-[11px] text-[#B28A55] mt-1 font-sans">
                              {parsedContent.coordinates}
                            </span>
                          )}
                        </div>
                      </div>
                    )}

                    {parsedContent.hours && (
                      <div className="flex items-start space-x-3 text-xs">
                        <Clock className="w-4 h-4 text-brand-gold mt-0.5 shrink-0" />
                        <div className="w-full">
                          <strong className="block text-brand-charcoal font-mono uppercase text-[10px] tracking-widest mb-1">{isAf ? 'Afhaaltye' : 'Collection Timings'}</strong>
                          <div className="space-y-1.5">
                            {Array.isArray(parsedContent.hours) ? (
                              parsedContent.hours.map((h: any, idx: number) => (
                                <div key={idx} className="flex justify-between items-center border-b border-brand-charcoal/5 pb-1">
                                  <span className="text-brand-charcoal-light">{h.days}</span>
                                  <span className="font-mono font-bold text-brand-charcoal text-[11px]">{h.time}</span>
                                </div>
                              ))
                            ) : (
                              <span className="text-brand-charcoal-light">{parsedContent.hours}</span>
                            )}
                          </div>
                        </div>
                      </div>
                    )}
                  </motion.div>

                  <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: false, amount: 0.15 }}
                    transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1], delay: 0.1 }}
                    className="space-y-6"
                  >
                    <h4 className="font-serif italic text-2xl text-brand-charcoal">{isAf ? 'Ateljee-versamelingsgids' : 'Atelier Collection Guard'}</h4>
                    <p className="text-xs text-brand-charcoal-light leading-relaxed">
                      {isAf 
                        ? 'Om die rustige atmosfeer van ons hawe te bewaar, moet alle afhalings vooraf gekoördineer word. Ons laat nie onverwagte besoeke toe nie; Twanette verpak elke skulp eers nadat dit veilig via bankoorplasing betaal is.'
                        : 'To preserve the quiet sanity of our harbor, all pickups must be coordinated in advance. We do not support spontaneous drop-ins; Twanette packages each shell strictly after checking out via secure bank wires.'}
                    </p>

                    {parsedContent.whatsappInstructions && (
                      <div className="bg-brand-gold/10 border-l-2 border-brand-gold p-5 rounded">
                        <p className="text-xs text-brand-charcoal font-serif italic leading-relaxed">
                          "{parsedContent.whatsappInstructions}"
                        </p>
                      </div>
                    )}

                    <div className="pt-2">
                      <button
                        onClick={() => {
                          const el = document.getElementById('featured-products');
                          if (el) el.scrollIntoView({ behavior: 'smooth' });
                        }}
                        className="py-3 px-6 bg-brand-charcoal text-brand-cream hover:bg-brand-charcoal-light transition-colors text-[11px] font-bold uppercase tracking-widest rounded font-mono"
                      >
                        {isAf ? 'Verken stadige skeppings' : 'Browse slow creations'}
                      </button>
                    </div>
                  </motion.div>
                </div>
              )}

              {section.contentType === 'faq' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
                  {Array.isArray(parsedContent.faqs) ? (
                    parsedContent.faqs.map((faq: any, fIdx: number) => (
                      <motion.div
                        initial={{ opacity: 0, y: 25 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: false, amount: 0.1 }}
                        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: fIdx * 0.08 }}
                        whileHover={{ y: -4, transition: { duration: 0.3 } }}
                        key={fIdx}
                        className="p-6 bg-brand-cream-dark/30 border border-brand-charcoal/5 rounded space-y-2.5 transition-shadow duration-300 hover:shadow-lg hover:shadow-brand-charcoal/2"
                      >
                        <div className="flex items-center space-x-2 text-brand-gold">
                          <HelpCircle className="w-4.5 h-4.5 text-brand-gold" />
                          <h4 className="font-serif italic font-semibold text-lg text-brand-charcoal">
                            {faq.question || 'Atelier Question'}
                          </h4>
                        </div>
                        <p className="text-xs text-brand-charcoal-light leading-relaxed pl-6">
                          {faq.answer || 'Provide response.'}
                        </p>
                      </motion.div>
                    ))
                  ) : (
                    <p className="text-xs text-[#888] italic">No FAQ cards provided.</p>
                  )}
                </div>
              )}

              {section.contentType === 'bento' && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {Array.isArray(parsedContent.cards) ? (
                    parsedContent.cards.map((card: any, cIdx: number) => (
                      <motion.div
                        initial={{ opacity: 0, y: 35 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: false, amount: 0.1 }}
                        transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1], delay: cIdx * 0.08 }}
                        whileHover={{ y: -5, transition: { duration: 0.3 } }}
                        key={cIdx}
                        className={`p-6 rounded-lg border border-brand-charcoal/5 flex flex-col justify-between ${
                          card.highlight
                            ? 'bg-brand-charcoal text-brand-cream md:col-span-2'
                            : 'bg-brand-cream-dark'
                        }`}
                        style={{ minHeight: '220px' }}
                      >
                        <div className="space-y-3">
                          <span className={`text-[10px] font-mono tracking-widest uppercase ${card.highlight ? 'text-brand-gold' : 'text-brand-charcoal/45'}`}>
                            {card.badge || 'Atelier Card'}
                          </span>
                          <h4 className={`font-serif italic text-2xl ${card.highlight ? 'text-brand-cream' : 'text-brand-charcoal'}`}>
                            {card.header || 'Key Highlight'}
                          </h4>
                          <p className={`text-xs leading-relaxed ${card.highlight ? 'text-brand-cream/80' : 'text-brand-charcoal-light'}`}>
                            {card.text || 'Explore raw elements.'}
                          </p>
                        </div>

                        {card.ctaText && (
                          <div className="pt-4 border-t border-brand-charcoal/5 mt-4">
                            <button
                              onClick={() => {
                                const target = card.ctaAnchor ? document.getElementById(card.ctaAnchor) : document.getElementById('featured-products');
                                if (target) target.scrollIntoView({ behavior: 'smooth' });
                              }}
                              className={`text-[10px] uppercase font-sans font-bold tracking-widest flex items-center space-x-1 hover:opacity-85 ${card.highlight ? 'text-brand-gold' : 'text-brand-charcoal'}`}
                            >
                              <span>{card.ctaText}</span>
                              <Compass className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )}
                      </motion.div>
                    ))
                  ) : (
                    <p className="text-xs text-brand-charcoal/40 italic">No bento cards provided.</p>
                  )}
                </div>
              )}

            </div>
          </section>
        );
      })}
    </>
  );
}
