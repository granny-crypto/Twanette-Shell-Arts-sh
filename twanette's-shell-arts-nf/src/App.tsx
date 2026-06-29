import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import Header from './components/Header';
import Hero from './components/Hero';
import FeaturedProducts from './components/FeaturedProducts';
import AboutSection from './components/AboutSection';
import JournalSection from './components/JournalSection';
import CustomSectionsView from './components/CustomSectionsView';
import Footer from './components/Footer';
import CartDrawer from './components/CartDrawer';
import CheckoutModal from './components/CheckoutModal';
import ProductDetailModal from './components/ProductDetailModal';
import AdminPanel from './components/AdminPanel';
import CustomCursor from './components/CustomCursor';
import LoopingVideo from './components/LoopingVideo';
import NotificationToast from './components/NotificationToast';
import UserAccountModal from './components/UserAccountModal';
import LoginWarningModal from './components/LoginWarningModal';
import CustomAlertModal from './components/CustomAlertModal';
import { CartItem, Product, SiteConfig, isVideoUrl, UserAccount, SavedOrder, GlobalOrder } from './types';
import { DEFAULT_SITE_CONFIG } from './defaultConfig';
import { useMediaUrl } from './utils/dbStorage';
import { subscribeSiteConfig, saveSiteConfig, saveUserAccount, saveGlobalOrder } from './firebase';
import { 
  Language, 
  getTranslatedProduct, 
  getTranslatedStory, 
  getTranslatedCustomSection, 
  getTranslatedHero, 
  getTranslatedAbout 
} from './utils/translations';

export default function App() {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [toasts, setToasts] = useState<Array<{ id: string; product: Product }>>([]);

  // Language management state (automatically on Afrikaans 'af' by default as requested)
  const [currentLanguage, setCurrentLanguage] = useState<Language>(() => {
    const cached = localStorage.getItem('twanettes_language');
    return (cached as Language) || 'af';
  });

  useEffect(() => {
    localStorage.setItem('twanettes_language', currentLanguage);
  }, [currentLanguage]);

  // User Authentication & Session States
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(() => {
    const cached = localStorage.getItem('twanettes_logged_in_user');
    if (cached) {
      try {
        return JSON.parse(cached);
      } catch (e) {
        console.error('Failed to parse cached logged in user:', e);
      }
    }
    return null;
  });
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isWarningOpen, setIsWarningOpen] = useState(false);
  const [pendingProduct, setPendingProduct] = useState<Product | null>(null);

  // Custom alert state
  const [customAlert, setCustomAlert] = useState<{ message: string; type: 'info' | 'error' | 'success' } | null>(null);

  // Hook into window.alert to display beautiful CustomAlertModal and avoid cross-origin iframe security errors
  useEffect(() => {
    const handleAlert = (message: string) => {
      let type: 'info' | 'error' | 'success' = 'info';
      const msgLower = message.toLowerCase();
      if (
        msgLower.includes('error') || 
        msgLower.includes('invalid') || 
        msgLower.includes('warning') || 
        msgLower.includes('please') || 
        msgLower.includes('must be') || 
        msgLower.includes('fail')
      ) {
        type = 'error';
      } else if (
        msgLower.includes('success') || 
        msgLower.includes('thank you') || 
        msgLower.includes('baie dankie') || 
        msgLower.includes('saved') || 
        msgLower.includes('stoor') || 
        msgLower.includes('successfully') || 
        msgLower.includes('welkom') || 
        msgLower.includes('ingeskryf')
      ) {
        type = 'success';
      }
      setCustomAlert({ message, type });
    };

    window.alert = handleAlert;
  }, []);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('twanettes_logged_in_user', JSON.stringify(currentUser));
    } else {
      localStorage.removeItem('twanettes_logged_in_user');
    }
  }, [currentUser]);

  // Custom Dynamic Website SiteConfig State
  const [config, setConfig] = useState<SiteConfig>(() => {
    const cached = localStorage.getItem('twanettes_site_config');
    if (cached) {
      try {
        return JSON.parse(cached);
      } catch (e) {
        console.error('Failed to parse cached site configuration:', e);
      }
    }
    return DEFAULT_SITE_CONFIG;
  });

  // Real-time Cloud database sync for global configuration
  useEffect(() => {
    const unsubscribe = subscribeSiteConfig((cloudConfig) => {
      if (cloudConfig) {
        setConfig(cloudConfig);
      } else {
        // Seed initial config to Cloud database if empty
        saveSiteConfig(DEFAULT_SITE_CONFIG).catch((err) => {
          console.error('Could not seed default configuration:', err);
        });
      }
    });
    return () => unsubscribe();
  }, []);

  const handleUpdateConfig = (updater: SiteConfig | ((prev: SiteConfig) => SiteConfig)) => {
    setConfig((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      // Sync to Cloud Firestore
      saveSiteConfig(next).catch((err) => {
        console.error('Error syncing config to Firestore:', err);
      });
      return next;
    });
  };

  const backgroundUrl = useMediaUrl(config.background?.imageUrl);
  const DEFAULT_BACKDROP_VIDEO = 'https://assets.mixkit.co/videos/preview/mixkit-waves-crashing-on-the-shore-at-sunset-1216-large.mp4';
  const activeBackgroundUrl = backgroundUrl || DEFAULT_BACKDROP_VIDEO;
  const isVideo = isVideoUrl(config.background?.imageUrl || DEFAULT_BACKDROP_VIDEO);

  // Dynamically Sync Site configuration to localStorage with try-catch to prevent QuotaExceededError crashes
  useEffect(() => {
    try {
      localStorage.setItem('twanettes_site_config', JSON.stringify(config));
    } catch (e) {
      console.warn('LocalStorage quota limit reached while saving config:', e);
      if (e instanceof Error && e.name === 'QuotaExceededError') {
        alert("Atelier Warning: The design modifications exceed the local browser cache capacity (5MB limit). Consider using online image URL links for high-resolution graphics to save storage space.");
      }
    }
  }, [config]);

  // Dynamically Inject Theme CSS Var Custom Properties for live styling updates
  useEffect(() => {
    const styleId = 'custom-theme-variables';
    let styleElement = document.getElementById(styleId);
    if (!styleElement) {
      styleElement = document.createElement('style');
      styleElement.id = styleId;
      document.head.appendChild(styleElement);
    }
    styleElement.innerHTML = `
      :root {
        --color-brand-cream: ${config.colors.cream};
        --color-brand-cream-dark: ${config.colors.creamDark};
        --color-brand-charcoal: ${config.colors.charcoal};
        --color-brand-charcoal-light: ${config.colors.charcoalLight};
        --color-brand-gold: ${config.colors.gold};
        --color-brand-sage: ${config.colors.sage};
        
        --font-sans: "${config.fonts.sans}", ui-sans-serif, system-ui, sans-serif;
        --font-serif: "${config.fonts.serif}", Georgia, serif;
        --font-mono: "${config.fonts.mono}", ui-monospace, SFMono-Regular, monospace;
      }
    `;
  }, [config.colors, config.fonts]);

  // Dynamic Google Font Loader Injector
  useEffect(() => {
    const linkId = 'google-fonts-custom-link';
    let linkElement = document.getElementById(linkId) as HTMLLinkElement | null;
    if (!linkElement) {
      linkElement = document.createElement('link');
      linkElement.id = linkId;
      linkElement.rel = 'stylesheet';
      document.head.appendChild(linkElement);
    }
    const fontsToLoad = [config.fonts.sans, config.fonts.serif, config.fonts.mono]
      .map((f) => f.replace(/ /g, '+'))
      .join('&family=');
    linkElement.href = `https://fonts.googleapis.com/css2?family=${fontsToLoad}:ital,wght@0,300;0,400;0,500;0,600;0,700;1,300;1,400;1,500&display=swap`;
  }, [config.fonts]);

  // Retrieve or initialize the destination WhatsApp number (default: South Africa 078 055 7638)
  const [whatsappNumber, setWhatsappNumber] = useState(() => {
    const cached = localStorage.getItem('twanettes_whatsapp_num');
    return cached || '27780557638'; 
  });

  // Automatically migrate old default Australian placeholder to the requested South African default
  useEffect(() => {
    const cached = localStorage.getItem('twanettes_whatsapp_num');
    if (cached === '61400000000' || !cached) {
      setWhatsappNumber('27780557638');
      localStorage.setItem('twanettes_whatsapp_num', '27780557638');
    }
  }, []);

  // Automatically migrate old site layout coordinates and custom sections to South African ones on load
  useEffect(() => {
    setConfig((prevConfig) => {
      let changed = false;
      const updated = { ...prevConfig };

      if (!updated.about.coordinates || updated.about.coordinates === '-33.5972° S, 151.3217° E') {
        updated.about.coordinates = '15 Beach Boulevard, Jeffreys Bay, 6330';
        changed = true;
      }

      if (!updated.about.atelierTown) {
        updated.about.atelierTown = 'Jeffreysbaai';
        updated.about.atelierTown_en = 'Jeffreys Bay';
        changed = true;
      }

      if (!updated.about.pickupNoticeTitle) {
        updated.about.pickupNoticeTitle = '⚓ Enkel Afhaal By Atelier';
        updated.about.pickupNoticeTitle_en = '⚓ Atelier Pick-Up Only';
        updated.about.pickupNoticeDesc = 'Ons unieke skulpkunswerke kan direk by Twanette se hawe-ateljee opgetel of per koerier gestuur word.';
        updated.about.pickupNoticeDesc_en = 'Our unique coastal shell art pieces can be collected directly from Twanette\'s harbor studio cabin or couriered.';
        changed = true;
      }

      if (updated.customSections) {
        updated.customSections = updated.customSections.map((sec) => {
          if (sec.id === 'studio-location-hours') {
            try {
              const parsed = JSON.parse(sec.contentJson);
              if (parsed.address && parsed.address.includes('Palm Beach NSW')) {
                parsed.studioDescription = 'Our South African shop is tucked overlooking the warm coastal lagoons, where each bespoke creation is detailed and hand-polished.';
                parsed.address = '15 Beach Boulevard, Jeffreys Bay, 6330, South Africa';
                parsed.coordinates = 'Lagoon Overlook, Eastern Cape';
                sec.contentJson = JSON.stringify(parsed);
                changed = true;
              }
            } catch (e) {
              console.error('Failed to migrate segment content:', e);
            }
          }
          return sec;
        });
      }

      if (changed) {
        return updated;
      }
      return prevConfig;
    });
  }, []);

  // Load cart from localStorage on mount
  useEffect(() => {
    const cachedCart = localStorage.getItem('twanettes_cart_items');
    if (cachedCart) {
      try {
        setCart(JSON.parse(cachedCart));
      } catch (e) {
        console.error('Failed to parse cached cart:', e);
      }
    }
  }, []);

  // Sync cart to localStorage on changes
  useEffect(() => {
    localStorage.setItem('twanettes_cart_items', JSON.stringify(cart));
  }, [cart]);

  // Global Keyboard Shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // 1. Avoid firing if Ctrl, Cmd/Meta, or Alt modifier is pressed (so we don't break select-all, copy, etc.)
      if (e.ctrlKey || e.metaKey || e.altKey) {
        return;
      }

      // 2. Safe target checks to prevent TypeError (e.g. if target is Document or Window)
      const target = e.target;
      if (target instanceof HTMLElement) {
        if (
          target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable ||
          target.closest('[contenteditable="true"]')
        ) {
          return;
        }
      }

      const key = e.key.toLowerCase();

      if (e.key === 'Escape') {
        setSelectedProduct(null);
        setIsCartOpen(false);
        setIsAdminOpen(false);
        setIsCheckoutOpen(false);
      } else if (key === 'c') {
        setIsCartOpen((prev) => !prev);
      } else if (key === 'a') {
        setIsAdminOpen((prev) => !prev);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleUpdateQty = (productId: string, delta: number) => {
    setCart((prevCart) => {
      const updated = prevCart.map((item) => {
        if (item.product.id === productId) {
          const newQty = item.quantity + delta;
          return { ...item, quantity: Math.max(0, newQty) };
        }
        return item;
      });
      return updated.filter((item) => item.quantity > 0);
    });
  };

  const handleRemoveItem = (productId: string) => {
    setCart((prevCart) => prevCart.filter((item) => item.product.id !== productId));
  };

  const handleAddToCart = (product: Product) => {
    const isSkipWarning = localStorage.getItem('twanettes_skip_guest_warning') === 'true';
    if (!currentUser && !isSkipWarning) {
      setPendingProduct(product);
      setIsWarningOpen(true);
      return;
    }
    executeAddToCart(product);
  };

  const executeAddToCart = (product: Product) => {
    setCart((prevCart) => {
      const existing = prevCart.find((item) => item.product.id === product.id);
      if (existing) {
        return prevCart.map((item) =>
          item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prevCart, { product, quantity: 1 }];
    });
    
    // High-fidelity elegant floating card notification
    const newId = Date.now().toString();
    setToasts((prev) => [...prev, { id: newId, product }]);
    
    // Auto hide after 3.5 seconds
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== newId));
    }, 3500);
  };

  const handleToggleWishlist = (productId: string) => {
    if (!currentUser) {
      alert('You must be logged in to save favorite products to your wishlist.');
      setIsAuthOpen(true);
      return;
    }

    const currentWishlist = currentUser.wishlist || [];
    const isFavorited = currentWishlist.includes(productId);
    const updatedWishlist = isFavorited
      ? currentWishlist.filter(id => id !== productId)
      : [...currentWishlist, productId];

    const updatedUser = {
      ...currentUser,
      wishlist: updatedWishlist
    };

    // Save backing list of registereds
    const storedUsersJson = localStorage.getItem('twanettes_users');
    let users = storedUsersJson ? JSON.parse(storedUsersJson) : [];
    users = users.map((u: any) => u.email.toLowerCase() === currentUser.email.toLowerCase() ? updatedUser : u);
    localStorage.setItem('twanettes_users', JSON.stringify(users));

    saveUserAccount(updatedUser).catch(err => console.error("Error saving wishlist to cloud:", err));

    setCurrentUser(updatedUser);
  };

  const handleCheckoutSuccess = (name: string, phone: string, address: string, notes: string, orderId: string) => {
    const totalAmount = cart.reduce((acc, item) => acc + item.product.price * item.quantity, 0);
    const dateStr = new Date().toLocaleDateString();

    // 1. Create and save global order for admin panel tracking
    const newGlobalOrder: GlobalOrder = {
      id: orderId,
      date: dateStr,
      customerName: name,
      customerPhone: phone,
      customerAddress: address || '',
      customerEmail: currentUser?.email || 'Guest',
      items: [...cart],
      total: totalAmount,
      deliveryMethod: 'Studio Atelier Pick-Up',
      notes: notes || 'Complimentary Collection Pick-Up',
      createdAt: Date.now()
    };

    saveGlobalOrder(newGlobalOrder).catch(err => console.error("Error saving global order to cloud:", err));

    // 2. Also record in user profile if logged in
    if (currentUser) {
      const newOrder: SavedOrder = {
        id: orderId,
        date: dateStr,
        items: [...cart],
        total: totalAmount,
        deliveryMethod: 'Studio Atelier Pick-Up',
        notes: notes || 'Complimentary Collection Pick-Up'
      };

      const updatedUser = {
        ...currentUser,
        orders: [newOrder, ...(currentUser.orders || [])],
        phone: currentUser.phone || phone,
        address: currentUser.address || address
      };

      const storedUsersJson = localStorage.getItem('twanettes_users');
      let users = storedUsersJson ? JSON.parse(storedUsersJson) : [];
      users = users.map((u: any) => u.email.toLowerCase() === currentUser.email.toLowerCase() ? updatedUser : u);
      localStorage.setItem('twanettes_users', JSON.stringify(users));

      saveUserAccount(updatedUser).catch(err => console.error("Error saving checkout to cloud:", err));

      setCurrentUser(updatedUser);
    }
    
    // Clear bag contents
    setCart([]);
  };

  const handleChangeWhatsapp = (newNum: string) => {
    setWhatsappNumber(newNum);
    localStorage.setItem('twanettes_whatsapp_num', newNum);
  };

  const handleScrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleResetToDefault = () => {
    handleUpdateConfig(DEFAULT_SITE_CONFIG);
  };

  const renderSection = (sectionId: string) => {
    const isVisible = config.layout?.sectionVisibility?.[sectionId] ?? true;
    if (!isVisible) return null;

    let content = null;
    switch (sectionId) {
      case 'hero':
        content = (
          <Hero 
            onScrollToProducts={() => handleScrollToSection('featured-products')} 
            hero={getTranslatedHero(config.hero, currentLanguage)}
            layoutStyle={config.layout?.heroLayoutStyle}
          />
        );
        break;
      case 'products':
        content = (
          <FeaturedProducts
            products={config.products.map(p => getTranslatedProduct(p, currentLanguage))}
            onAddToCart={handleAddToCart}
            onOpenProductInfo={(prod) => setSelectedProduct(prod)}
            categories={config.categories}
            columns={config.layout?.productsColumns}
            layoutStyle={config.layout?.productsLayoutStyle}
            cardCornersShape={config.layout?.cardCornersShape}
            currentUser={currentUser}
            onToggleWishlist={handleToggleWishlist}
            currentLanguage={currentLanguage}
          />
        );
        break;
      case 'about':
        content = (
          <AboutSection 
            about={getTranslatedAbout(config.about, currentLanguage)} 
            pillarsStyle={config.layout?.aboutPillarsStyle}
            currentLanguage={currentLanguage}
            onUpdateCoordinates={(newCoords) => {
              handleUpdateConfig((prev) => ({
                ...prev,
                about: {
                  ...prev.about,
                  coordinates: newCoords
                }
              }));
            }}
          />
        );
        break;
      case 'journal':
        content = (
          <JournalSection 
            essays={config.essays.map(story => getTranslatedStory(story, currentLanguage))} 
            displayStyle={config.layout?.journalDisplayStyle}
            currentLanguage={currentLanguage}
          />
        );
        break;
      case 'customSections':
        content = (
          <CustomSectionsView 
            customSections={config.customSections.map(sec => getTranslatedCustomSection(sec, currentLanguage))} 
            currentLanguage={currentLanguage}
          />
        );
        break;
      default:
        return null;
    }

    // Hero gets an elegant, instant on-mount fade-in to appear immediately above the fold
    if (sectionId === 'hero') {
      return (
        <motion.div
          key="hero"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1.0, ease: 'easeOut' }}
        >
          {content}
        </motion.div>
      );
    }

    // Subsequent sections get an elegant, slower, custom cubic-bezier scroll fade-in
    return (
      <motion.div
        key={sectionId}
        initial={{ opacity: 0, y: 35 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-120px 0px -120px 0px" }}
        transition={{ duration: 1.2, ease: [0.25, 0.1, 0.25, 1.0], delay: 0.05 }}
      >
        {content}
      </motion.div>
    );
  };

  const activeSectionOrder = config.layout?.sectionOrder || ['hero', 'products', 'about', 'journal', 'customSections'];

  return (
    <div className={`min-h-screen relative selection:bg-brand-gold selection:text-brand-cream antialiased transition-colors duration-500 ${
      config.layout?.globalThemeLayout === 'ocean-sand'
        ? 'bg-[#E2DAC6]'
        : config.layout?.globalThemeLayout === 'high-contrast-charcoal'
          ? 'bg-[#181d21] text-[#f7f5f0]'
          : 'bg-brand-cream'
    }`}>
      
      {/* 1. Custom Background Image Upload overlay */}
      {activeBackgroundUrl && (
        isVideo ? (
          <LoopingVideo 
            src={activeBackgroundUrl}
            autoPlay
            muted
            playsInline
            className="pointer-events-none absolute inset-0 z-0 w-full h-full object-cover"
            style={{
              opacity: config.background?.opacity ?? 0.15,
              position: config.background?.fixed ? 'fixed' : 'absolute',
            }}
          />
        ) : (
          <div 
            className="pointer-events-none absolute inset-0 z-0 bg-cover bg-no-repeat bg-center"
            style={{
              backgroundImage: `url(${activeBackgroundUrl})`,
              opacity: config.background?.opacity ?? 0.15,
              position: config.background?.fixed ? 'fixed' : 'absolute',
            }}
          />
        )
      )}

      {/* 2. Custom Background Pattern overlay */}
      {config.background?.patternType && config.background.patternType !== 'none' && (
        <div 
          className="pointer-events-none absolute inset-0 z-0 bg-repeat"
          style={{
            position: config.background.fixed ? 'fixed' : 'absolute',
            opacity: config.background.opacity ?? 0.1,
            backgroundImage: config.background.patternType === 'ripple' 
              ? `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160' viewBox='0 0 160 160'%3E%3Cpath d='M10 30c0-10 10-20 20-20s20 10 20 20-10 20-20 20-20-10-20-20zm70 70c0-10 10-20 20-20s20 10 20 20-10 20-20 20-20-10-20-20zm-10 40c0-5 5-10 10-10s10 5 10 10-5 10-10 10-10-5-10-10z' fill='%23bc9060' fill-opacity='0.15' fill-rule='evenodd'/%3E%3C/svg%3E")`
              : config.background.patternType === 'paper-grain'
              ? `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='4' height='4' viewBox='0 0 4 4'%3E%3Cpath d='M1 3h1v1H1V3zm2-2h1v1H2V1z' fill='%232a323a' fill-opacity='0.15' fill-rule='evenodd'/%3E%3C/svg%3E")`
              : undefined
          }}
        />
      )}

      {/* Dynamic trails desktop circular cursor */}
      <CustomCursor />

      {/* Global Header */}
      <Header
        cart={cart}
        onOpenCart={() => setIsCartOpen(true)}
        whatsappNumber={whatsappNumber}
        onChangeWhatsapp={handleChangeWhatsapp}
        onScrollToSection={handleScrollToSection}
        onOpenAdmin={() => setIsAdminOpen(true)}
        adminLogoShape={config.adminLogoShape}
        headerStyle={config.layout?.headerStyle}
        currentUser={currentUser}
        onOpenAuth={() => setIsAuthOpen(true)}
        currentLanguage={currentLanguage}
        onLanguageChange={setCurrentLanguage}
      />

      {/* Dynamic Ordered Sections Layout Render */}
      {activeSectionOrder.map((sectionId) => renderSection(sectionId))}

      {/* Fine Footer with dynamic lock */}
      <Footer
        onScrollToSection={handleScrollToSection}
        whatsappNumber={whatsappNumber}
        onOpenAdmin={() => setIsAdminOpen(true)}
        footerStyle={config.layout?.footerStyle}
        currentLanguage={currentLanguage}
        facebookUrl={config.about?.facebookUrl}
        atelierTown={config.about?.atelierTown}
        atelierTown_en={config.about?.atelierTown_en}
      />

      {/* Right Slide-out Cart Drawer */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cart={cart}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onProceedToCheckout={() => {
          setIsCartOpen(false);
          setIsCheckoutOpen(true);
        }}
        currentLanguage={currentLanguage}
        config={config}
      />

      {/* Transacting Checkout overlay collecting bespoke details */}
      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        cart={cart}
        whatsappNumber={whatsappNumber}
        currentUser={currentUser}
        onCheckoutSuccess={handleCheckoutSuccess}
        currentLanguage={currentLanguage}
        whatsappTemplates={config.whatsappTemplates}
        config={config}
      />

      {/* Product focus reader modal */}
      <ProductDetailModal
        product={selectedProduct ? getTranslatedProduct(selectedProduct, currentLanguage) : null}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={handleAddToCart}
        currentLanguage={currentLanguage}
        config={config}
      />

      {/* Exclusive Creator Control Cabin Administrative panel */}
      <AdminPanel
        isOpen={isAdminOpen}
        onClose={() => setIsAdminOpen(false)}
        config={config}
        onUpdateConfig={handleUpdateConfig}
        onResetToDefault={handleResetToDefault}
        whatsappNumber={whatsappNumber}
        onChangeWhatsapp={handleChangeWhatsapp}
      />

      {/* Artisanal, subtle floating toast alert system */}
      <NotificationToast
        toasts={toasts}
        onClose={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))}
        onViewCart={() => setIsCartOpen(true)}
      />

      {/* Account System Modal */}
      <UserAccountModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        currentUser={currentUser}
        onLoginSuccess={(user) => {
          setCurrentUser(user);
          setIsAuthOpen(false);
          // If they logged in and had a pending product addition, add it now!
          if (pendingProduct) {
            executeAddToCart(pendingProduct);
            setPendingProduct(null);
          }
        }}
        onLogout={() => {
          setCurrentUser(null);
        }}
        onUpdateProfile={(updatedUser) => {
          setCurrentUser(updatedUser);
        }}
        allProducts={config.products.map(p => getTranslatedProduct(p, currentLanguage))}
        onAddToCart={(prod) => {
          setIsAuthOpen(false);
          executeAddToCart(prod);
        }}
        currentLanguage={currentLanguage}
      />

      {/* Guest Warning popup modal */}
      <LoginWarningModal
        isOpen={isWarningOpen}
        onClose={() => {
          setIsWarningOpen(false);
          setPendingProduct(null);
        }}
        onOpenAuth={() => {
          setIsWarningOpen(false);
          setIsAuthOpen(true);
        }}
        onContinue={() => {
          if (pendingProduct) {
            executeAddToCart(pendingProduct);
            setPendingProduct(null);
          }
          setIsWarningOpen(false);
        }}
        productTitle={pendingProduct?.title || 'this shoreline piece'}
        currentLanguage={currentLanguage}
      />

      {/* Modern, non-blocking custom alert modal */}
      <CustomAlertModal
        isOpen={customAlert !== null}
        message={customAlert?.message || ''}
        type={customAlert?.type || 'info'}
        currentLanguage={currentLanguage}
        onClose={() => setCustomAlert(null)}
      />

    </div>
  );
}
