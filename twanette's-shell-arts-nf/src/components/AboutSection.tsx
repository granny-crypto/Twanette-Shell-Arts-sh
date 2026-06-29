import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Anchor, Compass, Edit2 } from 'lucide-react';
import { ConchSketch } from './ShellDrawings';
import { isVideoUrl } from '../types';
import LoopingVideo from './LoopingVideo';
import SafeImage from './SafeImage';

interface AboutSectionProps {
  about: {
    tag: string;
    title: string;
    subtitle: string;
    pillars: Array<{ title: string; desc: string }>;
    imageUrl?: string;
    coordinates?: string;
    authorQuote?: string;
    cabinTag?: string;
    cabinTitle?: string;
    facebookUrl?: string;
  };
  pillarsStyle?: 'columns' | 'grid' | 'timeline';
  onUpdateCoordinates?: (newCoords: string) => void;
  currentLanguage?: 'af' | 'en';
}

export default function AboutSection({ 
  about, 
  pillarsStyle = 'columns', 
  onUpdateCoordinates,
  currentLanguage = 'af'
}: AboutSectionProps) {
  const [isUpdating, setIsUpdating] = useState(false);
  const [isLockedChallengeOpen, setIsLockedChallengeOpen] = useState(false);
  const [passwordInput, setPasswordInput] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [searchVal, setSearchVal] = useState(about.coordinates || '');

  useEffect(() => {
    setSearchVal(about.coordinates || '');
  }, [about.coordinates]);

  const handleUpdateMapClick = () => {
    const isSessionAdmin = typeof window !== 'undefined' && sessionStorage.getItem('atelier_admin_auth') === 'true';
    if (isSessionAdmin) {
      setIsUpdating(!isUpdating);
      setIsLockedChallengeOpen(false);
    } else {
      setIsLockedChallengeOpen(!isLockedChallengeOpen);
      setIsUpdating(false);
    }
  };

  const handleCheckPassword = () => {
    if (passwordInput === 'TwanetteShellArts2010') {
      if (typeof window !== 'undefined') {
        sessionStorage.setItem('atelier_admin_auth', 'true');
      }
      setIsLockedChallengeOpen(false);
      setIsUpdating(true);
      setPasswordError('');
      setPasswordInput('');
    } else {
      setPasswordError('Invalid Code');
    }
  };
  return (
    <section id="about" className="py-24 px-6 md:px-12 bg-brand-cream/95 backdrop-blur-[4px] relative z-10 border-t border-brand-charcoal/5 overflow-hidden">
      
      {/* Decorative Hand-drawn pencil sketch conch shell floating */}
      <motion.div 
        initial={{ opacity: 0, scale: 0.85, y: -20 }}
        whileInView={{ opacity: 0.6, scale: 1, y: 0 }}
        viewport={{ once: false, amount: 0.15 }}
        animate={{ 
          y: [0, -12, 0],
          rotate: [0, 3, 0]
        }}
        transition={{
          whileInView: { duration: 1.2 },
          animate: { repeat: Infinity, duration: 20, ease: "easeInOut" }
        }}
        className="absolute right-2 top-1/2 -translate-y-1/2 w-24 h-24 md:w-56 md:h-56 select-none pointer-events-none z-0"
      >
        <ConchSketch stroke="var(--color-brand-gold)" strokeWidth={1} opacity={1} />
      </motion.div>

      <div className="max-w-7xl mx-auto relative z-10">
        
        {/* Core Concept Split Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-16 items-center">
          
          {/* Left Column: Sketch/Illustration & Interactive Map */}
          <div className="lg:col-span-5 space-y-8 relative">
            <motion.div
              initial={{ opacity: 0, y: 50, rotate: -3 }}
              whileInView={{ opacity: 1, y: 0, rotate: 0 }}
              viewport={{ once: false, amount: 0.15 }}
              transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
              className="aspect-[3/4] max-w-sm mx-auto rounded-lg bg-brand-cream border border-brand-charcoal/10 shadow-2xl relative p-8 flex flex-col justify-between overflow-hidden animate-fade-in hover:shadow-brand-gold/10 transition-shadow duration-500"
            >
              {about.imageUrl ? (
                isVideoUrl(about.imageUrl) ? (
                  <LoopingVideo 
                    src={about.imageUrl} 
                    autoPlay
                    muted
                    playsInline
                    className="absolute inset-0 w-full h-full object-cover z-0"
                  />
                ) : (
                  <SafeImage 
                    src={about.imageUrl} 
                    alt="Atelier Heritage" 
                    className="absolute inset-0 w-full h-full object-cover z-0"
                    referrerPolicy="no-referrer"
                  />
                )
              ) : (
                /* Abstract compass lines background */
                <div className="absolute inset-0 opacity-[0.03] flex items-center justify-center">
                  <Compass className="w-64 h-64 animate-spin" style={{ animationDuration: '40s' }} />
                </div>
              )}

              <div className="space-y-4 relative z-10 bg-brand-cream/80 backdrop-blur-sm p-4 rounded border border-brand-charcoal/5">
                <div className="inline-flex py-1 px-2.5 rounded bg-brand-cream-dark border border-brand-charcoal/5 font-mono text-[9px] tracking-widest uppercase text-brand-gold">
                  {about.cabinTag || (currentLanguage === 'af' ? 'Ons Ateljee-Blouprent' : 'Our Atelier Blueprint')}
                </div>
                <h4 className="font-serif italic text-2xl text-brand-charcoal font-semibold leading-tight">
                  {about.cabinTitle || (currentLanguage === 'af' ? 'Twanette se Hawekajuit' : "Twanette's Harbor Cabin")}
                </h4>
                <p className="text-xs text-[#555] leading-relaxed font-sans normal-case tracking-normal">
                  {about.authorQuote || (currentLanguage === 'af' 
                    ? 'Ons klein kus-werkswinkel is geleë op die sonnige Suid-Afrikaanse kus. Hier ondergaan duisende handversamelde gety-skulpe ontstouting, organiese skrop-reiniging en handgemaakte diamant-punt politoer-afwerking.'
                    : 'Our boutique shoreline workspace is nestled on the sunny South African coast. Here, thousands of hand-collected tidal seashells undergo desalination, organic scrubbing, and manual diamond-tip polishing.')}
                </p>
              </div>

              {/* Ocean Sketch Simulation of concentric shell lines */}
              <div className="relative h-28 flex items-end justify-between border-t border-brand-charcoal/5 pt-4 z-10 bg-brand-cream/80 backdrop-blur-sm px-4 rounded-b border border-brand-charcoal/5">
                <div className="space-y-1">
                  <span className="block text-[8px] font-mono tracking-widest text-[#B28A55] uppercase">
                    {currentLanguage === 'af' ? 'Ateljee Ligging' : 'Atelier Location'}
                  </span>
                  <span className="block text-[11px] font-sans text-brand-charcoal/80 leading-tight max-w-[220px]">{about.coordinates || '15 Beach Boulevard, Jeffreys Bay, 6330'}</span>
                </div>
                
                <div className="flex space-x-1.5 items-end h-8">
                  {/* Visual frequency bars representing wave heights */}
                  <div className="w-1 bg-brand-gold h-full rounded-full" />
                  <div className="w-1 bg-brand-gold h-1/2 rounded-full" />
                  <div className="w-1 bg-brand-gold h-3/4 rounded-full" />
                  <div className="w-1 bg-brand-gold h-1/3 rounded-full" />
                </div>
              </div>
            </motion.div>

            {/* Interactive Monochrome Map Component */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: false, amount: 0.15 }}
              transition={{ duration: 1.0, ease: [0.16, 1, 0.3, 1], delay: 0.15 }}
              className="max-w-sm mx-auto w-full bg-brand-cream border border-brand-charcoal/10 rounded-lg p-5 shadow-2xl space-y-3.5 hover:shadow-brand-gold/10 transition-shadow duration-500 relative z-10"
            >
              <div className="flex items-center justify-between border-b border-brand-charcoal/5 pb-2">
                <div className="space-y-1.5 flex-grow">
                  <div className="flex items-center space-x-2">
                    <span className="block text-[8px] font-mono tracking-widest text-[#BC9060] uppercase">
                      {currentLanguage === 'af' ? 'Ateljee-Ligging' : 'Atelier Location'}
                    </span>
                    <button 
                      onClick={handleUpdateMapClick}
                      type="button"
                      className="text-[8px] font-mono uppercase bg-brand-charcoal/5 hover:bg-brand-charcoal hover:text-[#FAF7F2] text-brand-charcoal px-1.5 py-0.5 rounded transition-all duration-200 flex items-center space-x-1"
                      title={currentLanguage === 'af' ? 'Opdateer ligging' : 'Update location'}
                    >
                      <Edit2 className="w-1.5 h-1.5" />
                      <span>{currentLanguage === 'af' ? 'Opdateer Ligging' : 'Update Location'}</span>
                    </button>
                  </div>
                  <span className="block text-[11px] font-serif italic text-brand-charcoal leading-tight truncate max-w-[280px]">
                    {about.coordinates || '15 Beach Boulevard, Jeffreys Bay, 6330'}
                  </span>
                </div>
                <div className="w-1.5 h-1.5 rounded-full bg-brand-gold animate-pulse shadow-sm shrink-0" />
              </div>

              {/* Secure Admin Authorization Passcode Input Form */}
              {isLockedChallengeOpen && (
                <div className="bg-brand-cream-dark/40 border border-brand-charcoal/5 p-3 rounded-lg space-y-2.5 transition-all duration-300">
                  <div className="flex items-center justify-between">
                    <label className="block text-[8px] font-mono tracking-wider text-brand-charcoal-light uppercase">
                      {currentLanguage === 'af' ? 'Admin Wagwoord Vereis:' : 'Admin Password Required:'}
                    </label>
                    {passwordError && (
                      <span className="text-[8px] font-mono text-red-500 uppercase font-bold animate-shake">
                        {currentLanguage === 'af' ? 'Ongeldige Kode' : 'Invalid Code'}
                      </span>
                    )}
                  </div>
                  <div className="flex flex-col space-y-2">
                    <input 
                      type="password"
                      className="w-full bg-[#FAF7F2] border border-brand-charcoal/15 rounded px-2.5 py-1 text-xs text-brand-charcoal focus:outline-none focus:border-brand-gold font-sans placeholder-brand-charcoal/40"
                      placeholder={currentLanguage === 'af' ? 'Sleutel Twanette se wagwoord in' : "Enter Twanette's active password"}
                      value={passwordInput}
                      onChange={(e) => {
                        setPasswordInput(e.target.value);
                        setPasswordError('');
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          handleCheckPassword();
                        }
                      }}
                      autoFocus
                    />
                    <div className="flex justify-end space-x-2">
                      <button 
                        onClick={() => {
                          setIsLockedChallengeOpen(false);
                          setPasswordInput('');
                          setPasswordError('');
                        }}
                        type="button"
                        className="border border-brand-charcoal/20 hover:bg-brand-charcoal/5 text-brand-charcoal text-[9px] font-mono tracking-wide uppercase px-2 py-1 rounded transition-colors duration-200"
                      >
                        {currentLanguage === 'af' ? 'Kanselleer' : 'Cancel'}
                      </button>
                      <button 
                        onClick={handleCheckPassword}
                        type="button"
                        className="bg-brand-charcoal hover:bg-brand-gold text-[#FAF7F2] text-[9px] font-mono tracking-wide uppercase px-3 py-1 rounded transition-colors duration-200"
                      >
                        {currentLanguage === 'af' ? 'Ontsluit' : 'Unlock'}
                      </button>
                    </div>
                  </div>
                  <p className="text-[8px] leading-relaxed text-brand-charcoal-light font-mono italic">
                    {currentLanguage === 'af'
                      ? 'Let wel: Slegs gemagtigde administrateurs kan die ateljee verskuif om stil-stil stilering te bewaar.'
                      : 'Note: To preserve site styling parameters, only authorized administrators may move the atelier.'}
                  </p>
                </div>
              )}

              {isUpdating && (
                <div className="bg-brand-cream-dark/40 border border-brand-charcoal/5 p-3 rounded-lg space-y-2.5 transition-all duration-300">
                  <label className="block text-[8px] font-mono tracking-wider text-brand-charcoal-light uppercase">
                    {currentLanguage === 'af' ? 'Voer koördinate of dorpsnaam in:' : 'Enter Coordinates (-33.0153, 17.9405) or Town Name:'}
                  </label>
                  <div className="flex flex-col space-y-2">
                    <input 
                      type="text"
                      className="w-full bg-[#FAF7F2] border border-brand-charcoal/15 rounded px-2.5 py-1 text-xs text-brand-charcoal focus:outline-none focus:border-brand-gold font-sans placeholder-brand-charcoal/40"
                      placeholder="e.g. -33.0153, 17.9405 or Saldanha Bay"
                      value={searchVal}
                      onChange={(e) => setSearchVal(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          onUpdateCoordinates?.(searchVal);
                          setIsUpdating(false);
                        }
                      }}
                    />
                    <div className="flex justify-end space-x-2">
                      <button 
                        onClick={() => {
                          setSearchVal(about.coordinates || '');
                          setIsUpdating(false);
                        }}
                        type="button"
                        className="border border-brand-charcoal/20 hover:bg-brand-charcoal/5 text-brand-charcoal text-[9px] font-mono tracking-wide uppercase px-2 py-1 rounded transition-colors duration-200"
                      >
                        {currentLanguage === 'af' ? 'Kanselleer' : 'Cancel'}
                      </button>
                      <button 
                        onClick={() => {
                          onUpdateCoordinates?.(searchVal);
                          setIsUpdating(false);
                        }}
                        type="button"
                        className="bg-brand-charcoal hover:bg-brand-gold text-[#FAF7F2] text-[9px] font-mono tracking-wide uppercase px-3 py-1 rounded transition-colors duration-200"
                      >
                        {currentLanguage === 'af' ? 'Opdateer Ligging' : 'Update Location'}
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Decorative Location Display Card */}
              <div className="hidden md:flex h-[210px] rounded-lg bg-brand-cream-dark/25 border border-brand-charcoal/5 relative overflow-hidden flex-col justify-between p-6 select-none group">
                {/* Decorative background element: elegant slow spinning compass */}
                <div className="absolute -right-8 -bottom-8 text-brand-charcoal/[0.03] transition-transform duration-1000 group-hover:rotate-12 pointer-events-none">
                  <Compass className="w-40 h-40 stroke-[0.5]" />
                </div>
                
                {/* Top metadata */}
                <div className="flex items-center space-x-2 text-[9px] font-mono tracking-widest text-brand-gold uppercase">
                  <Compass className="w-3.5 h-3.5 text-[#BC9060] animate-spin" style={{ animationDuration: '20s' }} />
                  <span>{currentLanguage === 'af' ? 'Geverifieerde Koördinate' : 'Verified Coordinates'}</span>
                </div>

                {/* Main Address display */}
                <div className="my-auto z-10">
                  <p className="font-serif italic text-base md:text-lg text-brand-charcoal leading-relaxed max-w-[280px]">
                    {about.coordinates || '15 Beach Boulevard, Jeffreys Bay, 6330'}
                  </p>
                </div>

                {/* Bottom decorative coordinates / branding lines */}
                <div className="border-t border-brand-charcoal/5 pt-2 flex items-center justify-between text-[9px] font-mono text-brand-charcoal-light uppercase tracking-widest z-10">
                  <span>{currentLanguage === 'af' ? 'SA KUSLYS' : 'SA COASTLINE'}</span>
                  <span>{currentLanguage === 'af' ? 'GELISENSIEERDE ATELJEE' : 'LICENSED ATELIER'}</span>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Right Column: Narrative philosophy */}
          <motion.div 
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: false, amount: 0.15 }}
            transition={{ duration: 1.0, ease: [0.16, 1, 0.3, 1], delay: 0.1 }}
            className="lg:col-span-7 space-y-12"
          >
            
            <div className="space-y-6">
              <div className="flex items-center space-x-2 text-[10px] tracking-[0.25em] uppercase text-brand-gold font-bold font-mono">
                <Anchor className="w-3.5 h-3.5" />
                <span>{about.tag}</span>
              </div>
              
              <h3 className="font-serif italic text-2.5xl md:text-4xl lg:text-[40px] leading-tight text-brand-charcoal font-normal">
                "{about.title}"
              </h3>
              
              <p className="text-brand-charcoal-light text-sm md:text-base leading-relaxed font-sans font-light normal-case">
                {about.subtitle}
              </p>
            </div>

            {/* Dynamic Pillars Layout Selection */}
            {pillarsStyle === 'columns' && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-4 text-brand-charcoal">
                {about.pillars?.map((pillar, idx) => (
                  <motion.div 
                    key={idx}
                    initial={{ opacity: 0, y: 25 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: false, amount: 0.05 }}
                    transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: 0.08 * idx }}
                    className="space-y-2 border-l border-brand-charcoal/10 pl-4 py-1 hover:border-brand-gold transition-colors duration-300"
                  >
                    <h5 className="font-serif italic text-lg font-semibold">{pillar.title}</h5>
                    <p className="text-xs text-brand-charcoal-light leading-relaxed">
                      {pillar.desc}
                    </p>
                  </motion.div>
                ))}
              </div>
            )}

            {pillarsStyle === 'grid' && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 text-brand-charcoal">
                {about.pillars?.map((pillar, idx) => (
                  <motion.div 
                    key={idx}
                    initial={{ opacity: 0, scale: 0.96 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: false, amount: 0.05 }}
                    transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1], delay: 0.06 * idx }}
                    className="bg-brand-cream border border-brand-charcoal/10 rounded-lg p-5 shadow-sm hover:shadow-md hover:border-brand-gold transition-all duration-300 flex flex-col justify-between"
                  >
                    <div className="space-y-2">
                      <h5 className="font-serif italic text-lg font-semibold text-brand-charcoal">{pillar.title}</h5>
                      <p className="text-xs text-brand-charcoal-light leading-relaxed">
                        {pillar.desc}
                      </p>
                    </div>
                    <div className="mt-4 text-[9px] font-mono uppercase tracking-[0.2em] text-brand-gold text-right">
                      Blueprint Pillar
                    </div>
                  </motion.div>
                ))}
              </div>
            )}

            {pillarsStyle === 'timeline' && (
              <div className="space-y-6 pt-4 text-brand-charcoal max-w-xl">
                {about.pillars?.map((pillar, idx) => (
                  <motion.div 
                    key={idx}
                    initial={{ opacity: 0, x: -15 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: false, amount: 0.05 }}
                    transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: 0.08 * idx }}
                    className="flex space-x-5 items-start border-l border-brand-charcoal/15 pl-6 relative py-2 hover:border-brand-gold transition-all duration-300"
                  >
                    <div className="absolute -left-[11px] top-2.5 w-5 h-5 rounded-full bg-brand-cream border border-brand-charcoal flex items-center justify-center font-mono text-[9px] font-bold text-brand-gold">
                      {idx + 1}
                    </div>
                    <div>
                      <h5 className="font-serif italic text-[17px] font-semibold">{pillar.title}</h5>
                      <p className="text-xs text-brand-charcoal-light leading-relaxed mt-1">
                        {pillar.desc}
                      </p>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}

          </motion.div>

        </div>

      </div>
    </section>
  );
}
