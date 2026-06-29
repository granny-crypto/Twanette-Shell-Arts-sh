// Single-file offline backup generator for Twanette's Shell Arts
// Compiles a 100% complete, fully featured web page mirroring the active React application.
// Preserves: custom mouse cursors, modular section orders, bento & faq sections, cart system, and includes a built-in offline control suite!

export function generateStaticHTML(config: any, whatsappNumber: string): string {
  const currentYear = new Date().getFullYear();
  
  // Custom video check
  const checkIsVideo = (url?: string): boolean => {
    if (!url) return false;
    const norm = url.toLowerCase().trim();
    if (norm.startsWith('data:video/')) return true;
    return (
      norm.endsWith('.mp4') ||
      norm.endsWith('.webm') ||
      norm.endsWith('.ogg') ||
      norm.endsWith('.mov') ||
      norm.endsWith('.m4v') ||
      norm.includes('video/mp4') ||
      norm.includes('video/webm')
    );
  };

  const renderMediaTag = (url: string | undefined, className = "w-full h-full object-cover") => {
    if (!url) return '';
    if (checkIsVideo(url)) {
      return `<video src="${url}" class="${className}" autoplay loop muted playsinline></video>`;
    }
    return `<img src="${url}" class="${className}" alt="" />`;
  };

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>\${config?.hero?.title || "Twanette's Shell Arts"}</title>
  
  <!-- Preconnect and import signature serif, sans and mono Google Fonts -->
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;0,700;1,300;1,400;1,500&family=Inter:wght@300;400;500;600;700&family=JetBrains+Mono:wght@300;400;500&family=Space+Grotesk:wght@400;500;600;700&family=Playfair+Display:ital,wght@0,400;0,600;1,400&display=swap" rel="stylesheet">
  
  <script src="https://cdn.tailwindcss.com"></script>
  <script>
    tailwind.config = {
      theme: {
        extend: {
          colors: {
            brand: {
              cream: 'var(--brand-cream, #FAF7F2)',
              'cream-dark': 'var(--brand-cream-dark, #F3EFE9)',
              charcoal: 'var(--brand-charcoal, #2A323A)',
              'charcoal-light': 'var(--brand-charcoal-light, #4A535C)',
              gold: 'var(--brand-gold, #BC9060)',
              sage: 'var(--brand-sage, #8A9D98)',
            }
          },
          fontFamily: {
            sans: ["var(--font-sans, Inter)", "ui-sans-serif", "system-ui", "sans-serif"],
            serif: ["var(--font-serif, Cormorant Garamond)", "Georgia", "serif"],
            mono: ["var(--font-mono, JetBrains Mono)", "ui-monospace", "monospace"],
          }
        }
      }
    }
  </script>
  
  <style>
    :root {
      --brand-cream: ${config.colors.cream || '#FAF7F2'};
      --brand-cream-dark: ${config.colors.creamDark || '#F3EFE9'};
      --brand-charcoal: ${config.colors.charcoal || '#2A323A'};
      --brand-charcoal-light: ${config.colors.charcoalLight || '#4A535C'};
      --brand-gold: ${config.colors.gold || '#BC9060'};
      --brand-sage: ${config.colors.sage || '#8A9D98'};
      
      --font-sans: "${config.fonts?.sans || 'Inter'}";
      --font-serif: "${config.fonts?.serif || 'Cormorant Garamond'}";
      --font-mono: "${config.fonts?.mono || 'JetBrains Mono'}";
      
      --btn-radius: ${config.layout?.cardCornersShape === 'sharp-minimal' ? '0px' : (config.layout?.cardCornersShape === 'organic-curved' ? '1.5rem' : '0.375rem')};
      --card-radius: ${config.layout?.cardCornersShape === 'sharp-minimal' ? '0px' : (config.layout?.cardCornersShape === 'organic-curved' ? '2.5rem' : '0.5rem')};
    }

    body {
      background-color: var(--brand-cream);
      color: var(--brand-charcoal);
      font-family: var(--font-sans), sans-serif;
      transition: background-color 0.3s ease, color 0.3s ease;
    }
    
    .font-serif {
      font-family: var(--font-serif), Georgia, serif;
    }
    
    .font-mono {
      font-family: var(--font-mono), monospace;
    }

    html {
      scroll-behavior: smooth;
    }
    
    .btn-rounded {
      border-radius: var(--btn-radius);
    }
    
    .card-rounded {
      border-radius: var(--card-radius);
    }

    /* Magnifier image zoom setup */
    #modal-image-zoom-container img {
      transition: transform 0.2s cubic-bezier(0.25, 1, 0.5, 1);
    }
    
    /* Scrollbar style */
    ::-webkit-scrollbar {
      width: 6px;
    }
    ::-webkit-scrollbar-track {
      background: var(--brand-cream);
    }
    ::-webkit-scrollbar-thumb {
      background: var(--brand-gold);
      border-radius: 3px;
    }
    ::-webkit-scrollbar-thumb:hover {
      background: var(--brand-charcoal);
    }
  </style>
</head>
<body class="selection:bg-brand-gold/10 selection:text-brand-charcoal overflow-x-hidden min-h-screen relative">

  <!-- Custom Background Pattern SVG overlay -->
  <div id="bg-pattern-overlay" class="pointer-events-none absolute inset-0 z-0 bg-repeat"></div>

  <!-- Custom mouse cursor elements (Hidden on mobile) -->
  <div id="custom-cursor-ring" class="fixed top-0 left-0 w-8 h-8 border-2 border-brand-charcoal rounded-full pointer-events-none z-[999999] hidden md:block transition-all duration-75 -translate-x-1/2 -translate-y-1/2"></div>
  <div id="custom-cursor-dot" class="fixed top-0 left-0 w-1.5 h-1.5 bg-brand-gold rounded-full pointer-events-none z-[999999] hidden md:block -translate-x-1/2 -translate-y-1/2"></div>

  <!-- Main Floating translucent header -->
  <header id="site-header" class="fixed top-0 inset-x-0 z-40 transition-all duration-300 bg-brand-cream/85 backdrop-blur-md border-b border-brand-charcoal/5">
    <div class="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
      <div class="flex items-center space-x-2">
        <div class="w-7 h-7 rounded-sm border border-brand-charcoal/20 flex items-center justify-center p-1 bg-brand-cream">
          <svg class="w-full h-full text-brand-gold" viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="6">
            <path d="M50,15 C20,40 10,75 50,85 C90,75 80,40 50,15 Z" stroke-dasharray="3,3" />
            <path d="M50,15 C35,45 28,70 50,85 C72,70 65,45 50,15" />
            <path d="M50,15 C42,50 40,68 50,85 C60,68 58,50 50,15" />
          </svg>
        </div>
        <span id="header-slug" class="font-serif italic font-semibold text-sm tracking-widest text-brand-charcoal uppercase">${config.hero?.title?.split(" ")?.[0] || "Twanette's"}</span>
      </div>
      
      <nav class="hidden md:flex items-center space-x-8 text-[11px] font-mono tracking-widest uppercase">
        <a href="#catalogue" class="hover:text-brand-gold transition-colors">Catalogue</a>
        <a href="#about" class="hover:text-brand-gold transition-colors">Atelier Story</a>
        <a href="#journal" class="hover:text-brand-gold transition-colors">Journal</a>
        <a href="#footer" class="hover:text-brand-gold transition-colors">Contact</a>
      </nav>
      
      <div class="flex items-center space-x-4">
        <button onclick="toggleLocalAdmin()" class="hidden sm:flex items-center space-x-1.5 border border-brand-charcoal/15 bg-brand-cream-dark/20 hover:bg-brand-cream-dark btn-rounded px-3 py-1.5 text-[9px] font-mono uppercase tracking-wider transition-colors shadow-sm">
          <span class="w-1.5 h-1.5 rounded-full bg-brand-gold animate-pulse"></span>
          <span>Studio Controls</span>
        </button>
        <button onclick="openCart()" class="relative flex items-center space-x-1.5 border border-brand-charcoal/10 btn-rounded px-3 py-1.5 text-[10px] font-mono uppercase tracking-wider bg-brand-cream-dark/40 hover:bg-brand-cream-dark transition-colors">
          <span>Bag</span>
          <span id="cart-badge" class="bg-brand-gold text-[#FFF] w-4 h-4 rounded-full flex items-center justify-center text-[8px] font-sans font-bold">0</span>
        </button>
      </div>
    </div>
  </header>

  <!-- Dynamic layouts sections injection area -->
  <main id="sections-container" class="relative z-10 w-full">
    <!-- Rendered in sequence by JavaScript based on configState.layout.sectionOrder -->
  </main>

  <!-- Footer -->
  <footer id="footer" class="bg-brand-charcoal text-brand-cream/80 py-16 px-6 border-t border-brand-charcoal-light/20 relative z-10">
    <div class="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-12">
      <div class="space-y-4">
        <h4 id="footer-title" class="font-serif italic text-xl text-brand-cream font-semibold">${config.hero?.title || "Twanette's Shell Arts"}</h4>
        <p class="text-xs text-brand-cream/60 leading-relaxed max-w-xs transition-opacity">A fully integrated, offline-ready architectural landing showcasing sustainably curated sea shells gilded meticulously in 24k gold leaf.</p>
      </div>
      <div class="space-y-3 font-mono text-[10px] uppercase tracking-widest">
        <div class="text-brand-gold font-bold">Studio Enquiries</div>
        <div>Cabin 4, Harbour Quays</div>
        <div>Western Cape, South Africa</div>
        <div id="footer-hotline">Studio Hotline: wa.me/${whatsappNumber}</div>
      </div>
      <div class="space-y-4">
        <div class="text-brand-gold font-mono text-[10px] uppercase tracking-widest font-bold">Offline Backups</div>
        <p class="text-[11px] text-brand-cream/40 leading-relaxed font-sans">This HTML document contains an embedded reactive editor. You can update layout, colors, or catalog items offline, or re-upload this file inside your Workspace Creator Cabin to restore config instantly.</p>
        <div class="flex flex-wrap gap-2 pt-1">
          <button onclick="toggleLocalAdmin()" class="px-2.5 py-1 bg-brand-cream-dark/10 hover:bg-brand-cream-dark/20 text-brand-cream/80 text-[9px] font-mono uppercase rounded border border-brand-cream/10 transition-colors">
            Configure Offline [A]
          </button>
        </div>
      </div>
    </div>
    
    <div class="max-w-7xl mx-auto pt-10 mt-12 border-t border-brand-cream/10 text-center md:text-left flex flex-col md:flex-row items-center justify-between text-[10px] font-mono tracking-widest text-brand-cream/40 gap-4">
      <div>© ${currentYear} Twanette's Shell Arts. All rights reserved.</div>
      <div class="flex items-center space-x-3">
        <div class="flex items-center gap-x-2.5 text-[8.5px] text-brand-gold/60 border border-brand-cream/10 rounded px-2.5 py-0.5 bg-brand-charcoal-light/10">
          <span class="font-bold">Keys:</span>
          <span><kbd class="bg-[#FFF]/10 px-1 rounded text-brand-cream font-bold">C</kbd> Cart</span>
          <span><kbd class="bg-[#FFF]/10 px-1 rounded text-brand-cream font-bold">A</kbd> Admin</span>
          <span><kbd class="bg-[#FFF]/10 px-1 rounded text-brand-cream font-bold">Esc</kbd> Close</span>
        </div>
      </div>
    </div>
  </footer>

  <!-- Shopping Cart Drawer sliding pane -->
  <div id="cart-drawer" class="fixed inset-y-0 right-0 z-50 w-full sm:w-96 bg-brand-cream border-l border-brand-charcoal/10 shadow-2xl transform translate-x-full transition-transform duration-300 flex flex-col">
    <div class="p-6 border-b border-brand-charcoal/10 flex items-center justify-between">
      <h3 class="font-serif italic text-lg text-brand-charcoal font-semibold">Shopping Bag</h3>
      <button onclick="closeCart()" class="text-brand-charcoal hover:text-brand-gold font-mono text-xs uppercase tracking-wider font-bold">Close</button>
    </div>
    <div class="flex-grow overflow-y-auto p-6 space-y-6" id="cart-items">
      <!-- Cart items injected here -->
    </div>
    <div class="p-6 border-t border-brand-charcoal/10 bg-brand-cream-dark/25 space-y-4 shadow-sm">
      <div class="flex items-center justify-between text-xs font-mono tracking-widest uppercase">
        <span>Cart Subtotal</span>
        <span id="cart-subtotal" class="font-bold">R 0.00</span>
      </div>
      <button onclick="checkoutWhatsApp()" class="w-full py-3 bg-brand-charcoal text-brand-cream hover:bg-brand-charcoal-light rounded text-[10.5px] font-mono uppercase tracking-widest font-bold">
        Order via WhatsApp
      </button>
    </div>
  </div>
  <div id="cart-overlay" onclick="closeCart()" class="fixed inset-0 z-35 bg-brand-charcoal/40 backdrop-blur-sm opacity-0 pointer-events-none transition-opacity duration-300"></div>

  <!-- Product Detail Modal Drawer -->
  <div id="product-modal" class="fixed inset-0 z-50 flex items-center justify-center p-4 opacity-0 pointer-events-none transition-opacity duration-300 overflow-y-auto">
    <div class="absolute inset-0 bg-brand-charcoal/60 backdrop-blur-sm" onclick="closeProductModal()"></div>
    <div class="bg-brand-cream max-w-4xl w-full rounded overflow-hidden shadow-2xl relative z-10 grid grid-cols-1 md:grid-cols-2 border border-brand-charcoal/5 max-h-[90vh]">
      <button onclick="closeProductModal()" class="absolute top-4 right-4 z-20 text-brand-charcoal hover:text-brand-gold bg-brand-cream/85 backdrop-blur-sm p-1.5 rounded-full border border-brand-charcoal/10">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"></path></svg>
      </button>
      
      <!-- Modal Main Image Magnifier Zoom Container -->
      <div class="aspect-[4/5] bg-brand-cream-dark/20 flex items-center justify-center relative select-none overflow-hidden cursor-crosshair" id="modal-image-zoom-container">
        <!-- Render normal img or color background -->
        <img id="modal-img" class="absolute inset-0 w-full h-full object-cover origin-center shadow-inner" alt="" />
        <div id="modal-bg-img" class="absolute inset-0 hidden"></div>
        <div class="absolute bottom-4 left-4 bg-brand-cream/80 backdrop-blur-sm px-2.5 py-1 border border-brand-charcoal/10 rounded text-[8px] font-mono uppercase tracking-widest text-brand-gold font-bold">
          Hover to Magnified Zoom
        </div>
      </div>
      
      <!-- Details Info Form -->
      <div class="p-8 flex flex-col justify-between overflow-y-auto max-h-[90vh] md:max-h-[unset]">
        <div class="space-y-6">
          <div class="flex items-center justify-between text-[10px] font-mono tracking-widest uppercase text-brand-gold font-bold">
            <span id="modal-category">CATEGORY</span>
            <span id="modal-size">SIZE: MINI</span>
          </div>
          
          <h3 id="modal-title" class="font-serif italic text-2xl sm:text-3xl text-brand-charcoal leading-tight font-semibold">Product Title</h3>
          
          <div class="flex items-center space-x-1 text-brand-gold">
            <svg class="w-3.5 h-3.5 fill-brand-gold" viewBox="0 0 24 24"><path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"/></svg>
            <svg class="w-3.5 h-3.5 fill-brand-gold" viewBox="0 0 24 24"><path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"/></svg>
            <svg class="w-3.5 h-3.5 fill-brand-gold" viewBox="0 0 24 24"><path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"/></svg>
            <svg class="w-3.5 h-3.5 fill-brand-gold" viewBox="0 0 24 24"><path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"/></svg>
            <svg class="w-3.5 h-3.5 fill-brand-gold" viewBox="0 0 24 24"><path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"/></svg>
            <span class="text-[9px] font-mono tracking-widest text-brand-charcoal-light/60 uppercase ml-2 font-semibold">Artisanal 5.0 Rating</span>
          </div>
          
          <p id="modal-desc" class="text-brand-charcoal-light text-xs sm:text-sm leading-relaxed">Product description.</p>
          
          <ul class="space-y-2 border-t border-brand-charcoal/10 pt-4" id="modal-bullets">
            <!-- Bullets dynamic -->
          </ul>
        </div>
        
        <div class="pt-8 border-t border-brand-charcoal/10 flex items-center justify-between gap-4 mt-6">
          <div class="flex flex-col">
            <span class="text-[9px] font-mono tracking-widest uppercase text-brand-charcoal-light/60 font-semibold">ESTIMATED PRICE</span>
            <span id="modal-price" class="text-xl font-serif text-brand-charcoal font-semibold">R 0.00</span>
          </div>
          <button id="modal-add-btn" class="flex-grow py-3 px-6 bg-brand-charcoal hover:bg-brand-charcoal-light text-brand-cream transition-colors rounded text-[11px] font-mono uppercase tracking-widest font-bold tracking-widest">
            Add to Bag
          </button>
        </div>
      </div>
    </div>
  </div>

  <!-- OFFLINE ADMIN DRAWER PANEL (Sliding, beautiful control cockpit!) -->
  <div id="admin-drawer" class="fixed inset-y-0 left-0 z-50 w-full sm:w-[460px] bg-brand-cream border-r border-brand-charcoal/10 shadow-2xl transform -translate-x-full transition-transform duration-300 flex flex-col">
    <div class="p-5 border-b border-brand-charcoal/10 bg-brand-cream-dark/30 flex items-center justify-between shrink-0">
      <div class="flex items-center space-x-2">
        <svg class="w-4 h-4 text-brand-gold animate-spin" style="animation-duration: 8s;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
          <path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0z" />
        </svg>
        <span class="font-serif italic font-semibold text-brand-charcoal text-base">Atelier Offline Cockpit</span>
      </div>
      <button onclick="closeLocalAdmin()" class="text-brand-charcoal hover:text-brand-gold font-mono text-xs uppercase tracking-wider font-bold">Close [Esc]</button>
    </div>

    <!-- Active Drawer Tab Selectors -->
    <div class="flex border-b border-brand-charcoal/5 bg-brand-cream-dark/20 text-[9px] font-mono uppercase tracking-widest shrink-0 overflow-x-auto text-nowrap scrollbar-none">
      <button onclick="switchAdminTab('branding')" id="tab-btn-branding" class="px-4 py-3 border-b-2 border-brand-gold text-brand-charcoal font-bold">Branding</button>
      <button onclick="switchAdminTab('atmosphere')" id="tab-btn-atmosphere" class="px-4 py-3 border-b-2 border-transparent text-brand-charcoal-light">Atmosphere</button>
      <button onclick="switchAdminTab('catalog')" id="tab-btn-catalog" class="px-4 py-3 border-b-2 border-transparent text-brand-charcoal-light">Catalogue</button>
      <button onclick="switchAdminTab('backups')" id="tab-btn-backups" class="px-4 py-3 border-b-2 border-transparent text-brand-charcoal-light font-bold text-brand-gold">Backups & Restore</button>
    </div>

    <!-- Scrollable Drawer Input Forms Container -->
    <div class="flex-grow overflow-y-auto p-6 space-y-6 text-xs text-brand-charcoal">
      
      <!-- BRANDING TAB CONTENT -->
      <div id="tab-content-branding" class="space-y-5">
        <div class="space-y-1.5 mb-2">
          <h4 class="font-serif italic text-base text-brand-charcoal font-semibold">Storefront Properties</h4>
          <p class="text-[10px] text-brand-charcoal-light leading-relaxed">Customize headings and author quote lines appearing throughout the site.</p>
        </div>
        <div class="space-y-3">
          <div>
            <label class="block font-mono text-[9px] uppercase tracking-widest text-[#B28A55] font-bold mb-1">Hero Gilded Title</label>
            <input type="text" id="input-hero-title" class="w-full bg-brand-cream-dark/45 border border-brand-charcoal/10 rounded px-3 py-2 text-brand-charcoal focus:outline-none focus:border-brand-gold text-xs" oninput="updateOfflineField('hero.title', this.value)" />
          </div>
          <div>
            <label class="block font-mono text-[9px] uppercase tracking-widest text-[#B28A55] font-bold mb-1">Hero Commentary Subtitle</label>
            <textarea id="input-hero-subtitle" rows="3" class="w-full bg-brand-cream-dark/45 border border-brand-charcoal/10 rounded px-3 py-2 text-brand-charcoal focus:outline-none focus:border-brand-gold text-xs leading-relaxed" oninput="updateOfflineField('hero.subtitle', this.value)"></textarea>
          </div>
          <div>
            <label class="block font-mono text-[9px] uppercase tracking-widest text-[#B28A55] font-bold mb-1">Hero Banner Tagline</label>
            <input type="text" id="input-hero-tag" class="w-full bg-brand-cream-dark/45 border border-brand-charcoal/10 rounded px-3 py-2 text-brand-charcoal focus:outline-none focus:border-brand-gold text-xs" oninput="updateOfflineField('hero.tag', this.value)" />
          </div>
          <div class="border-t border-brand-charcoal/5 pt-4">
            <label class="block font-mono text-[9px] uppercase tracking-widest text-[#B28A55] font-bold mb-1">Atelier Slow-Craft Author Quote</label>
            <textarea id="input-about-quote" rows="2" class="w-full bg-brand-cream-dark/45 border border-brand-charcoal/10 rounded px-3 py-2 text-brand-charcoal focus:outline-none focus:border-brand-gold text-xs italic font-serif leading-relaxed" oninput="updateOfflineField('about.authorQuote', this.value)"></textarea>
          </div>
          <div>
            <label class="block font-mono text-[9px] uppercase tracking-widest text-[#B28A55] font-bold mb-1">Sustainable Sanctuary Coordinates</label>
            <input type="text" id="input-about-coords" class="w-full bg-brand-cream-dark/45 border border-brand-charcoal/10 rounded px-3 py-2 text-brand-charcoal focus:outline-none focus:border-brand-gold text-xs font-mono" oninput="updateOfflineField('about.coordinates', this.value)" />
          </div>
        </div>
      </div>

      <!-- ATMOSPHERE TAB CONTENT -->
      <div id="tab-content-atmosphere" class="hidden space-y-6">
        <div class="space-y-1.5">
          <h4 class="font-serif italic text-base text-brand-charcoal font-semibold">Tides & Palette Accents</h4>
          <p class="text-[10px] text-brand-charcoal-light leading-relaxed font-sans">Alter color hues utilizing standard live HTML paletting or select card sizes.</p>
        </div>
        
        <!-- Live Color Palette pickers -->
        <div class="space-y-3.5 border-t border-brand-charcoal/5 pt-4">
          <div class="grid grid-cols-2 gap-4">
            <div class="flex items-center space-x-2">
              <input type="color" id="color-cream" class="w-8 h-8 rounded-full border border-brand-charcoal/20 cursor-pointer pointer-events-auto" oninput="updateOfflineField('colors.cream', this.value); applyColorOverride('--brand-cream', this.value);" />
              <div>
                <label class="block font-mono text-[8px] uppercase tracking-widest text-brand-charcoal-light font-bold">Primary Cream</label>
                <span id="label-cream" class="text-[8px] font-mono text-brand-charcoal-light/60">#FAF7F2</span>
              </div>
            </div>
            <div class="flex items-center space-x-2">
              <input type="color" id="color-cream-dark" class="w-8 h-8 rounded-full border border-brand-charcoal/20 cursor-pointer pointer-events-auto" oninput="updateOfflineField('colors.creamDark', this.value); applyColorOverride('--brand-cream-dark', this.value);" />
              <div>
                <label class="block font-mono text-[8px] uppercase tracking-widest text-brand-charcoal-light font-bold">Cream Dark</label>
                <span id="label-cream-dark" class="text-[8px] font-mono text-brand-charcoal-light/60">#FAF7F2</span>
              </div>
            </div>
          </div>

          <div class="grid grid-cols-2 gap-4">
            <div class="flex items-center space-x-2">
              <input type="color" id="color-charcoal" class="w-8 h-8 rounded-full border border-brand-charcoal/20 cursor-pointer pointer-events-auto" oninput="updateOfflineField('colors.charcoal', this.value); applyColorOverride('--brand-charcoal', this.value);" />
              <div>
                <label class="block font-mono text-[8px] uppercase tracking-widest text-brand-charcoal-light font-bold">Slate Charcoal</label>
                <span id="label-charcoal" class="text-[8px] font-mono text-brand-charcoal-light/60">#FAF7F2</span>
              </div>
            </div>
            <div class="flex items-center space-x-2">
              <input type="color" id="color-gold" class="w-8 h-8 rounded-full border border-brand-charcoal/20 cursor-pointer pointer-events-auto" oninput="updateOfflineField('colors.gold', this.value); applyColorOverride('--brand-gold', this.value);" />
              <div>
                <label class="block font-mono text-[8px] uppercase tracking-widest text-brand-charcoal-light font-bold">Boutique Gold</label>
                <span id="label-gold" class="text-[8px] font-mono text-brand-charcoal-light/60">#FAF7F2</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Section configuration choices -->
        <div class="border-t border-brand-charcoal/5 pt-4 space-y-4">
          <div>
            <label class="block font-mono text-[9px] uppercase tracking-widest text-brand-gold font-bold mb-1">Layout Spacing Shapes</label>
            <select id="select-corners" class="w-full bg-brand-cream-dark/45 border border-brand-charcoal/10 rounded px-2 py-1.5 text-xs text-brand-charcoal" onchange="updateOfflineField('layout.cardCornersShape', this.value); applyCornersOverride(this.value);">
              <option value="sharp-minimal">Sharp Minimalist (0px Corners)</option>
              <option value="rounded-atelier">Rounded Atelier (Standard Radii)</option>
              <option value="organic-curved">Organic Curved (Highly Rounded)</option>
            </select>
          </div>
          <div>
            <label class="block font-mono text-[9px] uppercase tracking-widest text-brand-gold font-bold mb-1">Products Layout Columns</label>
            <select id="select-cols" class="w-full bg-brand-cream-dark/45 border border-brand-charcoal/10 rounded px-2 py-1.5 text-xs text-brand-charcoal" onchange="updateOfflineField('layout.productsColumns', parseInt(this.value))">
              <option value="2">2 Columns Grid</option>
              <option value="3">3 Columns Grid</option>
              <option value="4">4 Columns Grid</option>
            </select>
          </div>
          <div>
            <label class="block font-mono text-[9px] uppercase tracking-widest text-brand-gold font-bold mb-1">Atmospheric Wallpaper Pattern</label>
            <select id="select-pattern" class="w-full bg-brand-cream-dark/45 border border-brand-charcoal/10 rounded px-2 py-1.5 text-xs text-brand-charcoal" onchange="updateOfflineField('background.patternType', this.value)">
              <option value="none">Pure Clean Canvas</option>
              <option value="ripple">Ocean Tideline Ripples</option>
              <option value="paper-grain">Tactile Paper Grain Texture</option>
            </select>
          </div>
        </div>
      </div>

      <!-- CATALOG MANAGER TAB CONTENT -->
      <div id="tab-content-catalog" class="hidden space-y-6">
        <div class="space-y-1.5">
          <h4 class="font-serif italic text-base text-brand-charcoal font-semibold">Storefront Creations Catalog</h4>
          <p class="text-[10px] text-brand-charcoal-light leading-relaxed">Add bespoke items, modify prices or delete individual products permanently.</p>
        </div>
        
        <!-- Add Shell Creation form -->
        <button onclick="toggleShellCreatorForm()" class="w-full py-2.5 bg-brand-charcoal text-brand-cream text-[10px] font-mono uppercase tracking-widest btn-rounded hover:opacity-90 transition-all font-bold tracking-widest flex items-center justify-center space-x-1.5">
          <span>+ Hand-gild New Shell Creation</span>
        </button>

        <div id="form-shell-creator" class="hidden p-4 bg-brand-cream-dark/50 border border-brand-charcoal/10 rounded-md space-y-3 shadow-inner">
          <h5 class="font-serif italic font-bold text-sm text-brand-charcoal">Register Shell Piece</h5>
          <div>
            <label class="block text-[8px] font-mono tracking-widest uppercase mb-1">Title</label>
            <input type="text" id="new-item-title" class="w-full bg-brand-cream border border-brand-charcoal/10 rounded px-2 py-1 focus:outline-none focus:border-brand-gold text-[11px]" placeholder="Gilded Australian Scallop" />
          </div>
          <div class="grid grid-cols-2 gap-2">
            <div>
              <label class="block text-[8px] font-mono tracking-widest uppercase mb-1">Price (R)</label>
              <input type="number" id="new-item-price" class="w-full bg-brand-cream border border-brand-charcoal/10 rounded px-2 py-1 focus:outline-none focus:border-brand-gold text-[11px]" placeholder="1250" />
            </div>
            <div>
              <label class="block text-[8px] font-mono tracking-widest uppercase mb-1">Category</label>
              <input type="text" id="new-item-category" class="w-full bg-brand-cream border border-brand-charcoal/10 rounded px-2 py-1 focus:outline-none focus:border-brand-gold text-[11px]" placeholder="SCALLOP" />
            </div>
          </div>
          <div>
            <label class="block text-[8px] font-mono tracking-widest uppercase mb-1">Description</label>
            <input type="text" id="new-item-desc" class="w-full bg-brand-cream border border-brand-charcoal/10 rounded px-2 py-1 focus:outline-none focus:border-brand-gold text-[11px]" placeholder="Sustainably harvested shore remnants polished in double layer gold leaf" />
          </div>
          <div>
            <label class="block text-[8px] font-mono tracking-widest uppercase mb-1">Size Dimensions</label>
            <input type="text" id="new-item-size" class="w-full bg-brand-cream border border-brand-charcoal/10 rounded px-2 py-1 focus:outline-none focus:border-brand-gold text-[11px]" placeholder="MED (9 x 8 cm)" />
          </div>
          <div class="pt-2 flex justify-end space-x-2">
            <button onclick="toggleShellCreatorForm(false)" class="px-3 py-1 text-[9px] font-mono uppercase bg-brand-cream-dark hover:bg-brand-cream text-brand-charcoal rounded">Cancel</button>
            <button onclick="saveNewShellOffline()" class="px-4 py-1 text-[9px] font-mono uppercase bg-brand-gold hover:opacity-90 text-[#FFF] rounded font-bold font-mono">Gild Shell & Save</button>
          </div>
        </div>

        <div id="local-products-list" class="space-y-3.5 border-t border-brand-charcoal/10 pt-4">
          <!-- Populated dynamically -->
        </div>
      </div>

      <!-- BACKUPS TAB CONTENT -->
      <div id="tab-content-backups" class="hidden space-y-6">
        <div class="space-y-1.5 bg-brand-gold/10 border border-brand-gold/25 p-4 rounded card-rounded">
          <h4 class="font-serif italic text-base text-brand-charcoal font-semibold">Gilded Offline Backups</h4>
          <p class="text-[10.5px] text-brand-charcoal-light leading-relaxed">
            Since you are running inside a self-contained local environment, all alterations are immediately committed inside your browser's persistent key-value <strong>localStorage</strong>.
          </p>
        </div>
        
        <div class="space-y-3.5 border-t border-brand-charcoal/10 pt-4">
          <button onclick="triggerUpdatedHTMLExport()" class="w-full py-3.5 bg-brand-gold text-brand-cream hover:bg-brand-charcoal rounded text-[10px] font-mono uppercase tracking-widest font-bold tracking-widest flex items-center justify-center space-x-1 px-4 shadow-sm">
            <svg class="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 21a9.004 9.004 0 008.716-6.747M12 21a9.004 9.004 0 01-8.716-6.747M12 21c2.485 0 4.5-4.03 4.5-9S14.485 3 12 3m0 18c-2.485 0-4.5-4.03-4.5-9s2.015-9 4.5-9m0 0a9.003 9.003 0 013.359.646M12 3a9.003 9.003 0 00-3.359.646" /></svg>
            <span>Update Gilded Replica File (.html)</span>
          </button>
          <button onclick="triggerUpdatedJSONExport()" class="w-full py-3 bg-brand-charcoal text-brand-cream btn-rounded text-[10px] font-mono uppercase tracking-widest hover:bg-brand-charcoal-light hover:text-brand-gold transition-colors font-bold flex items-center justify-center space-x-1 shadow-sm">
            <span>Download Configuration (.json)</span>
          </button>
        </div>

        <div class="space-y-3 border-t border-brand-charcoal/10 pt-5">
          <h5 class="font-serif italic font-semibold text-brand-charcoal text-sm">Upload Preserved Shell Designs</h5>
          <p class="text-[10px] text-brand-charcoal-light leading-relaxed">Upload any previous twanette .html page or .json raw layout here to restore instantly.</p>
          
          <input type="file" id="local-file-importer" accept="application/json, text/html" class="hidden" onchange="importPreservedDocument(this)" />
          <button onclick="document.getElementById('local-file-importer').click();" class="w-full py-3 border border-brand-charcoal/20 hover:border-brand-gold font-mono uppercase text-[9.5px] bg-brand-cream-dark/45 text-brand-charcoal font-bold tracking-widest btn-rounded transition-all">
            Upload Layout Backup File
          </button>
        </div>
        
        <div class="pt-5 border-t border-brand-charcoal/10 text-center">
          <button onclick="factoryResetOffline()" class="text-[8.5px] font-mono uppercase tracking-widest text-red-500 hover:underline">
            ⚡ Clear Offline Cache & Restore Original config
          </button>
        </div>
      </div>

    </div>
  </div>
  <div id="admin-overlay" onclick="closeLocalAdmin()" class="fixed inset-0 z-45 bg-brand-charcoal/40 backdrop-blur-sm opacity-0 pointer-events-none transition-opacity duration-300"></div>

  <!-- Embedded master raw JSON config. Do NOT delete, this provides restoration payload -->
  <script id="twanettes-site-config" type="application/json">
${JSON.stringify(config, null, 2).replace(/</g, '\\u003c').replace(/>/g, '\\u003e')}
  </script>

  <!-- Offline client application logic loops -->
  <script>
    // Load config state securely from applicator restore marker or localStorage offline caches
    let configState = null;
    try {
      const stored = localStorage.getItem('twanettes_site_config_offline');
      if (stored) {
        configState = JSON.parse(stored);
      }
    } catch(e) {}
    
    if (!configState) {
      const payloadText = document.getElementById('twanettes-site-config').textContent;
      configState = JSON.parse(payloadText);
    }
    
    let cart = [];
    try {
      const storedCart = localStorage.getItem('twanettes_cart_items_offline');
      if (storedCart) {
        cart = JSON.parse(storedCart);
      }
    } catch(e) {}

    // Synchronize document colors overrides on load
    applyColorOverrides();

    // Setup Custom Spring Curve Delay Mouse tracker
    setupCustomCursor();
    
    // Core Layout Sections Drawing Loop
    renderSite();

    // Open/Close Administrative Console
    function toggleLocalAdmin() {
      const drawer = document.getElementById('admin-drawer');
      const overlay = document.getElementById('admin-overlay');
      if (drawer.classList.contains('-translate-x-full')) {
        drawer.classList.remove('-translate-x-full');
        overlay.classList.remove('opacity-0', 'pointer-events-none');
        populateAdminFields();
      } else {
        closeLocalAdmin();
      }
    }
    
    function closeLocalAdmin() {
      document.getElementById('admin-drawer').classList.add('-translate-x-full');
      document.getElementById('admin-overlay').classList.add('opacity-0', 'pointer-events-none');
    }
    
    // Drawer Tab Switcher
    function switchAdminTab(slug) {
      ['branding', 'atmosphere', 'catalog', 'backups'].forEach(item => {
        const tabBtn = document.getElementById('tab-btn-' + item);
        const tabContent = document.getElementById('tab-content-' + item);
        if (item === slug) {
          tabBtn.classList.add('border-brand-gold', 'text-brand-charcoal', 'font-bold');
          tabBtn.classList.remove('border-transparent', 'text-brand-charcoal-light');
          tabContent.classList.remove('hidden');
        } else {
          tabBtn.classList.remove('border-brand-gold', 'text-brand-charcoal', 'font-bold');
          tabBtn.classList.add('border-transparent', 'text-brand-charcoal-light');
          tabContent.classList.add('hidden');
        }
      });
    }

    // Populate Input fields in configuration sidebar
    function populateAdminFields() {
      // inputs
      document.getElementById('input-hero-title').value = configState.hero?.title || '';
      document.getElementById('input-hero-subtitle').value = configState.hero?.subtitle || '';
      document.getElementById('input-hero-tag').value = configState.hero?.tag || '';
      document.getElementById('input-about-quote').value = configState.about?.authorQuote || '';
      document.getElementById('input-about-coords').value = configState.about?.coordinates || '';
      
      // colors
      document.getElementById('color-cream').value = configState.colors?.cream || '#FAF7F2';
      document.getElementById('color-cream-dark').value = configState.colors?.creamDark || '#F3EFE9';
      document.getElementById('color-charcoal').value = configState.colors?.charcoal || '#2A323A';
      document.getElementById('color-gold').value = configState.colors?.gold || '#BC9060';
      
      document.getElementById('label-cream').innerText = configState.colors?.cream || '#FAF7F2';
      document.getElementById('label-cream-dark').innerText = configState.colors?.creamDark || '#F3EFE9';
      document.getElementById('label-charcoal').innerText = configState.colors?.charcoal || '#2A323A';
      document.getElementById('label-gold').innerText = configState.colors?.gold || '#BC9060';

      // selects
      document.getElementById('select-corners').value = configState.layout?.cardCornersShape || 'rounded-atelier';
      document.getElementById('select-cols').value = configState.layout?.productsColumns || '3';
      document.getElementById('select-pattern').value = configState.background?.patternType || 'none';

      populateOfflineCatalogList();
    }

    function updateOfflineField(path, value) {
      const keys = path.split('.');
      let current = configState;
      for (let i = 0; i < keys.length - 1; i++) {
        if (!current[keys[i]]) current[keys[i]] = {};
        current = current[keys[i]];
      }
      current[keys[keys.length - 1]] = value;
      
      // Persist in localStorage
      localStorage.setItem('twanettes_site_config_offline', JSON.stringify(configState));
      
      // Instant reload
      renderSite();
    }

    // Color picker realtime overrides
    function applyColorOverride(variable, val) {
      document.documentElement.style.setProperty(variable, val);
      populateAdminFields();
    }
    
    function applyCornersOverride(shape) {
      let btnRad = '0.375rem', cardRad = '0.5rem';
      if (shape === 'sharp-minimal') { btnRad = '0px'; cardRad = '0px'; }
      else if (shape === 'organic-curved') { btnRad = '1.5rem'; cardRad = '2.5rem'; }
      
      document.documentElement.style.setProperty('--btn-radius', btnRad);
      document.documentElement.style.setProperty('--card-radius', cardRad);
    }

    function applyColorOverrides() {
      const r = document.documentElement;
      r.style.setProperty('--brand-cream', configState.colors?.cream || '#FAF7F2');
      r.style.setProperty('--brand-cream-dark', configState.colors?.creamDark || '#F3EFE9');
      r.style.setProperty('--brand-charcoal', configState.colors?.charcoal || '#2A323A');
      r.style.setProperty('--brand-charcoal-light', configState.colors?.charcoalLight || '#4A535C');
      r.style.setProperty('--brand-gold', configState.colors?.gold || '#BC9060');
      r.style.setProperty('--brand-sage', configState.colors?.sage || '#8A9D98');
      
      r.style.setProperty('--font-sans', configState.fonts?.sans || 'Inter');
      r.style.setProperty('--font-serif', configState.fonts?.serif || 'Cormorant Garamond');
      r.style.setProperty('--font-mono', configState.fonts?.mono || 'JetBrains Mono');

      applyCornersOverride(configState.layout?.cardCornersShape || 'rounded-atelier');
    }

    // Populate catalog in control drawer
    function populateOfflineCatalogList() {
      const container = document.getElementById('local-products-list');
      if (!container) return;
      container.innerHTML = '';

      if (!configState.products || configState.products.length === 0) {
        container.innerHTML = '<div class="text-[10px] text-brand-charcoal-light/60 font-mono italic text-center py-4">No active collections listed.</div>';
        return;
      }

      configState.products.forEach((p, idx) => {
        const row = document.createElement('div');
        row.className = "flex items-center justify-between p-2.5 bg-brand-cream-dark/20 border border-brand-charcoal/5 rounded hover:border-brand-gold/20 transition-all";
        
        const isGradient = p.image.includes('bg-') || p.image.includes('from-');
        const mediaTag = isGradient 
          ? '<div class="w-8 h-10 rounded-sm ' + p.image + ' shrink-0"></div>'
          : '<img src="' + p.image + '" class="w-8 h-10 object-cover rounded-sm shrink-0" />';

        row.innerHTML = \`
          <div class="flex items-center space-x-3 min-w-0">
            \${mediaTag}
            <div class="min-w-0">
              <h5 class="font-serif italic text-xs font-semibold text-brand-charcoal truncate">\${p.title}</h5>
              <div class="flex items-center space-x-2 text-[9px] font-mono text-brand-gold mt-0.5">
                <span>R \${p.price.toFixed(2)}</span>
                <span>•</span>
                <span>\${p.size || 'MINI'}</span>
              </div>
            </div>
          </div>
          <button onclick="deleteOfflineShellPiece('\${p.id}')" class="text-red-500 hover:text-red-700 italic font-mono text-[9px] uppercase px-2 py-1 shrink-0">
            Delete
          </button>
        \`;
        container.appendChild(row);
      });
    }

    function toggleShellCreatorForm(state) {
      const el = document.getElementById('form-shell-creator');
      if (state === undefined) el.classList.toggle('hidden');
      else if (state) el.classList.remove('hidden');
      else el.classList.add('hidden');
    }

    function saveNewShellOffline() {
      const title = document.getElementById('new-item-title').value.trim();
      const price = parseFloat(document.getElementById('new-item-price').value) || 0;
      const category = document.getElementById('new-item-category').value.trim().toUpperCase() || 'SCALLOP';
      const desc = document.getElementById('new-item-desc').value.trim() || 'Coastal souvenir handpolished in Melbourne.';
      const size = document.getElementById('new-item-size').value.trim() || 'MINI';

      if (!title) { alert('Please enter a shell piece title before saving.'); return; }

      const newProd = {
         id: 'offline-' + Date.now().toString(36),
         title: title,
         price: price,
         category: category,
         description: desc,
         size: size,
         details: ['Handpicked sustainability credentials', 'gilded meticulous finish', 'Protective glass acrylic glazer'],
         image: 'bg-gradient-to-tr from-brand-gold/20 via-brand-sage/10 to-brand-cream-dark', // default gradient tile
         hoverImage: ''
      };

      if (!configState.products) configState.products = [];
      configState.products.unshift(newProd);
      
      localStorage.setItem('twanettes_site_config_offline', JSON.stringify(configState));
      toggleShellCreatorForm(false);
      populateOfflineCatalogList();
      renderSite();

      // Clear input fields
      document.getElementById('new-item-title').value = '';
      document.getElementById('new-item-price').value = '';
      document.getElementById('new-item-category').value = '';
      document.getElementById('new-item-desc').value = '';
      document.getElementById('new-item-size').value = '';
    }

    function deleteOfflineShellPiece(id) {
      if (confirm('Are you absolutely sure you want to remove this handcrafted creation from your catalog?')) {
        configState.products = configState.products.filter(p => p.id !== id);
        localStorage.setItem('twanettes_site_config_offline', JSON.stringify(configState));
        populateOfflineCatalogList();
        renderSite();
      }
    }

    // Dynamic Section rendering compiler Reactivity loop (100% dynamic HTML builder)
    function renderSite() {
      document.title = configState.hero?.title || "Twanette's Shell Arts";
      
      const headerSlug = document.getElementById('header-slug');
      if (headerSlug) {
        headerSlug.innerText = (configState.hero?.title?.split(" ")?.[0] || "Twanette's").toUpperCase();
      }
      
      const footerTitle = document.getElementById('footer-title');
      if (footerTitle) footerTitle.innerText = configState.hero?.title || "Twanette's Shell Arts";

      const footerHotline = document.getElementById('footer-hotline');
      if (footerHotline) footerHotline.innerText = 'Studio Hotline: ' + whatsappNum;

      // Render custom background pattern overlay
      const bgPattern = document.getElementById('bg-pattern-overlay');
      if (bgPattern) {
        const type = configState.background?.patternType || 'none';
        const opacity = configState.background?.opacity ?? 0.12;
        bgPattern.style.opacity = opacity;
        
        if (type === 'ripple') {
          bgPattern.style.backgroundImage = 'url("data:image/svg+xml,%3Csvg xmlns=\\'http://www.w3.org/2000/svg\\' width=\\'160\\' height=\\'160\\' viewBox=\\'0 0 160 160\\'%3E%3Cpath d=\\'M10 30c0-10 10-20 20-20s20 10 20 20-10 20-20 20-20-10-20-20zm70 70c0-10 10-20 20-20s20 10 20 20-10 20-20 20-20-10-20-20zm-10 40c0-5 5-10 10-10s10 5 10 10-5 10-10 10-10-5-10-10z\\' fill=\\'%23bc9060\\' fill-opacity=\\'0.15\\' fill-rule=\\'evenodd\\'%3E%3C/path%3E%3C/svg%3E")';
        } else if (type === 'paper-grain') {
          bgPattern.style.backgroundImage = 'url("data:image/svg+xml,%3Csvg xmlns=\\'http://www.w3.org/2000/svg\\' width=\\'4\\' height=\\'4\\' viewBox=\\'0 0 4 4\\'%3E%3Cpath d=\\'M1 3h1v1H1V3zm2-2h1v1H2V1z\\' fill=\\'%232a323a\\' fill-opacity=\\'0.15\\' fill-rule=\\'evenodd\\'%3E%3C/path%3E%3C/svg%3E")';
        } else {
          bgPattern.style.backgroundImage = 'none';
        }
      }

      const container = document.getElementById('sections-container');
      if (!container) return;
      container.innerHTML = '';

      const order = configState.layout?.sectionOrder || ['hero', 'products', 'about', 'journal', 'customSections'];
      const visibility = configState.layout?.sectionVisibility || {};

      order.forEach(sectionId => {
        if (visibility[sectionId] === false) return;

        const block = document.createElement('div');
        block.id = 'block-' + sectionId;

        if (sectionId === 'hero') {
          block.innerHTML = buildHeroSection();
        } else if (sectionId === 'products') {
          block.innerHTML = buildProductsSection();
        } else if (sectionId === 'about') {
          block.innerHTML = buildAboutSection();
        } else if (sectionId === 'journal') {
          block.innerHTML = buildJournalSection();
        } else if (sectionId === 'customSections') {
          block.innerHTML = buildCustomSections();
        }

        container.appendChild(block);
      });

      applyColorOverrides();
      updateCartBadge();
    }

    // HERO COMPILER GRID
    function buildHeroSection() {
      const hero = configState.hero || {};
      const layoutStyle = configState.layout?.heroLayoutStyle || 'centered-cinematic';
      
      const mediaHtml = hero.imageUrl 
        ? ((hero.imageUrl.endsWith('.mp4') || hero.imageUrl.startsWith('data:video/'))
          ? '<video src="' + hero.imageUrl + '" class="w-full h-full object-cover opacity-60" autoplay loop muted playsinline></video>'
          : '<img src="' + hero.imageUrl + '" class="w-full h-full object-cover opacity-60" alt="" />')
        : '';

      if (layoutStyle === 'left-split') {
        return \`
          <section class="relative min-h-[90vh] md:min-h-screen flex items-center pt-24 pb-16 px-6 lg:px-16 overflow-hidden">
            <div class="max-w-7xl mx-auto w-full grid grid-cols-1 md:grid-cols-2 gap-12 items-center relative z-20">
              <div class="space-y-6 text-left max-w-xl">
                <div class="inline-block bg-[#FFF]/80 backdrop-blur-md px-3 py-1.5 border border-brand-charcoal/5 rounded text-[8px] font-mono tracking-[0.25em] uppercase text-brand-gold font-bold">
                  \${hero.tag || 'Handcrafted Boutique Homewares'}
                </div>
                <h1 class="font-serif italic text-4xl sm:text-5xl lg:text-6xl font-semibold text-brand-charcoal leading-tight tracking-tight">
                  \${hero.title || "Bespoke Shell Architecture"}
                </h1>
                <p class="text-brand-charcoal-light font-sans text-xs sm:text-sm leading-relaxed">
                  \${hero.subtitle || "Experience the timeless allure of coastal remnants."}
                </p>
                <div class="pt-2 flex flex-col sm:flex-row gap-4">
                  <a href="#catalogue" class="px-8 py-3.5 bg-brand-charcoal hover:bg-brand-charcoal-light text-brand-cream transition-colors text-center btn-rounded text-xs uppercase tracking-widest font-bold font-mono">
                    \${hero.ctaText || 'Explore Collection'}
                  </a>
                  <a href="#about" class="px-8 py-3.5 border border-brand-charcoal/20 bg-brand-cream/60 hover:bg-brand-cream-dark/50 text-brand-charcoal transition-all text-center btn-rounded text-xs uppercase tracking-widest font-bold font-mono">
                    Atelier Story
                  </a>
                </div>
              </div>
              <div class="aspect-[4/5] md:aspect-square w-full bg-brand-cream-dark/20 border border-brand-charcoal/5 card-rounded overflow-hidden shadow-lg select-none">
                \${mediaHtml}
              </div>
            </div>
          </section>
        \`;
      }

      if (layoutStyle === 'editorial-minimal') {
        return \`
          <section class="relative min-h-[85vh] md:min-h-screen flex flex-col justify-between pt-36 pb-16 px-6 lg:px-16 overflow-hidden">
            <div class="max-w-5xl mx-auto w-full space-y-8 relative z-20 text-center my-auto">
              <div class="text-[9px] font-mono tracking-[0.3em] uppercase text-brand-gold font-bold">\${hero.tag || 'SLOW HANDCRAFT'}</div>
              <h1 class="font-serif italic text-4xl sm:text-6xl lg:text-8xl font-light text-brand-charcoal leading-none tracking-tight">
                \${hero.title || "Gilded Sea Remnants"}
              </h1>
              <div class="h-[1px] w-12 bg-brand-gold/70 mx-auto my-6"></div>
              <p class="max-w-xl mx-auto text-brand-charcoal-light text-[11px] font-mono tracking-widest uppercase leading-relaxed">
                \${hero.subtitle || "Sustainably harvested shorepieces handcoated in gold foil details."}
              </p>
              <div class="pt-4">
                <a href="#catalogue" class="px-10 py-3 bg-brand-charcoal hover:bg-[#FAF7F2] hover:text-brand-charcoal border border-brand-charcoal text-[#FAF7F2] transition-colors btn-rounded text-[10px] font-mono uppercase tracking-widest font-bold">
                  \${hero.ctaText || 'Inspect Studio'}
                </a>
              </div>
            </div>
          </section>
        \`;
      }

      // Default Centered Cinematic Cinematic
      return \`
        <section class="relative min-h-[90vh] md:min-h-screen flex items-center justify-center pt-24 pb-16 px-6 overflow-hidden">
          <div class="absolute inset-0 bg-brand-cream-dark/20 z-0 select-none pointer-events-none">
            \${mediaHtml}
          </div>
          <div class="absolute inset-0 bg-gradient-to-t from-brand-cream via-transparent to-transparent z-10 pointer-events-none"></div>
          
          <div class="max-w-4xl mx-auto text-center relative z-20 space-y-6">
            <div class="inline-block bg-[#FFF]/80 backdrop-blur-md px-3 py-1.5 border border-brand-charcoal/5 rounded text-[8px] font-mono tracking-[0.25em] uppercase text-brand-gold font-bold">
              \${hero.tag || 'Handcrafted Boutique Homewares'}
            </div>
            <h1 class="font-serif italic text-4xl sm:text-6xl md:text-7xl font-semibold text-brand-charcoal leading-tight tracking-tight">
              \${hero.title || "Bespoke Shell Architecture"}
            </h1>
            <p class="max-w-2xl mx-auto text-brand-charcoal-light font-sans text-xs sm:text-sm leading-relaxed">
              \${hero.subtitle || "Experience the timeless allure of coastal remnants gilded in gold and brass."}
            </p>
            
            <div class="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4">
              <a href="#catalogue" class="w-full sm:w-auto px-8 py-3.5 bg-brand-charcoal hover:bg-brand-charcoal-light text-[#FAF7F2] transition-colors btn-rounded text-xs uppercase tracking-widest font-bold font-mono">
                \${hero.ctaText || 'Explore Collection'}
              </a>
              <a href="#about" class="w-full sm:w-auto px-8 py-3.5 border border-brand-charcoal/20 bg-brand-cream/60 hover:bg-brand-cream-dark/50 text-brand-charcoal transition-all btn-rounded text-xs uppercase tracking-widest font-bold font-mono">
                Atelier Story
              </a>
            </div>
          </div>
        </section>
      \`;
    }

    // PRODUCTS RENDER CATALOG
    function buildProductsSection() {
      const cols = configState.layout?.productsColumns || 3;
      let gridColClass = 'md:grid-cols-3';
      if (cols === 2) gridColClass = 'md:grid-cols-2';
      else if (cols === 4) gridColClass = 'md:grid-cols-4';

      let itemsHtml = '';
      if (!configState.products || configState.products.length === 0) {
        itemsHtml = '<div class="col-span-full py-16 text-center text-xs font-mono text-brand-charcoal-light/60">Our coastal cache is temporarily empty. check again soon!</div>';
      } else {
        configState.products.forEach(p => {
          const isGradient = p.image.includes('bg-') || p.image.includes('from-');
          const imageTag = isGradient
            ? '<div class="absolute inset-0 ' + p.image + '"></div>'
            : '<img class="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105" src="' + p.image + '" alt="' + p.title + '" />';

          itemsHtml += \`
            <div class="group border border-brand-charcoal/5 bg-brand-cream rounded h-full flex flex-col justify-between overflow-hidden shadow-sm hover:shadow-md transition-shadow duration-500">
              <div class="aspect-[4/5] relative bg-brand-cream-dark/20 flex items-center justify-center overflow-hidden cursor-pointer" onclick="openProductModal('\${p.id}')">
                \${imageTag}
                <div class="absolute inset-0 bg-[#2A323A]/5"></div>
                <div class="absolute top-4 left-4 z-10 bg-brand-cream/80 backdrop-blur-sm px-2 py-0.5 border border-brand-charcoal/5 rounded text-[8px] font-mono uppercase tracking-widest font-bold text-brand-gold">\${p.category}</div>
              </div>
              <div class="p-5 flex-grow flex flex-col justify-between space-y-4">
                <div class="space-y-1">
                  <h3 class="font-serif italic text-base text-brand-charcoal font-semibold cursor-pointer hover:text-brand-gold transition-colors" onclick="openProductModal('\${p.id}')">\${p.title}</h3>
                  <p class="text-[11px] text-brand-charcoal-light leading-relaxed font-sans">\${p.description}</p>
                </div>
                <div class="flex items-center justify-between pt-3 border-t border-brand-charcoal/5">
                  <div class="flex flex-col text-left">
                    <span class="text-[8px] font-mono uppercase text-brand-charcoal-light/60">Value</span>
                    <span class="font-serif text-sm font-semibold text-brand-charcoal">R \${p.price.toFixed(2)}</span>
                  </div>
                  <button onclick="addToCart('\${p.id}')" class="text-[9px] font-mono tracking-wider uppercase bg-brand-charcoal text-[#FFF] hover:bg-brand-charcoal-light px-3.5 py-2 rounded font-bold transition-transform active:scale-[0.98]">Add to Bag</button>
                </div>
              </div>
            </div>
          \`;
        });
      }

      return \`
        <section id="catalogue" class="py-24 px-6 max-w-7xl mx-auto space-y-16">
          <div class="text-center space-y-2">
            <h2 class="font-serif italic text-3xl sm:text-4xl text-brand-charcoal font-semibold">The Core Collection</h2>
            <p class="text-brand-charcoal-light text-[9px] font-mono tracking-widest uppercase font-bold">Slow-Gilded Pieces Made to Last</p>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 \${gridColClass} gap-8">
            \${itemsHtml}
          </div>
        </section>
      \`;
    }

    function textTruncate(str) {
      return str;
    }

    // ABOUT SECTION COMPILER
    function buildAboutSection() {
      const about = configState.about || {};
      const mediaHtml = about.imageUrl 
        ? ((about.imageUrl.endsWith('.mp4') || about.imageUrl.startsWith('data:video/'))
          ? '<video src="' + about.imageUrl + '" class="w-full h-full object-cover transition-transform" autoplay loop muted playsinline></video>'
          : '<img src="' + about.imageUrl + '" class="w-full h-full object-cover transition-transform" />')
        : '';

      let pillarsHtml = '';
      (about.pillars || []).forEach(p => {
        pillarsHtml += \`
          <div class="space-y-1">
            <h5 class="font-serif italic text-[14px] text-brand-charcoal font-semibold">\${p.title}</h5>
            <p class="text-brand-charcoal-light text-[11px] leading-relaxed font-sans">\${p.desc}</p>
          </div>
        \`;
      });

      return \`
        <section id="about" class="bg-brand-cream-dark/30 py-24 px-6 border-y border-brand-charcoal/5">
          <div class="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div class="space-y-6">
              <span class="text-brand-gold text-[10px] font-mono tracking-widest uppercase font-bold">\${about.tag || 'ABOUT THE ATELIER'}</span>
              <h3 class="font-serif italic text-3xl sm:text-4xl text-brand-charcoal font-semibold">\${about.title || 'The Slow Craft Movement'}</h3>
              <p class="text-brand-charcoal-light text-xs sm:text-sm leading-relaxed font-sans">\${about.subtitle || 'Sustainability guidelines shape our coastal collection, ensuring fragments are handpicked responsibly.'}</p>
              
              <blockquote class="border-l-2 border-brand-gold/45 pl-4 py-1.5 italic font-serif text-brand-charcoal/80 text-sm">
                "\${about.authorQuote || 'Tides move on ocean time, and so do we.'}"
              </blockquote>
              
              <div class="grid grid-cols-2 gap-6 pt-4">
                \${pillarsHtml}
              </div>
            </div>
            <div class="aspect-[4/5] card-rounded overflow-hidden shadow-md border border-brand-charcoal/5 relative select-none">
              \${mediaHtml}
              \${about.coordinates ? \`
                <div class="absolute bottom-4 left-4 bg-brand-cream/80 backdrop-blur-sm border border-brand-charcoal/5 text-[9px] font-mono tracking-widest uppercase p-2 rounded text-brand-gold font-bold">
                  \${about.coordinates}
                </div>
              \` : ''}
            </div>
          </div>
        </section>
      \`;
    }

    // JOURNAL SECTION COMPILER
    function buildJournalSection() {
      let essaysHtml = '';
      if (!configState.essays || configState.essays.length === 0) {
        essaysHtml = '<div class="col-span-full py-10 text-center text-xs font-mono text-brand-charcoal-light/40 italic">Nothing published yet into the journal.</div>';
      } else {
        configState.essays.forEach(story => {
          essaysHtml += \`
            <div class="p-6 bg-brand-cream-dark/20 border border-brand-charcoal/5 card-rounded space-y-4 hover:border-brand-gold/30 transition-all duration-300">
              <div class="flex items-center justify-between text-[9px] font-mono tracking-wider uppercase text-brand-gold">
                <span>\${story.tag}</span>
                <span>\${story.readTime || '3 MIN'}</span>
              </div>
              <h4 class="font-serif italic text-lg text-brand-charcoal font-semibold">\${story.title}</h4>
              <p class="text-brand-charcoal-light text-xs leading-relaxed font-sans">\${story.summary}</p>
              <div class="pt-2">
                <span class="text-[9px] font-mono tracking-widest uppercase text-brand-charcoal font-bold">Read Essay &rarr;</span>
              </div>
            </div>
          \`;
        });
      }

      return \`
        <section id="journal" class="py-24 px-6 max-w-7xl mx-auto space-y-16">
          <div class="text-center space-y-2">
            <span class="text-brand-gold text-[10px] font-mono tracking-widest uppercase font-bold">WRITING FROM THE COAST</span>
            <h3 class="font-serif italic text-3xl sm:text-4xl text-brand-charcoal font-semibold">Boutique Tidelines & Essays</h3>
          </div>
          <div class="grid grid-cols-1 md:grid-cols-3 gap-8">
            \${essaysHtml}
          </div>
        </section>
      \`;
    }

    // CUSTOM SECTIONS COMPILER
    function buildCustomSections() {
      if (!configState.customSections) return '';
      
      let html = '';
      configState.customSections.filter(s => s.active).forEach(section => {
        let parsed = {};
        try { parsed = JSON.parse(section.contentJson); } catch (e) {}

        if (section.contentType === 'faq') {
          const items = parsed.items || parsed.faqs || [];
          let faqRows = '';
          items.forEach(it => {
            const heading = it.q || it.question || 'Studio Query';
            const answer = it.a || it.answer || 'Details.';
            faqRows += \`
              <div class="border-b border-brand-charcoal/10 pb-4">
                <h5 class="font-serif italic font-medium text-brand-charcoal text-base mb-1.5">\${heading}</h5>
                <p class="text-brand-charcoal-light text-xs sm:text-sm leading-relaxed font-sans">\${answer}</p>
              </div>
            \`;
          });
          
          html += \`
            <section class="bg-brand-cream py-24 px-6 border-t border-brand-charcoal/5 max-w-4xl mx-auto space-y-8">
              <div class="space-y-2 text-center">
                <h4 class="font-serif italic text-2xl text-brand-charcoal font-semibold">\${section.title}</h4>
                <p class="text-brand-charcoal-light text-[9px] font-mono tracking-widest uppercase font-bold">\${section.subtitle || "FAQ"}</p>
              </div>
              <div class="space-y-5 pt-6">
                \${faqRows}
              </div>
            </section>
          \`;
        }

        else if (section.contentType === 'contact') {
          html += \`
            <section class="bg-[#FAF7F2] py-24 px-6 border-t border-brand-charcoal/5">
              <div class="max-w-4xl mx-auto text-center space-y-6">
                <h4 class="font-serif italic text-2xl text-brand-charcoal font-semibold">\${section.title}</h4>
                <p class="text-brand-charcoal-light text-xs max-w-lg mx-auto font-sans leading-relaxed">\${section.subtitle || ''}</p>
                <div class="flex flex-col sm:flex-row justify-center items-center gap-6 pt-4 text-xs font-mono tracking-wider font-bold">
                  <div>EMAIL: hello@twanetteshells.com</div>
                  <div class="hidden sm:block text-brand-gold">•</div>
                  <div>WHATSAPP: wa.me/\${whatsappNum}</div>
                </div>
              </div>
            </section>
          \`;
        }

        else if (section.contentType === 'bento') {
          let cardsHtml = '';
          const items = parsed.cards || [];
          items.forEach(card => {
            cardsHtml += \`
              <div class="p-6 rounded-lg border border-brand-charcoal/5 flex flex-col justify-between \${card.highlight ? 'bg-brand-charcoal text-brand-cream md:col-span-2' : 'bg-brand-cream-dark'}" style="min-height: 220px;">
                <div class="space-y-2 text-left">
                  <span class="text-[10px] font-mono tracking-widest uppercase \${card.highlight ? 'text-brand-gold' : 'text-brand-charcoal/45'} font-bold">
                    \${card.badge || 'ATELIER CARD'}
                  </span>
                  <h4 class="font-serif italic text-2xl \${card.highlight ? 'text-brand-cream' : 'text-brand-charcoal'} font-semibold">
                    \${card.header || 'Key Feature'}
                  </h4>
                  <p class="text-xs leading-relaxed \${card.highlight ? 'text-brand-cream/80' : 'text-brand-charcoal-light'} font-sans">
                    \${card.text || 'Gilded details.'}
                  </p>
                </div>
                \${card.ctaText ? \`
                  <div class="pt-4 border-t border-brand-charcoal/5 mt-4 text-left">
                    <button class="text-[9px] uppercase font-sans font-bold tracking-widest flex items-center space-x-1.5 \${card.highlight ? 'text-brand-gold hover:text-[#FFF]' : 'text-brand-charcoal hover:text-brand-gold'}">
                      <span>\${card.ctaText}</span>
                      <svg class="w-3 h-3" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M9 5l7 7-7 7" /></svg>
                    </button>
                  </div>
                \` : ''}
              </div>
            \`;
          });

          html += \`
            <section class="border-t border-brand-charcoal/5 py-24 px-6 max-w-7xl mx-auto space-y-12">
              <div class="text-left space-y-1">
                <span class="text-brand-gold text-[10px] font-mono tracking-widest uppercase font-bold">\${section.subtitle || "BENTO HIGHLIGHTS"}</span>
                <h4 class="font-serif italic text-3xl sm:text-4xl text-brand-charcoal font-semibold">\${section.title}</h4>
              </div>
              <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
                \${cardsHtml}
              </div>
            </section>
          \`;
        }

        else {
          html += \`
            <section class="py-16 px-6 max-w-4xl mx-auto text-center border-t border-brand-charcoal/5">
              <h4 class="font-serif italic text-xl sm:text-2xl text-brand-charcoal mb-4 font-semibold">\${section.title}</h4>
              <p class="text-brand-charcoal-light text-xs sm:text-sm max-w-2xl mx-auto leading-relaxed font-sans">\${section.subtitle || ''}</p>
            </section>
          \`;
        }
      });

      return html;
    }

    // Dynamic Cart Badge Updates
    function updateCartBadge() {
      const badge = document.getElementById('cart-badge');
      if (badge) {
        const count = cart.reduce((acc, it) => acc + it.quantity, 0);
        badge.innerText = count;
      }
    }

    // Render sliding cart Drawer Items
    function renderCart() {
      const parent = document.getElementById('cart-items');
      const subtotalEl = document.getElementById('cart-subtotal');
      if (!parent || !subtotalEl) return;
      parent.innerHTML = '';
      
      let subtotal = 0;
      
      if (cart.length === 0) {
        parent.innerHTML = \`<div class="text-center py-12 text-brand-charcoal-light/60 font-mono text-xs">Your bag is empty.</div>\`;
        subtotalEl.innerText = 'R 0.00';
        updateCartBadge();
        return;
      }
      
      cart.forEach((it, idx) => {
        const p = configState.products?.find(prod => prod.id === it.product?.id) || it.product;
        subtotal += p.price * it.quantity;
        
        const isGradient = p.image.includes('bg-') || p.image.includes('from-');
        const mediaHtml = isGradient 
          ? \`<div class="absolute inset-0 rounded-sm \${p.image}"></div>\`
          : \`<img src="\${p.image}" class="absolute inset-0 w-full h-full object-cover rounded-sm" />\`;

        const row = document.createElement('div');
        row.className = "flex items-start justify-between space-x-4 border-b border-brand-charcoal/5 pb-4 text-left";
        row.innerHTML = \`
          <div class="w-12 h-14 bg-brand-cream-dark/20 border border-brand-charcoal/5 rounded-sm overflow-hidden relative shrink-0">
            \${mediaHtml}
          </div>
          <div class="flex-grow min-w-0">
            <h5 class="font-serif italic font-semibold text-xs text-brand-charcoal truncate">\${p.title}</h5>
            <p class="text-[9px] font-mono uppercase tracking-widest text-[#B28A55] mt-0.5 font-bold">SIZE: \${sFormatSize(p.size)}</p>
            <div class="flex items-center space-x-3 mt-2">
              <button onclick="changeQty(\${idx}, -1)" class="w-4 h-4 flex items-center justify-center border border-brand-charcoal/20 hover:border-brand-gold rounded font-bold text-[10px]">-</button>
              <span class="text-[10px] font-mono font-bold">\${it.quantity}</span>
              <button onclick="changeQty(\${idx}, 1)" class="w-4 h-4 flex items-center justify-center border border-brand-charcoal/20 hover:border-brand-gold rounded font-bold text-[10px]">+</button>
            </div>
          </div>
          <div class="text-right min-w-[70px]">
            <div class="font-serif text-xs font-semibold text-brand-charcoal">R \${(p.price * it.quantity).toFixed(2)}</div>
            <button onclick="removeFromCart('\${p.id}')" class="text-[8px] font-mono uppercase text-red-500 mt-2 hover:underline">Remove</button>
          </div>
        \`;
        parent.appendChild(row);
      });
      
      subtotalEl.innerText = 'R ' + subtotal.toFixed(2);
      updateCartBadge();
    }

    function sFormatSize(slug) {
      if (!slug) return 'MINI';
      return slug.toUpperCase();
    }
    
    function addToCart(id) {
      const p = configState.products?.find(prod => prod.id === id);
      if (!p) return;
      const existing = cart.find(it => it.product?.id === id);
      if (existing) {
        existing.quantity += 1;
      } else {
        cart.push({ product: p, quantity: 1 });
      }
      localStorage.setItem('twanettes_cart_items_offline', JSON.stringify(cart));
      renderCart();
      openCart();
    }
    
    function removeFromCart(id) {
      cart = cart.filter(it => it.product?.id !== id);
      localStorage.setItem('twanettes_cart_items_offline', JSON.stringify(cart));
      renderCart();
    }

    function changeQty(idx, delta) {
      if (!cart[idx]) return;
      cart[idx].quantity += delta;
      if (cart[idx].quantity <= 0) {
        cart.splice(idx, 1);
      }
      localStorage.setItem('twanettes_cart_items_offline', JSON.stringify(cart));
      renderCart();
    }
    
    function openCart() {
      document.getElementById('cart-drawer').classList.remove('translate-x-full');
      document.getElementById('cart-overlay').classList.remove('opacity-0', 'pointer-events-none');
    }
    
    function closeCart() {
      document.getElementById('cart-drawer').classList.add('translate-x-full');
      document.getElementById('cart-overlay').classList.add('opacity-0', 'pointer-events-none');
    }
    
    function checkoutWhatsApp() {
      if (cart.length === 0) {
        alert('Please add items to your luggage bag before compiling order.');
        return;
      }
      
      const subtotal = cart.reduce((acc, it) => {
        const p = configState.products?.find(prod => prod.id === it.product?.id) || it.product;
        return acc + (p.price * it.quantity);
      }, 0);
      
      const orderItemsText = cart.map(it => {
        const p = configState.products?.find(prod => prod.id === it.product?.id) || it.product;
        return \`• * \${p.title} *\\n  _Qty: \${it.quantity} | Size: \${p.size || 'MINI'}_\\n  Price: R \${(p.price * it.quantity).toFixed(2)}\`;
      }).join('\\n\\n');

      const messageTemplate = \`*TWANETTE'S SHELL ARTS — OFFLINE ORDER* 🐚✨\\n\\n*ORDER LIST:*\\n\${orderItemsText}\\n\\n*SUMMARY DETAILS:*\\n• Subtotal: R \${subtotal.toFixed(2)}\\n• Pickup Fee: COMPLIMENTARY\\n• *TOTAL VALUE:* *R \${subtotal.toFixed(2)}*\\n\\n*Hello! I have precompiled this cart from an exported offline-design HTML backup of your studio catalog.*\\n🌊\`;
      
      const encodedMessage = encodeURIComponent(messageTemplate);
      const whatsappLink = \`https://wa.me/\${whatsappNum}?text=\${encodedMessage}\`;
      window.open(whatsappLink, '_blank');
    }

    // Render Product Focus Modal Info
    let activeModalProduct = null;
    function openProductModal(id) {
      const p = configState.products?.find(prod => prod.id === id);
      if (!p) return;
      
      activeModalProduct = p;
      
      document.getElementById('modal-title').innerText = p.title;
      document.getElementById('modal-category').innerText = p.category;
      document.getElementById('modal-size').innerText = 'SIZE: ' + (p.size || 'MINI').toUpperCase();
      document.getElementById('modal-desc').innerText = p.description;
      document.getElementById('modal-price').innerText = 'R ' + p.price.toFixed(2);
      
      const isGradient = p.image.includes('bg-') || p.image.includes('from-');
      const imgEl = document.getElementById('modal-img');
      const bgBlock = document.getElementById('modal-bg-img');
      if (isGradient) {
        imgEl.classList.add('hidden');
        bgBlock.classList.remove('hidden');
        bgBlock.className = 'absolute inset-0 ' + p.image;
      } else {
        bgBlock.classList.add('hidden');
        imgEl.classList.remove('hidden');
        imgEl.src = p.image;
      }
      
      // Bullets dynamic
      const bulletParent = document.getElementById('modal-bullets');
      bulletParent.innerHTML = '';
      const detailsArray = p.details || ['Hand-gilded utilizing genuine metal layers', 'Sustenance certified beach collection', 'Protected coat layer'];
      detailsArray.forEach(text => {
        const li = document.createElement('li');
        li.className = "flex items-center space-x-2 text-[11px] text-brand-charcoal-light text-left";
        li.innerHTML = \`
          <svg class="w-3 h-3 text-brand-gold shrink-0" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7"></path></svg>
          <span class="font-sans">\${text}</span>
        \`;
        bulletParent.appendChild(li);
      });
      
      const addBtn = document.getElementById('modal-add-btn');
      addBtn.onclick = () => {
        addToCart(id);
        closeProductModal();
      };
      
      const modal = document.getElementById('product-modal');
      modal.classList.remove('opacity-0', 'pointer-events-none');
    }
    
    function closeProductModal() {
      const modal = document.getElementById('product-modal');
      modal.classList.add('opacity-0', 'pointer-events-none');
    }

    // Zoom magnifier interaction on modal image context
    const zoomContainer = document.getElementById('modal-image-zoom-container');
    const zoomImg = document.getElementById('modal-img');
    const zoomBg = document.getElementById('modal-bg-img');

    if (zoomContainer) {
      function getCalculatedPosition(e, targetRect) {
        let x = ((e.clientX - targetRect.left) / targetRect.width) * 100;
        let y = ((e.clientY - targetRect.top) / targetRect.height) * 100;
        return {
          x: Math.max(0, Math.min(100, x)),
          y: Math.max(0, Math.min(100, y))
        };
      }

      function handleZoomMove(e) {
        const rect = zoomContainer.getBoundingClientRect();
        const pos = getCalculatedPosition(e, rect);
        
        const activeImg = zoomImg.classList.contains('hidden') ? zoomBg : zoomImg;
        activeImg.style.transformOrigin = \`\${pos.x}% \${pos.y}%\`;
        activeImg.style.transform = 'scale(2.3)';
        activeImg.style.transition = 'none';
      }

      function handleZoomLeave() {
        const activeImg = zoomImg.classList.contains('hidden') ? zoomBg : zoomImg;
        activeImg.style.transform = 'scale(1)';
        activeImg.style.transition = 'transform 0.4s ease';
      }

      zoomContainer.addEventListener('mousemove', handleZoomMove);
      zoomContainer.addEventListener('mouseleave', handleZoomLeave);
      
      // Touch support
      zoomContainer.addEventListener('touchmove', function(e) {
        if (e.touches.length > 0) {
          const touch = e.touches[0];
          const rect = zoomContainer.getBoundingClientRect();
          const pos = getCalculatedPosition(touch, rect);
          
          const activeImg = zoomImg.classList.contains('hidden') ? zoomBg : zoomImg;
          activeImg.style.transformOrigin = \`\${pos.x}% \${pos.y}%\`;
          activeImg.style.transform = 'scale(2.3)';
          activeImg.style.transition = 'none';
        }
      });
      zoomContainer.addEventListener('touchend', handleZoomLeave);
    }

    // Keyboard Shortcuts bindings [C: Cart, A: Admin, Esc: Close]
    window.addEventListener('keydown', (e) => {
      const activeEl = document.activeElement;
      if (activeEl && (activeEl.tagName === 'INPUT' || activeEl.tagName === 'TEXTAREA')) return;

      const key = e.key.toLowerCase();
      if (key === 'escape') {
        closeProductModal();
        closeCart();
        closeLocalAdmin();
      } else if (key === 'c') {
        openCart();
      } else if (key === 'a') {
        toggleLocalAdmin();
      }
    });

    // Custom Mouse trail loop logic using linear interpolation spring animations
    function setupCustomCursor() {
      const ring = document.getElementById('custom-cursor-ring');
      const dot = document.getElementById('custom-cursor-dot');
      let cursorX = -100, cursorY = -100;
      let ringX = -100, ringY = -100;

      if (ring && dot) {
        window.addEventListener('mousemove', (e) => {
          cursorX = e.clientX;
          cursorY = e.clientY;
          dot.style.left = cursorX + 'px';
          dot.style.top = cursorY + 'px';
        });

        function tick() {
          const lerp = 0.16; // spring rate
          ringX += (cursorX - ringX) * lerp;
          ringY += (cursorY - ringY) * lerp;
          ring.style.left = ringX + 'px';
          ring.style.top = ringY + 'px';
          requestAnimationFrame(tick);
        }
        requestAnimationFrame(tick);

        // Hover enlargers
        window.addEventListener('mousedown', () => {
          ring.style.transform = 'translate(-50%, -50%) scale(0.7)';
          ring.style.backgroundColor = 'rgba(188, 144, 96, 0.15)';
        });
        window.addEventListener('mouseup', () => {
          ring.style.transform = 'translate(-50%, -50%) scale(1)';
          ring.style.backgroundColor = 'transparent';
        });

        document.addEventListener('mouseover', (e) => {
          const t = e.target;
          if (t && (
            t.tagName === 'BUTTON' || 
            t.tagName === 'A' || 
            t.closest('button') || 
            t.closest('a') || 
            t.classList.contains('cursor-pointer')
          )) {
            ring.style.transform = 'translate(-50%, -50%) scale(1.4)';
            ring.style.borderColor = 'var(--brand-gold)';
            ring.style.backgroundColor = 'rgba(42, 50, 58, 0.04)';
          } else {
            ring.style.transform = 'translate(-50%, -50%) scale(1)';
            ring.style.borderColor = 'var(--brand-charcoal)';
            ring.style.backgroundColor = 'transparent';
          }
        });
      }
    }

    // FACTORY RESET
    function factoryResetOffline() {
      if (confirm('Clear all your local offline changes and reset back to original exported layout?')) {
        localStorage.removeItem('twanettes_site_config_offline');
        location.reload();
      }
    }

    // UPLOAD RESTORE FILE
    function importPreservedDocument(input) {
      const file = input.files?.[0];
      if (!file) return;

      const fileReader = new FileReader();
      fileReader.onload = function(event) {
        try {
          const raw = event.target.result;
          let parsed = null;

          if (file.name.endsWith('.html') || raw.trim().startsWith('<')) {
            const match = raw.match(new RegExp('<script\\\\s+id="twanettes-site-config"\\\\s+type="application/json">([\\\\s\\\\S]*?)<' + '/script>'));
            if (match && match[1]) {
              parsed = JSON.parse(match[1].trim());
            } else {
              throw new Error('Active configuration payload tag not found in upload.');
            }
          } else {
            parsed = JSON.parse(raw);
          }

          if (parsed && parsed.colors && parsed.products) {
            configState = parsed;
            localStorage.setItem('twanettes_site_config_offline', JSON.stringify(configState));
            location.reload();
          } else {
            alert('Invalid twanettes data format.');
          }
        } catch(e) {
          alert('Failed to parse upload: ' + e.message);
        }
      };
      fileReader.readAsText(file);
    }

    // DYNAMIC RE-EXPORT HTML / JSON OFFLINE!
    function triggerUpdatedJSONExport() {
      const json = JSON.stringify(configState, null, 2);
      const blob = new Blob([json], { type: 'application/json' });
      const dl = document.createElement('a');
      dl.href = URL.createObjectURL(blob);
      dl.setAttribute('download', 'twanette_site_design_backup.json');
      dl.click();
    }

    function triggerUpdatedHTMLExport() {
      // Compiles an updated standalone HTML template injecting the active configState!
      const currentConfigStr = JSON.stringify(configState, null, 2);
      
      // Duplicate this template or fetch dynamic parts.
      // We can elegantly compile the updated static HTML offline by taking the original template structure
      // and overwriting the Embedded Master JSON config payload inside "#twanettes-site-config".
      // Also we preserve exact modifications!
      
      // Let's scrape the current document's full raw structure:
      const docHtml = document.documentElement.outerHTML;
      
      // Locate "#twanettes-site-config" inside the final HTML string and cleanly replace its contents!
      const regex = new RegExp('(<script\\\\s+id="twanettes-site-config"\\\\s+type="application/json">)([\\\\s\\\\S]*?)(<' + '/script>)');
      
      let updatedHtml = docHtml;
      if (regex.test(docHtml)) {
        updatedHtml = docHtml.replace(regex, \`$1\\n\${currentConfigStr.replace(/</g, '\\\\u003c').replace(/>/g, '\\\\u003e')}\\n$3\`);
      }
      
      const fullContent = '<!DOCTYPE html>\\n' + updatedHtml;
      const blob = new Blob([fullContent], { type: 'text/html;charset=utf-8' });
      const dl = document.createElement('a');
      dl.href = URL.createObjectURL(blob);
      dl.setAttribute('download', 'twanettes_site_design.html');
      dl.click();
    }

    // Run setup and catalog listing
    renderCart();
  </script>
</body>
</html>`;
}
