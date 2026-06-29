import React from 'react';

interface SketchProps {
  className?: string;
  stroke?: string;
  strokeWidth?: number;
  opacity?: number;
}

export const ScallopSketch: React.FC<SketchProps> = ({
  className = '',
  stroke = 'var(--color-brand-gold)',
  strokeWidth = 1,
  opacity = 0.8
}) => (
  <svg
    viewBox="0 0 100 100"
    className={`${className} fill-none`}
    stroke={stroke}
    strokeWidth={strokeWidth}
    strokeLinecap="round"
    strokeLinejoin="round"
    style={{ opacity }}
  >
    {/* Outline */}
    <path d="M 50,88 C 42,80 10,75 10,44 C 10,21 34,10 50,10 C 66,10 90,21 90,44 C 90,75 58,80 50,88 Z" />
    {/* Ribs radiating from base */}
    <path d="M 50,88 C 45,66 22,22 22,12" />
    <path d="M 50,88 C 48,60 34,17 34,10" />
    <path d="M 50,88 C 50,55 50,15 50,10" />
    <path d="M 50,88 C 52,60 66,17 66,10" />
    <path d="M 50,88 C 55,66 78,22 78,12" />
    {/* Concentric growth lines near base */}
    <path d="M 38,78 C 43,76 57,76 62,78" />
    <path d="M 42,82 C 46,81 54,81 58,82" />
    <path d="M 32,71 C 39,68 61,68 68,71" strokeWidth={strokeWidth * 0.7} strokeDasharray="1 1.5" />
    {/* General texture lines */}
    <path d="M 12,42 C 28,30 72,30 88,42" strokeWidth={strokeWidth * 0.8} />
    <path d="M 16,56 C 29,48 71,48 84,56" strokeWidth={strokeWidth * 0.7} strokeDasharray="2 1.5" />
  </svg>
);

export const NautilusSketch: React.FC<SketchProps> = ({
  className = '',
  stroke = 'var(--color-brand-gold)',
  strokeWidth = 1,
  opacity = 0.8
}) => (
  <svg
    viewBox="0 0 100 100"
    className={`${className} fill-none`}
    stroke={stroke}
    strokeWidth={strokeWidth}
    strokeLinecap="round"
    strokeLinejoin="round"
    style={{ opacity }}
  >
    {/* Logarithmic spiral lines of Nautilus */}
    <path d="M 50,50 A 4,4 0 0,1 54,46 A 8,8 0 0,1 58,54 A 12,12 0 0,1 46,62 A 20,20 0 0,1 32,46 A 28,28 0 0,1 58,20 A 38,38 0 0,1 88,50 A 44,44 0 0,1 50,92 A 46,46 0 0,1 6,50 A 46,46 0 0,1 50,4" />
    {/* Internal chamber partitions */}
    <path d="M 50,50 L 51,47" />
    <path d="M 54,46 L 57,41" />
    <path d="M 58,54 L 66,57" />
    <path d="M 46,62 L 44,74" />
    <path d="M 32,46 L 20,49" />
    <path d="M 58,20 L 61,8" />
    <path d="M 88,50 L 76,50" />
    <path d="M 50,92 L 50,78" />
    <path d="M 6,50 L 22,50" />
    {/* Extra detailed spiral chamber liners */}
    <path d="M 51,49 A 3.8,3.8 0 0,1 53.5,46.5" strokeDasharray="1.5 1.5" />
    <path d="M 57,53 A 11,11 0 0,1 47,61" strokeWidth={strokeWidth * 0.75} />
    <path d="M 86,49 A 36,36 0 0,1 52,86" strokeDasharray="2 2" />
    <path d="M 28,34 C 42,24 64,28 72,40 C 78,50 78,66 70,74" strokeWidth={strokeWidth * 0.5} strokeDasharray="1 1" />
  </svg>
);

export const ConchSketch: React.FC<SketchProps> = ({
  className = '',
  stroke = 'var(--color-brand-gold)',
  strokeWidth = 1,
  opacity = 0.8
}) => (
  <svg
    viewBox="0 0 100 100"
    className={`${className} fill-none`}
    stroke={stroke}
    strokeWidth={strokeWidth}
    strokeLinecap="round"
    strokeLinejoin="round"
    style={{ opacity }}
  >
    <path d="M 12,80 C 18,74 25,72 32,75 M 12,80 C 8,72 15,62 25,60 C 35,58 38,62 32,75" />
    <path d="M 25,60 C 20,45 32,30 48,25 C 64,20 78,32 78,48 C 78,64 64,80 48,82 C 38,82 31,77 32,75" />
    <path d="M 48,25 C 42,15 56,8 68,12 C 80,16 88,28 85,42 C 81,56 70,72 48,82" />
    <path d="M 42,27 C 46,31 52,32 58,30" />
    <path d="M 38,36 C 44,42 54,44 64,38" />
    <path d="M 35,46 C 42,54 56,56 70,48" strokeDasharray="1.5 1.5" />
    <path d="M 32,60 C 40,70 58,72 74,60" />
    <path d="M 40,78 C 45,80 50,81 55,79" />
  </svg>
);

export const ClamSketch: React.FC<SketchProps> = ({
  className = '',
  stroke = 'var(--color-brand-gold)',
  strokeWidth = 1,
  opacity = 0.8
}) => (
  <svg
    viewBox="0 0 100 100"
    className={`${className} fill-none`}
    stroke={stroke}
    strokeWidth={strokeWidth}
    strokeLinecap="round"
    strokeLinejoin="round"
    style={{ opacity }}
  >
    <path d="M 50,88 C 22,88 8,74 8,42 C 8,24 25,12 50,12 C 75,12 92,24 92,42 C 92,74 78,88 50,88 Z" />
    <path d="M 50,88 C 30,85 18,72 18,44 Q 18,22 50,22 Q 82,22 82,44 C 82,72 70,85 50,88" strokeWidth={strokeWidth * 0.7} strokeDasharray="1 1" />
    <path d="M 50,88 C 35,84 26,71 26,46 Q 26,30 50,30 Q 74,30 74,46 C 74,71 65,84 50,88" strokeWidth={strokeWidth * 0.8} />
    <path d="M 12,42 C 25,16 75,16 88,42" />
    <path d="M 16,56 C 28,32 72,32 84,56" />
    <path d="M 22,70 C 32,50 68,50 78,70" />
    <path d="M 32,80 C 38,68 62,68 68,80" />
  </svg>
);

export const WhelkSketch: React.FC<SketchProps> = ({
  className = '',
  stroke = 'var(--color-brand-gold)',
  strokeWidth = 1,
  opacity = 0.8
}) => (
  <svg
    viewBox="0 0 100 100"
    className={`${className} fill-none`}
    stroke={stroke}
    strokeWidth={strokeWidth}
    strokeLinecap="round"
    strokeLinejoin="round"
    style={{ opacity }}
  >
    <path d="M 50,10 C 58,18 64,30 64,44 C 64,56 45,78 40,90 C 35,78 16,56 16,44 C 16,30 22,18 30,10 Z" />
    <path d="M 50,15 C 38,18 20,24 18,34 Q 30,34 50,28 L 62,34 C 48,38 32,44 16,48 Q 24,54 48,50" />
    <path d="M 22,60 C 35,62 48,60 58,58 Q 50,68 42,78" />
    <path d="M 32,24 C 38,26 44,26 48,22" strokeWidth={strokeWidth * 0.8} />
    <path d="M 28,38 C 34,41 42,41 46,36" strokeDasharray="1.5 1.5" />
  </svg>
);

export const AbaloneSketch: React.FC<SketchProps> = ({
  className = '',
  stroke = 'var(--color-brand-gold)',
  strokeWidth = 1,
  opacity = 0.8
}) => (
  <svg
    viewBox="0 0 100 100"
    className={`${className} fill-none`}
    stroke={stroke}
    strokeWidth={strokeWidth}
    strokeLinecap="round"
    strokeLinejoin="round"
    style={{ opacity }}
  >
    {/* Asymmetric organic spiral ear-shell outline */}
    <path d="M 25,60 C 15,55 10,40 15,25 C 22,10 45,5 68,12 C 90,20 95,45 88,68 C 80,90 55,95 38,90 C 25,85 18,74 20,68 Z" />
    {/* Siphon pores line */}
    <circle cx="28" cy="72" r="1.5" />
    <circle cx="34" cy="78" r="1.5" />
    <circle cx="44" cy="81" r="1.2" />
    <circle cx="54" cy="80" r="1" />
    <circle cx="64" cy="76" r="0.8" />
    <circle cx="72" cy="70" r="0.6" />
    {/* Internal muscular scar and growth lines */}
    <path d="M 40,48 C 35,42 42,32 50,30 C 58,28 65,34 62,42 C 60,48 48,52 40,48 Z" strokeWidth={strokeWidth * 1.2} />
    <path d="M 22,35 C 32,24 64,20 78,35 C 88,48 88,68 76,82" strokeWidth={strokeWidth * 0.6} strokeDasharray="2 1.5" />
    <path d="M 28,48 C 36,38 58,35 70,46 C 78,56 78,74 68,84" strokeWidth={strokeWidth * 0.7} />
  </svg>
);

export const OysterSketch: React.FC<SketchProps> = ({
  className = '',
  stroke = 'var(--color-brand-gold)',
  strokeWidth = 1,
  opacity = 0.8
}) => (
  <svg
    viewBox="0 0 100 100"
    className={`${className} fill-none`}
    stroke={stroke}
    strokeWidth={strokeWidth}
    strokeLinecap="round"
    strokeLinejoin="round"
    style={{ opacity }}
  >
    {/* Rough, fluted oyster shell outline */}
    <path d="M 45,90 C 32,85 22,70 18,52 C 14,35 18,18 35,10 C 50,4 68,8 78,22 C 88,38 90,62 82,78 C 76,90 60,94 45,90 Z" />
    {/* Dynamic nesting concentric ring wrinkles */}
    <path d="M 45,80 C 35,76 28,64 25,50 C 22,36 25,22 38,16 C 50,11 64,14 71,25 C 78,38 78,56 72,70" strokeWidth={strokeWidth * 0.8} />
    <path d="M 46,70 C 40,66 34,58 32,48 C 30,38 32,28 41,24 C 50,20 60,22 64,30 C 68,40 68,52 63,62" strokeWidth={strokeWidth * 0.6} strokeDasharray="1.5 1.5" />
    {/* Growth ribs details */}
    <path d="M 35,10 L 25,18" />
    <path d="M 50,4 L 48,15" />
    <path d="M 68,8 L 60,18" />
    <path d="M 78,22 L 68,30" />
    <path d="M 88,38 L 76,42" />
    <path d="M 82,78 L 70,72" />
  </svg>
);

export const DriftwoodSketch: React.FC<SketchProps> = ({
  className = '',
  stroke = 'var(--color-brand-gold)',
  strokeWidth = 1,
  opacity = 0.8
}) => (
  <svg
    viewBox="0 0 100 100"
    className={`${className} fill-none`}
    stroke={stroke}
    strokeWidth={strokeWidth}
    strokeLinecap="round"
    strokeLinejoin="round"
    style={{ opacity }}
  >
    {/* Horizontal bared textured drift wood log */}
    <path d="M 5,42 C 15,40 85,40 95,42 C 97,44 97,56 95,58 C 85,60 15,60 5,58 C 3,56 3,44 5,42 Z" />
    {/* Swirling wood-grain lines */}
    <path d="M 8,46 C 24,44 76,44 92,46" strokeWidth={strokeWidth * 0.85} />
    <path d="M 12,50 Q 30,48 50,50 T 88,50" strokeWidth={strokeWidth * 0.7} strokeDasharray="2 2" />
    <path d="M 6,54 C 20,52 80,52 94,54" strokeWidth={strokeWidth * 0.85} />
    {/* Knot in wood */}
    <path d="M 46,47 C 49,45 53,47 51,51 C 49,53 44,51 46,47 Z" />
    <path d="M 40,49 Q 47,43 54,49" strokeWidth={strokeWidth * 0.5} />
  </svg>
);

// Map to cleanly return appropriate sketch based on product ID
export function getProductSketch(id: string): React.ComponentType<SketchProps> {
  const normId = id.toLowerCase();
  if (normId.includes('nautilus')) return NautilusSketch;
  if (normId.includes('abalone')) return AbaloneSketch;
  if (normId.includes('oyster')) return OysterSketch;
  if (normId.includes('cone')) return ConchSketch;
  if (normId.includes('chime') || normId.includes('driftwood')) return DriftwoodSketch;
  if (normId.includes('scallop')) return ScallopSketch;
  return ClamSketch; // default
}

export const BoutiqueKeySketch: React.FC<SketchProps> = ({
  className = '',
  stroke = 'var(--color-brand-gold)',
  strokeWidth = 1,
  opacity = 1
}) => (
  <svg
    viewBox="0 0 100 100"
    className={`${className} fill-none`}
    stroke={stroke}
    strokeWidth={strokeWidth}
    strokeLinecap="round"
    strokeLinejoin="round"
    style={{ opacity }}
  >
    <circle cx="50" cy="30" r="14" />
    <circle cx="50" cy="30" r="9" strokeDasharray="1.5 1.5" />
    <path d="M 50,16 L 50,44 M 36,30 L 64,30" strokeWidth={strokeWidth * 0.7} />
    <path d="M 50,44 L 50,84" strokeWidth={strokeWidth * 1.5} />
    <path d="M 48,46 L 52,46 M 48,52 L 42,52" />
    <path d="M 50,70 L 64,70 L 64,76 L 50,76" />
    <path d="M 50,78 L 60,78 L 60,84 L 50,84" />
    <circle cx="50" cy="85" r="1.5" strokeWidth={strokeWidth * 0.7} />
  </svg>
);

export const BoutiqueLockSketch: React.FC<SketchProps> = ({
  className = '',
  stroke = 'var(--color-brand-gold)',
  strokeWidth = 1,
  opacity = 1
}) => (
  <svg
    viewBox="0 0 100 100"
    className={`${className} fill-none`}
    stroke={stroke}
    strokeWidth={strokeWidth}
    strokeLinecap="round"
    strokeLinejoin="round"
    style={{ opacity }}
  >
    <path d="M 32,50 L 68,50 C 74,50 78,54 78,60 L 74,80 C 72,88 62,94 50,94 C 38,94 28,88 26,80 L 22,60 C 22,54 26,50 32,50 Z" />
    <path d="M 34,50 L 34,34 C 34,22 41,12 50,12 C 59,12 66,22 66,34 L 66,50" />
    <circle cx="50" cy="66" r="4.5" />
    <path d="M 50,70.5 L 47,84 L 53,84 Z" />
    <path d="M 36,54 L 64,54" strokeDasharray="1 1" />
    <path d="M 28,78 C 30,83 38,88 50,88 C 62,88 70,83 72,78" strokeWidth={strokeWidth * 0.7} />
  </svg>
);
