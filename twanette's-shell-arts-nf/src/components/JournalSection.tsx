import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { BookOpen, Calendar, Clock, X, ChevronRight } from 'lucide-react';
import { Story } from '../types';
import { WhelkSketch } from './ShellDrawings';

interface JournalSectionProps {
  essays: Story[];
  displayStyle?: 'grid' | 'list' | 'cozy-slider';
  currentLanguage?: 'af' | 'en';
}

export default function JournalSection({ essays, displayStyle = 'grid', currentLanguage = 'af' }: JournalSectionProps) {
  const [activeStory, setActiveStory] = useState<Story | null>(null);

  return (
    <section id="journal" className="py-24 px-6 md:px-12 bg-brand-cream/95 backdrop-blur-[4px] relative z-10 border-t border-brand-charcoal/5">
      {/* Absolute background hand-drawn pencil outline whelk shell */}
      <motion.div 
        initial={{ opacity: 0, scale: 0.9, y: 15 }}
        whileInView={{ opacity: 0.5, scale: 1, y: 0 }}
        viewport={{ once: false, amount: 0.15 }}
        animate={{ 
          y: [0, 8, 0],
          rotate: [0, -2, 0]
        }}
        transition={{
          whileInView: { duration: 1.2 },
          animate: { repeat: Infinity, duration: 18, ease: "easeInOut" }
        }}
        className="absolute right-2 top-1/3 w-20 h-20 md:w-52 md:h-52 select-none pointer-events-none z-0"
      >
        <WhelkSketch stroke="var(--color-brand-gold)" strokeWidth={1} opacity={1} />
      </motion.div>

      <div className="max-w-7xl mx-auto relative z-10">
        
        {/* Header */}
        <motion.div 
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, amount: 0.15 }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-4"
        >
          <div>
            <div className="flex items-center space-x-2 text-[10px] tracking-[0.3em] uppercase text-brand-gold font-mono-bold mb-2 font-mono">
              <BookOpen className="w-3.5 h-3.5 animate-pulse" />
              <span>
                {currentLanguage === 'af' ? 'Stadige Lees & Gedagtes' : 'Slow Reading & Thoughts'}
              </span>
            </div>
            <h2 className="font-serif italic text-4xl md:text-5xl lg:text-6xl text-brand-charcoal leading-none">
              {currentLanguage === 'af' ? 'Oseaan Joernaal' : 'Ocean Journal'}
            </h2>
          </div>
          
          <div className="text-[12px] tracking-widest uppercase text-brand-charcoal/45 font-mono">
            {currentLanguage === 'af' 
              ? `Uitgawe No° IV • ${essays.length} ${essays.length === 1 ? 'Opstel' : 'Opstelle'}`
              : `Edition No° IV • ${essays.length} ${essays.length === 1 ? 'Essay' : 'Essays'}`
            }
          </div>
        </motion.div>

        {/* Stories List Layout Selection */}
        {displayStyle === 'grid' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6 md:gap-8">
            {essays.map((story, i) => (
              <motion.div
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: false, amount: 0.15 }}
                transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1], delay: i * 0.12 }}
                whileHover={{ y: -5, borderColor: "rgba(197, 160, 89, 0.4)", transition: { duration: 0.3 } }}
                key={i}
                className="group flex flex-col justify-between h-full bg-brand-cream-dark/40 border border-brand-charcoal/5 rounded p-6 hover:bg-[#FAF7F2] hover:shadow-xl hover:shadow-brand-charcoal/1 transition-all duration-350"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between text-[9px] font-mono tracking-widest uppercase text-brand-gold">
                    <span>{story.tag}</span>
                    <span className="flex items-center space-x-1 opacity-70">
                      <Clock className="w-3 h-3" />
                      <span>{story.readTime}</span>
                    </span>
                  </div>

                  <h3 className="font-serif italic text-2xl text-brand-charcoal group-hover:text-brand-gold transition-colors duration-300 leading-snug">
                    {story.title}
                  </h3>

                  <p className="text-xs text-brand-charcoal-light leading-relaxed font-sans font-light normal-case font-extralight text-justify">
                    {story.summary}
                  </p>
                </div>

                <div className="border-t border-brand-charcoal/5 pt-4 mt-6">
                  <button
                    onClick={() => setActiveStory(story)}
                    className="text-[10px] font-bold tracking-[0.25em] uppercase text-brand-charcoal flex items-center space-x-1 hover:text-brand-gold transition-colors font-mono"
                    id={`read-story-${i}`}
                  >
                    <span>Read Article</span>
                    <ChevronRight className="w-3 h-3 transform group-hover:translate-x-0.5 transition-transform" />
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {displayStyle === 'list' && (
          <div className="space-y-6 max-w-4xl mx-auto">
            {essays.map((story, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -10 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: false, amount: 0.1 }}
                transition={{ duration: 0.7, delay: i * 0.1 }}
                className="group flex flex-col md:flex-row md:items-center justify-between border-b border-brand-charcoal/10 pb-6 hover:border-brand-gold transition-all duration-300"
              >
                <div className="space-y-2 md:max-w-2xl">
                  <div className="flex items-center space-x-4 text-[9px] font-mono tracking-widest uppercase text-brand-gold">
                    <span>{story.tag}</span>
                    <span className="opacity-50">• {story.readTime}</span>
                  </div>
                  <h3 className="font-serif italic text-2xl text-brand-charcoal group-hover:text-brand-gold transition-colors duration-300 leading-tight">
                    {story.title}
                  </h3>
                  <p className="text-xs text-brand-charcoal-light leading-relaxed font-sans font-light">
                    {story.summary}
                  </p>
                </div>
                <div className="mt-4 md:mt-0 flex shrink-0">
                  <button 
                    onClick={() => setActiveStory(story)} 
                    className="text-[10px] font-bold tracking-[0.2em] uppercase text-brand-charcoal border border-brand-charcoal/20 px-5 py-2.5 rounded hover:bg-brand-charcoal hover:shadow-lg hover:text-brand-cream hover:border-brand-charcoal transition-all duration-300 font-mono"
                  >
                    Read Block
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {displayStyle === 'cozy-slider' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto">
            {essays.map((story, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, scale: 0.98 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: false, amount: 0.1 }}
                transition={{ duration: 0.8, delay: i * 0.12 }}
                className="group flex flex-col justify-between p-7 rounded bg-gradient-to-[#faf7f2] border-l-4 border-brand-gold bg-[#FFF] border border-brand-charcoal/5 shadow-md hover:shadow-xl transition-all duration-300"
              >
                <div className="space-y-3">
                  <div className="bg-brand-gold/10 inline-block px-2.5 py-1 rounded text-[9px] font-mono tracking-widest uppercase text-brand-gold font-bold">
                    {story.tag}
                  </div>
                  <h3 className="font-serif italic text-2xl text-brand-charcoal group-hover:text-brand-gold transition-colors duration-300 leading-snug">
                    {story.title}
                  </h3>
                  <p className="text-xs text-brand-charcoal-light leading-relaxed font-sans font-light">
                    {story.summary}
                  </p>
                </div>
                <div className="mt-6 flex justify-between items-center border-t border-brand-charcoal/5 pt-4">
                  <span className="text-[10px] font-mono text-brand-charcoal-light/60 font-semibold">{story.readTime} read</span>
                  <button 
                    onClick={() => setActiveStory(story)} 
                    className="text-[10px] font-bold tracking-[0.2em] font-mono uppercase text-brand-charcoal hover:text-brand-gold transition-colors flex items-center space-x-1"
                  >
                    <span>Uncover</span>
                    <ChevronRight className="w-3.5 h-3.5 transform group-hover:translate-x-0.5 transition-transform" />
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {/* Story Reading Modal Drawer Overlay */}
        <AnimatePresence>
          {activeStory && (
            <div className="fixed inset-0 z-50 flex justify-end">
              {/* Abs Backdrop */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setActiveStory(null)}
                className="absolute inset-0 bg-brand-charcoal/40 backdrop-blur-sm"
              />

              {/* Drawer Container */}
              <motion.div
                initial={{ x: '100%' }}
                animate={{ x: 0 }}
                exit={{ x: '100%' }}
                transition={{ type: 'spring', damping: 26, stiffness: 220 }}
                className="relative w-full max-w-xl h-full bg-[#FAF7F2] p-8 md:p-12 shadow-2xl border-l border-brand-charcoal/10 flex flex-col justify-between z-10 overflow-y-auto"
              >
                <div>
                  <div className="flex justify-between items-center border-b border-brand-charcoal/10 pb-6 mb-8">
                    <div className="flex items-center space-x-2 text-[10px] tracking-wider uppercase text-brand-gold font-bold font-mono">
                      <span>{activeStory.tag}</span>
                      <span>•</span>
                      <span>{activeStory.readTime}</span>
                    </div>
                    <button 
                      onClick={() => setActiveStory(null)}
                      className="p-1.5 rounded-full hover:bg-brand-cream-dark transition-colors text-brand-charcoal-light hover:text-brand-charcoal"
                      id="close-story-btn"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <article className="space-y-6">
                    <h1 className="font-serif italic text-3xl md:text-4xl lg:text-[40px] leading-tight text-brand-charcoal">
                      {activeStory.title}
                    </h1>

                    <div className="flex items-center space-x-2 text-[10px] font-mono uppercase tracking-widest text-brand-charcoal/40 pt-1">
                      <Calendar className="w-3.5 h-3.5" />
                      <span>June 16, 2026</span>
                      <span>•</span>
                      <span>Twanette Core Editorial team</span>
                    </div>

                     <div className="text-brand-charcoal-light leading-relaxed font-sans text-sm pr-2 space-y-4 pt-4 normal-case border-t border-brand-charcoal/5">
                      <p className="font-medium text-brand-charcoal font-serif italic text-lg leading-relaxed">
                        {activeStory.summary}
                      </p>
                      
                      {activeStory.content ? (
                        activeStory.content.split('\n').filter(p => p.trim() !== '').map((para, idx) => (
                          <p key={idx}>{para}</p>
                        ))
                      ) : (
                        <>
                          <p>
                            Our story begins with the gentle wash of early morning currents. Selecting each shell requires a sensitive eye, understanding which calcareous curvatures can guide delicate smoke rings or act as perfect containers for Australian beeswax. The process is entirely slow: we desalination-filter each piece in native rainwater over three full tidal moons.
                          </p>
                          
                          <p>
                            Once complete, the pieces are taken to Twanette's cliffside studio workshop where they are manually polished using sea salt blocks and sand slurry to strip away rough outer crusts while safeholding the deep pearl matrices underneath. Many are then leafed by hand using genuine 24k gold leaf or custom mounted onto hand-lathed cedar offcuts.
                          </p>

                          <div className="bg-brand-cream-dark/60 rounded p-5 my-6 border-l-2 border-brand-gold italic font-serif text-brand-charcoal/90">
                            "The shell is the only architectural bone forged by a creature purely from sea calcium. We merely clean the windows to let its internal fire shine."
                          </div>

                          <p>
                            Whether utilizing our Nautilus holder for morning incense rituals, or putting salt in our gilded Pacfic scallop plates on the dinner table, these products serve as deep quiet anchors, bringing the slow-living coastal breeze into our everyday modern home sanctuaries.
                          </p>
                        </>
                      )}
                    </div>
                  </article>
                </div>

                <div className="border-t border-brand-charcoal/10 pt-8 mt-12 flex justify-between items-center text-xs">
                  <span className="text-brand-charcoal-light font-sans normal-case italic">Enjoyed reading? All slow shell pieces are collectable via Atelier Pick-up in NSW.</span>
                  <button
                    onClick={() => setActiveStory(null)}
                    className="font-mono uppercase tracking-widest text-brand-charcoal hover:text-brand-gold font-bold"
                  >
                    Close Essay
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

      </div>
    </section>
  );
}
