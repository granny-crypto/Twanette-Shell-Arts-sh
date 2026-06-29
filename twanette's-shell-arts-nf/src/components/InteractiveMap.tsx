import React, { useEffect, useRef, useState } from 'react';
import { Plus, Minus } from 'lucide-react';

// Declare standard global window interface for Leaflet
declare global {
  interface Window {
    L: any;
  }
}

let leafletPromise: Promise<void> | null = null;

function loadLeaflet(): Promise<void> {
  if (leafletPromise) return leafletPromise;

  leafletPromise = new Promise((resolve, reject) => {
    // If Leaflet is already loaded by a parallel process or script element
    if (window.L) {
      resolve();
      return;
    }

    // 1. Inject Leaflet CSS Link
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
    link.crossOrigin = '';
    document.head.appendChild(link);

    // 2. Inject Leaflet JS Script
    const script = document.createElement('script');
    script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
    script.crossOrigin = '';
    script.onload = () => resolve();
    script.onerror = (err) => {
      leafletPromise = null; // reset so try again on fail
      reject(err);
    };
    document.head.appendChild(script);
  });

  return leafletPromise;
}

// High-fidelity coastal / town geographical land presets to avoid water centers or network blockages
const LOCAL_GEO_PRESETS: { keywords: string[]; coords: [number, number] }[] = [
  {
    keywords: ['saldanha', 'saldanha bay', '5th ave', '5th avenue'],
    // 40 5th Avenue, Saldanha (precise house coordinate provided by user)
    coords: [-33.000806, 17.947749]
  },
  {
    keywords: ['jeffreys bay', 'j-bay', 'jbay', 'beach boulevard', 'jeffreys'],
    // Jeffreys Bay boutique beachfront beachfront
    coords: [-34.0519, 25.6425]
  },
  {
    keywords: ['byron bay', 'byron'],
    coords: [-28.6474, 153.6189]
  },
  {
    keywords: ['sydney', 'nsw'],
    coords: [-33.8688, 151.2093]
  },
  {
    keywords: ['knysna'],
    coords: [-34.0351, 23.0565]
  },
  {
    keywords: ['cape town', 'kaapstad', 'woodstock'],
    coords: [-33.9249, 18.4241]
  },
  {
    keywords: ['biarritz'],
    coords: [43.4832, -1.5586]
  },
  {
    keywords: ['carmel'],
    coords: [36.5552, -121.9233]
  },
  {
    keywords: ['st ives'],
    coords: [50.2100, -5.4800]
  }
];

function findLocalPreset(text: string): [number, number] | null {
  const normalized = text.toLowerCase().trim();
  for (const preset of LOCAL_GEO_PRESETS) {
    for (const keyword of preset.keywords) {
      if (normalized.includes(keyword)) {
        return preset.coords;
      }
    }
  }
  return null;
}

interface InteractiveMapProps {
  locationString: string;
}

export default function InteractiveMap({ locationString }: InteractiveMapProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const markerInstanceRef = useRef<any>(null);
  
  // Default coordinates: Jeffreys Bay beachfront (South Africa)
  const [coordinates, setCoordinates] = useState<[number, number]>([-34.053, 25.647]);
  const [loading, setLoading] = useState(false);

  // 1. Resolve address string or literal Lat-Lng coords on locationString change
  useEffect(() => {
    let active = true;

    async function resolveLocation() {
      if (!locationString || !locationString.trim()) return;

      // Check offline landscape preset map coordinates first
      const presetCoords = findLocalPreset(locationString);
      if (presetCoords) {
        setCoordinates(presetCoords);
        return;
      }

      // Match numbers like S/N W/E or decimal numbers like "33.5972, 151.2093"
      const coordsRegex = /(-?\d+\.?\d*)\s*°?\s*([NS])?,?\s*(-?\d+\.?\d*)\s*°?\s*([EW])?/i;
      const match = locationString.match(coordsRegex);

      if (match) {
        let lat = parseFloat(match[1]);
        const latDir = match[2];
        let lng = parseFloat(match[3]);
        const lngDir = match[4];

        if (latDir && latDir.toUpperCase() === 'S' && lat > 0) lat = -lat;
        if (latDir && latDir.toUpperCase() === 'N' && lat < 0) lat = -lat;
        if (lngDir && lngDir.toUpperCase() === 'W' && lng > 0) lng = -lng;
        if (lngDir && lngDir.toUpperCase() === 'E' && lng < 0) lng = -lng;

        if (lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180) {
          setCoordinates([lat, lng]);
          return;
        }
      }

      // Try geocoding online with completely caught error states to prevent unhandled Failed to Fetch blocks
      setLoading(true);
      try {
        const response = await fetch(
          `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(locationString)}&limit=1`,
          {
            headers: {
              'Accept-Language': 'en',
              'User-Agent': 'ArtisanalDesignStudio-Applet/1.0'
            }
          }
        ).catch(() => null);

        if (!response) {
          // Silent fallback on failed fetch (e.g. offline, blocked, CORS or rate limited)
          throw new Error('Network error or CORS block');
        }

        const data = await response.json();
        if (active) {
          if (data && data.length > 0) {
            const lat = parseFloat(data[0].lat);
            const lon = parseFloat(data[0].lon);
            setCoordinates([lat, lon]);
          } else {
            // Backup parsing of raw digits if geocoding returns zero results
            const fallbackNums = locationString.match(/-?\d+\.?\d*/g);
            if (fallbackNums && fallbackNums.length >= 2) {
              const lat = parseFloat(fallbackNums[0]);
              const lng = parseFloat(fallbackNums[1]);
              if (lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180) {
                setCoordinates([lat, lng]);
              }
            }
          }
        }
      } catch (err) {
        // Silent and polite fallback if network isn't online or CORS kicks in
        if (active) {
          const fallbackNums = locationString.match(/-?\d+\.?\d*/g);
          if (fallbackNums && fallbackNums.length >= 2) {
            const lat = parseFloat(fallbackNums[0]);
            const lng = parseFloat(fallbackNums[1]);
            if (lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180) {
              setCoordinates([lat, lng]);
            }
          }
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    resolveLocation();

    return () => {
      active = false;
    };
  }, [locationString]);

  // 2. Instantiate or update map & marker on coordinates change
  useEffect(() => {
    let active = true;

    loadLeaflet().then(() => {
      if (!active || !mapContainerRef.current) return;

      const L = window.L;

      // Create Custom divIcon element with pulsing gold rings matching standard design system
      const markerIcon = L.divIcon({
        className: 'custom-leaflet-pin',
        html: `
          <div class="relative flex items-center justify-center w-8 h-8">
            <div class="absolute w-8 h-8 rounded-full bg-[#BC9060]/20 animate-ping" style="animation-duration: 2.2s;"></div>
            <div class="absolute w-5 h-5 rounded-full bg-[#BC9060]/30 animate-pulse" style="animation-duration: 1.5s;"></div>
            <div class="w-3 h-3 bg-[#BC9060] border-2 border-[#FAF7F2] rounded-full shadow-lg relative z-10"></div>
          </div>
        `,
        iconSize: [32, 32],
        iconAnchor: [16, 16]
      });

      // If Leaflet map matches current container, perform high-fidelity pan and marker position update
      if (mapInstanceRef.current) {
        mapInstanceRef.current.setView(coordinates, 16);
        if (markerInstanceRef.current) {
          markerInstanceRef.current.setLatLng(coordinates);
        } else {
          markerInstanceRef.current = L.marker(coordinates, { icon: markerIcon }).addTo(mapInstanceRef.current);
        }
        return;
      }

      // Initialize map with coordinate panning behavior
      const map = L.map(mapContainerRef.current, {
        center: coordinates,
        zoom: 16,
        zoomControl: false,
        attributionControl: false,
        scrollWheelZoom: false, // Prevents document scrolling hijacking
      });

      mapInstanceRef.current = map;

      // Default Leaflet zoom control removed for custom React zoom UI below

      // Light-weight high-contrast CartoDB Positron tile configuration
      L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
        maxZoom: 19,
        subdomains: 'abcd',
      }).addTo(map);

      // Place initial marker
      markerInstanceRef.current = L.marker(coordinates, { icon: markerIcon }).addTo(map);

      // Force an immediate invalidateSize shortly after initialization to resolve any iframe or layout display glitches
      setTimeout(() => {
        if (mapInstanceRef.current) {
          mapInstanceRef.current.invalidateSize();
        }
      }, 350);

    }).catch(err => {
      console.error("Leaflet environment failed to boot:", err);
    });

    return () => {
      active = false;
      if (mapInstanceRef.current) {
        try {
          mapInstanceRef.current.remove();
        } catch (e) {
          console.warn("Error removing Leaflet map instance:", e);
        }
        mapInstanceRef.current = null;
        markerInstanceRef.current = null;
      }
    };
  }, [coordinates]);

  // 3. Responsive resize handling to re-center viewport map lines correctly
  useEffect(() => {
    if (!mapContainerRef.current) return;

    const observer = new ResizeObserver(() => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.invalidateSize();
      }
    });

    observer.observe(mapContainerRef.current);
    return () => {
      observer.disconnect();
    };
  }, []);

  const handleZoomIn = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (mapInstanceRef.current) {
      mapInstanceRef.current.zoomIn();
    }
  };

  const handleZoomOut = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (mapInstanceRef.current) {
      mapInstanceRef.current.zoomOut();
    }
  };

  return (
    <div className="relative w-full h-full min-h-[220px] rounded bg-brand-cream shadow-inner border border-brand-charcoal/5 overflow-hidden flex items-center justify-center">
      {loading && (
        <div className="absolute inset-0 bg-brand-cream/80 backdrop-blur-[2px] cursor-wait flex items-center justify-center gap-2 z-30 font-mono text-[9px] tracking-widest uppercase text-brand-gold select-none">
          <svg className="animate-spin h-3.5 w-3.5 text-brand-gold" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
          <span>Locating Atelier...</span>
        </div>
      )}

      {/* Styled grey-scale map canvas with CSS filters for pristine monochrome look */}
      <div 
        ref={mapContainerRef} 
        className="w-full h-full grayscale contrast-[110%] brightness-[99%] sepia-[4%] opacity-90 transition-opacity duration-300" 
        style={{ minHeight: '220px' }}
      />

      {/* Elegant high-contrast border outline frame */}
      <div className="absolute inset-0 pointer-events-none border border-brand-charcoal/5 rounded z-20 shadow-inner" />

      {/* Custom Minimalist High-Contrast Zoom Controls */}
      <div className="absolute bottom-3.5 right-3.5 z-30 flex flex-col space-y-1.5 select-none">
        <button
          onClick={handleZoomIn}
          type="button"
          className="w-7 h-7 rounded-full bg-[#FAF7F2] hover:bg-brand-charcoal text-brand-charcoal hover:text-[#FAF7F2] border border-brand-charcoal/10 shadow-lg flex items-center justify-center transition-all duration-300 active:scale-95"
          title="Zoom In"
        >
          <Plus className="w-3.5 h-3.5" />
        </button>
        <button
          onClick={handleZoomOut}
          type="button"
          className="w-7 h-7 rounded-full bg-[#FAF7F2] hover:bg-brand-charcoal text-brand-charcoal hover:text-[#FAF7F2] border border-brand-charcoal/10 shadow-lg flex items-center justify-center transition-all duration-300 active:scale-95"
          title="Zoom Out"
        >
          <Minus className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
