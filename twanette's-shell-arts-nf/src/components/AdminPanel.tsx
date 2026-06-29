import { useState, useRef, FormEvent, useEffect, ChangeEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Lock, Unlock, X, Palette, Sliders, Tag, Compass, Layout, FileText, Package, Layers, 
  Settings, Download, Upload, RotateCcw, Plus, Trash2, Edit2, Check, ArrowRight, Eye, EyeOff, Globe, Key,
  Smartphone, Tablet, Monitor, MessageSquare, Receipt
} from 'lucide-react';
import { SiteConfig, Product, Story, CustomSection, isVideoUrl, GlobalOrder } from '../types';
import LoopingVideo from './LoopingVideo';
import { COLOR_THEMES, GOOGLE_SERIF_FONTS, GOOGLE_SANS_FONTS, GOOGLE_MONO_FONTS, DEFAULT_SITE_CONFIG } from '../defaultConfig';
import { ScallopSketch, NautilusSketch, ConchSketch, BoutiqueLockSketch, BoutiqueKeySketch } from './ShellDrawings';
import { storeBlob, base64ToBlob, blobRegistry, serializeConfigForExport, deserializeConfigOnImport } from '../utils/dbStorage';
import SafeImage from './SafeImage';
import { generateStaticHTML } from '../utils/exportStaticHTML';
import { translateText } from '../utils/translationClient';
import { getAllGlobalOrders, deleteGlobalOrder } from '../firebase';

// Real-time components for simulator
import Header from './Header';
import Hero from './Hero';
import FeaturedProducts from './FeaturedProducts';
import AboutSection from './AboutSection';
import JournalSection from './JournalSection';
import CustomSectionsView from './CustomSectionsView';
import Footer from './Footer';

interface AdminPanelProps {
  isOpen: boolean;
  onClose: () => void;
  config: SiteConfig;
  onUpdateConfig: (newConfig: SiteConfig) => void;
  onResetToDefault: () => void;
  whatsappNumber?: string;
  onChangeWhatsapp?: (num: string) => void;
}

// Helper utility to store compressions directly in IndexedDB to avoid QuotaExceededError and memory slowdowns
async function compressImage(file: File, maxWidth = 1000, maxHeight = 1000, quality = 0.7): Promise<string> {
  const isVideo = file.type.startsWith('video/');
  const isGifOrSvg = file.type === 'image/gif' || file.type === 'image/svg+xml';

  if (isVideo || isGifOrSvg) {
    const ext = isVideo ? 'mp4' : (file.type === 'image/gif' ? 'gif' : 'svg');
    const typeStr = isVideo ? 'video' : 'image';
    const id = `db://media-${Date.now()}-${Math.random().toString(36).substring(2, 11)}-${typeStr}.${ext}`;
    
    await storeBlob(id, file);
    
    // Register in-memory for instant rendering
    const blobUrl = URL.createObjectURL(file);
    blobRegistry[id] = blobUrl;
    
    return id;
  }

  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target?.result as string;
      img.onload = async () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > maxWidth) {
            height = Math.round((height * maxWidth) / width);
            width = maxWidth;
          }
        } else {
          if (height > maxHeight) {
            width = Math.round((width * maxHeight) / height);
            height = maxHeight;
          }
        }

        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d');
        if (!ctx) {
          try {
            const blob = base64ToBlob(event.target?.result as string);
            const id = `db://media-${Date.now()}-${Math.random().toString(36).substring(2, 11)}-image.jpg`;
            await storeBlob(id, blob);
            blobRegistry[id] = URL.createObjectURL(blob);
            resolve(id);
          } catch (_) {
            resolve(event.target?.result as string || '');
          }
          return;
        }

        ctx.drawImage(img, 0, 0, width, height);
        const dataUrl = canvas.toDataURL('image/jpeg', quality);
        
        try {
          const blob = base64ToBlob(dataUrl);
          const id = `db://media-${Date.now()}-${Math.random().toString(36).substring(2, 11)}-image.jpg`;
          await storeBlob(id, blob);
          
          const blobUrl = URL.createObjectURL(blob);
          blobRegistry[id] = blobUrl;
          
          resolve(id);
        } catch (err) {
          console.error('Failed to store compressed image in DB:', err);
          resolve(dataUrl); // fallback
        }
      };
      img.onerror = () => {
        resolve('');
      };
    };
    reader.onerror = () => {
      resolve('');
    };
  });
}

type TabType = 'branding' | 'atmosphere' | 'hero-about' | 'products' | 'essays' | 'sections' | 'layouts' | 'whatsapp' | 'backups' | 'orders';

export default function AdminPanel({
  isOpen,
  onClose,
  config,
  onUpdateConfig,
  onResetToDefault,
  whatsappNumber,
  onChangeWhatsapp
}: AdminPanelProps) {
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return typeof window !== 'undefined' && sessionStorage.getItem('atelier_admin_auth') === 'true';
  });
  const [activeTab, setActiveTab] = useState<TabType>('products');
  const [advancedOpen, setAdvancedOpen] = useState(() => {
    const advancedTabIds = ['branding', 'atmosphere', 'hero-about', 'sections', 'layouts', 'whatsapp', 'backups'];
    return advancedTabIds.includes(activeTab);
  });
  const [authError, setAuthError] = useState('');

  const primaryTabs = [
    { id: 'products' as TabType, label: 'Custom Products', icon: Package },
    { id: 'orders' as TabType, label: 'Order History', icon: Receipt },
    { id: 'essays' as TabType, label: 'Ocean Journal', icon: FileText },
  ];

  const advancedTabs = [
    { id: 'branding' as TabType, label: 'Colors & Fonts', icon: Palette },
    { id: 'atmosphere' as TabType, label: 'Backdrop & Categories', icon: Sliders },
    { id: 'hero-about' as TabType, label: 'Hero & Story', icon: Layout },
    { id: 'sections' as TabType, label: 'Front Sections', icon: Layers },
    { id: 'layouts' as TabType, label: 'Site Layouts', icon: Compass },
    { id: 'whatsapp' as TabType, label: 'WhatsApp Message', icon: MessageSquare },
    { id: 'backups' as TabType, label: 'Store Backups', icon: Settings },
  ];

  const tabs = [...primaryTabs, ...advancedTabs];

  // Live Simulator Preview Overlay State
  const [showLivePreview, setShowLivePreview] = useState(false);
  const [previewViewport, setPreviewViewport] = useState<'desktop' | 'tablet' | 'mobile'>('mobile');
  const [previewSection, setPreviewSection] = useState<'full' | 'hero' | 'products' | 'about' | 'journal'>('full');

  // Synchronize state when the panel is toggled open, respecting active session auth
  useEffect(() => {
    if (isOpen) {
      const isSessionAuth = typeof window !== 'undefined' && sessionStorage.getItem('atelier_admin_auth') === 'true';
      setIsAuthenticated(isSessionAuth);
      setPassword('');
      setAuthError('');
      setShowPassword(false);
      document.body.classList.add('admin-panel-open');
    } else {
      document.body.classList.remove('admin-panel-open');
    }
    return () => {
      document.body.classList.remove('admin-panel-open');
    };
  }, [isOpen]);

  // Listen for file size limit sync warning notifications
  useEffect(() => {
    const handleMediaWarning = (e: Event) => {
      const customEvent = e as CustomEvent;
      if (customEvent.detail && customEvent.detail.msg) {
        alert(customEvent.detail.msg);
      }
    };
    window.addEventListener('media-size-warning', handleMediaWarning);
    return () => {
      window.removeEventListener('media-size-warning', handleMediaWarning);
    };
  }, []);

  // Editable forms state for items
  const [editingProduct, setEditingProduct] = useState<Partial<Product> | null>(null);
  const [isAddingProduct, setIsAddingProduct] = useState(false);
  const [isTranslating, setIsTranslating] = useState(false);
  const [productImageTab, setProductImageTab] = useState<'upload' | 'url' | 'gradient'>('upload');

  useEffect(() => {
    if (editingProduct) {
      const img = editingProduct.image || '';
      if (img.startsWith('data:') || img.startsWith('db://')) {
        setProductImageTab('upload');
      } else if (img.includes('http') || img.startsWith('/')) {
        setProductImageTab('url');
      } else {
        setProductImageTab('gradient');
      }
    }
  }, [editingProduct?.id]);

  const [editingEssay, setEditingEssay] = useState<Partial<Story> | null>(null);
  const [essayIndex, setEssayIndex] = useState<number | null>(null);
  const [isAddingEssay, setIsAddingEssay] = useState(false);

  const [editingSection, setEditingSection] = useState<Partial<CustomSection> | null>(null);
  const [isAddingSection, setIsAddingSection] = useState(false);

  // Success save indicator
  const [saveIndicator, setSaveIndicator] = useState(false);

  // Global Orders tracking state
  const [globalOrders, setGlobalOrders] = useState<GlobalOrder[]>([]);
  const [isLoadingOrders, setIsLoadingOrders] = useState(false);
  const [ordersError, setOrdersError] = useState('');

  const fetchOrders = async () => {
    setIsLoadingOrders(true);
    setOrdersError('');
    try {
      const data = await getAllGlobalOrders();
      setGlobalOrders(data);
    } catch (err) {
      console.error("Error fetching orders:", err);
      setOrdersError("Failed to fetch order history.");
    } finally {
      setIsLoadingOrders(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated && activeTab === 'orders') {
      fetchOrders();
    }
  }, [isAuthenticated, activeTab]);

  const handleDeleteOrder = async (orderId: string) => {
    if (window.confirm(`Are you sure you want to delete order ${orderId}?`)) {
      try {
        await deleteGlobalOrder(orderId);
        // Refresh orders list
        setGlobalOrders(prev => prev.filter(o => o.id !== orderId));
      } catch (err) {
        console.error("Error deleting order:", err);
        alert("Failed to delete order record.");
      }
    }
  };

  // Categories modifications state
  const [newCatName, setNewCatName] = useState('');
  const [catRenameStates, setCatRenameStates] = useState<Record<string, string>>({});

  // File upload ref for back-up restore
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleBgImageUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      try {
        const compressedBase64 = await compressImage(file, 1000, 1000, 0.50);
        onUpdateConfig({
          ...config,
          background: {
            ...(config.background || { opacity: 0.15, patternType: 'none', fixed: true }),
            imageUrl: compressedBase64,
            patternType: 'custom'
          }
        });
        notifySave();
      } catch (err) {
        console.error('Failed to compress background upload:', err);
      }
    }
  };

  const handleRenameCategory = (oldName: string, newName: string) => {
    if (!newName.trim() || oldName === newName) return;
    
    // Update categories list
    const currentCats = config.categories || [
      'Aroma & Incense',
      'Coastal Sculptures',
      'Fine Storage',
      'Ritual & Cleanse',
      'Fine Stationery'
    ];
    const updatedCats = currentCats.map(cat => cat === oldName ? newName.trim() : cat);

    // Update all matching products' categories to keep them combined!
    const updatedProducts = config.products.map(p => {
      if (p.category === oldName) {
        return { ...p, category: newName.trim() };
      }
      return p;
    });

    onUpdateConfig({
      ...config,
      categories: updatedCats,
      products: updatedProducts
    });
    notifySave();
  };

  const handleAddCategory = () => {
    if (!newCatName.trim()) return;
    const currentCats = config.categories || [
      'Aroma & Incense',
      'Coastal Sculptures',
      'Fine Storage',
      'Ritual & Cleanse',
      'Fine Stationery'
    ];
    if (currentCats.includes(newCatName.trim())) return;

    onUpdateConfig({
      ...config,
      categories: [...currentCats, newCatName.trim()]
    });
    setNewCatName('');
    notifySave();
  };

  const handleDeleteCategory = (catToDelete: string) => {
    const currentCats = config.categories || [
      'Aroma & Incense',
      'Coastal Sculptures',
      'Fine Storage',
      'Ritual & Cleanse',
      'Fine Stationery'
    ];
    onUpdateConfig({
      ...config,
      categories: currentCats.filter(c => c !== catToDelete)
    });
    notifySave();
  };

  const handleLoginSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (password === 'TwanetteShellArts2010') {
      setIsAuthenticated(true);
      if (typeof window !== 'undefined') {
        sessionStorage.setItem('atelier_admin_auth', 'true');
      }
      setAuthError('');
    } else {
      setAuthError('Incorrect Atelier Password.');
      setPassword('');
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    if (typeof window !== 'undefined') {
      sessionStorage.removeItem('atelier_admin_auth');
    }
  };

  const notifySave = () => {
    setSaveIndicator(true);
    setTimeout(() => setSaveIndicator(false), 2000);
  };

  const handleUpdateBranding = (field: 'colors' | 'fonts', key: string, value: string) => {
    const updated = {
      ...config,
      [field]: {
        ...config[field],
        [key]: value
      }
    };
    onUpdateConfig(updated);
  };

  const handleApplyThemePreset = (colors: typeof config.colors) => {
    onUpdateConfig({
      ...config,
      colors
    });
    notifySave();
  };

  // PRODUCTS OPERATIONS
  const handleSaveProduct = (e: FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;

    let updatedProducts = [...config.products];
    
    if (isAddingProduct) {
      const newProd: Product = {
        id: editingProduct.id || `custom-${Date.now()}`,
        title: editingProduct.title || 'Untitled Creation',
        title_en: editingProduct.title_en,
        price: Number(editingProduct.price) || 0,
        category: editingProduct.category || 'Atelier Artwork',
        description: editingProduct.description || '',
        description_en: editingProduct.description_en,
        details: editingProduct.details || [],
        details_en: editingProduct.details_en,
        image: editingProduct.image || 'bg-radial-gradient(ellipse_at_bottom_left,_var(--tw-gradient-stops)) from-emerald-100 via-stone-200 to-amber-50',
        hoverImage: editingProduct.hoverImage || 'bg-radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops)) from-emerald-50 via-[#FAF7F2] to-amber-100',
        size: editingProduct.size || 'Unique Cut',
        size_en: editingProduct.size_en
      };
      updatedProducts.push(newProd);
    } else {
      updatedProducts = updatedProducts.map((p) => {
        if (p.id === editingProduct.id) {
          return {
            ...p,
            ...editingProduct,
            price: Number(editingProduct.price) || p.price
          } as Product;
        }
        return p;
      });
    }

    onUpdateConfig({ ...config, products: updatedProducts });
    setEditingProduct(null);
    setIsAddingProduct(false);
    notifySave();
  };

  const handleDeleteProduct = (id: string) => {
    if (confirm('Are you sure you want to delete this shell product from your inventory?')) {
      const filtered = config.products.filter((p) => p.id !== id);
      onUpdateConfig({ ...config, products: filtered });
      notifySave();
    }
  };

  // ESSAYS OPERATIONS
  const handleSaveEssay = (e: FormEvent) => {
    e.preventDefault();
    if (!editingEssay) return;

    let updatedEssays = [...config.essays];

    if (isAddingEssay) {
      const newEssay: Story = {
        tag: editingEssay.tag || 'Slow Journal',
        tag_en: editingEssay.tag_en,
        title: editingEssay.title || 'Untitled Essay',
        title_en: editingEssay.title_en,
        summary: editingEssay.summary || '',
        summary_en: editingEssay.summary_en,
        readTime: editingEssay.readTime || '3 min read',
        readTime_en: editingEssay.readTime_en,
        content: editingEssay.content || '',
        content_en: editingEssay.content_en
      };
      updatedEssays.push(newEssay);
    } else if (essayIndex !== null) {
      updatedEssays[essayIndex] = {
        ...updatedEssays[essayIndex],
        ...editingEssay
      };
    }

    onUpdateConfig({ ...config, essays: updatedEssays });
    setEditingEssay(null);
    setEssayIndex(null);
    setIsAddingEssay(false);
    notifySave();
  };

  const handleDeleteEssay = (idx: number) => {
    if (confirm('Are you sure you want to remove this seaside essay?')) {
      const filtered = config.essays.filter((_, i) => i !== idx);
      onUpdateConfig({ ...config, essays: filtered });
      notifySave();
    }
  };

  // CUSTOM SECTIONS OPERATIONS
  const handleSaveSection = (e: FormEvent) => {
    e.preventDefault();
    if (!editingSection) return;

    let updatedSections = [...config.customSections];

    if (isAddingSection) {
      const newSec: CustomSection = {
        id: editingSection.id || `section-${Date.now()}`,
        title: editingSection.title || 'New Section Title',
        title_en: editingSection.title_en,
        subtitle: editingSection.subtitle || 'Slow-Made Insight',
        subtitle_en: editingSection.subtitle_en,
        contentType: editingSection.contentType || 'text',
        contentJson: editingSection.contentJson || '{}',
        contentJson_en: editingSection.contentJson_en,
        active: editingSection.active !== undefined ? editingSection.active : true
      };
      updatedSections.push(newSec);
    } else {
      updatedSections = updatedSections.map((s) => {
        if (s.id === editingSection.id) {
          return {
            ...s,
            ...editingSection
          } as CustomSection;
        }
        return s;
      });
    }

    onUpdateConfig({ ...config, customSections: updatedSections });
    setEditingSection(null);
    setIsAddingSection(false);
    notifySave();
  };

  const handleDeleteSection = (id: string) => {
    if (confirm('Are you sure you want to completely delete this custom landing section?')) {
      const filtered = config.customSections.filter((s) => s.id !== id);
      onUpdateConfig({ ...config, customSections: filtered });
      notifySave();
    }
  };

  // BACKUP OPERATIONS
  const handleExportBackup = async () => {
    try {
      const exportedConfig = await serializeConfigForExport(config);
      const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(exportedConfig, null, 2));
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute('href', dataStr);
      downloadAnchor.setAttribute('download', 'twanette_site_configuration_backup.json');
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
    } catch (err) {
      console.error('Failed to export backup:', err);
      alert('An error occurred while compiling your design backup file.');
    }
  };

  const handleExportHTML = async () => {
    try {
      const exportedConfig = await serializeConfigForExport(config);
      const whatsappNum = localStorage.getItem('twanettes_whatsapp_num') || '27780557638';
      const htmlContent = generateStaticHTML(exportedConfig, whatsappNum);
      
      const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
      const downloadAnchor = document.createElement('a');
      downloadAnchor.href = URL.createObjectURL(blob);
      downloadAnchor.setAttribute('download', 'twanette_site_design_backup.html');
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
    } catch (err) {
      console.error('Failed to export HTML backup:', err);
      alert('An error occurred while compiling your design backup file.');
    }
  };

  const handleImportBackup = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const fileReader = new FileReader();
    fileReader.onload = async (event) => {
      try {
        const rawContent = event.target?.result as string;
        let parsed;

        if (file.name.endsWith('.html') || rawContent.trim().startsWith('<')) {
          const match = rawContent.match(/<script\s+id="twanettes-site-config"\s+type="application\/json">([\s\S]*?)<\/script>/);
          if (match && match[1]) {
            parsed = JSON.parse(match[1].trim());
          } else {
            throw new Error('Could not find active site configuration payload in HTML backup.');
          }
        } else {
          parsed = JSON.parse(rawContent);
        }

        if (parsed.colors && parsed.fonts && parsed.products && parsed.essays) {
          const importedConfig = await deserializeConfigOnImport(parsed);
          onUpdateConfig(importedConfig);
          notifySave();
          alert('Configuration imported successfully! All custom photographic and video layers have been restored into your database.');
        } else {
          alert('Invalid JSON structure. Missing core properties (colors, fonts, products, essays).');
        }
      } catch (err) {
        console.error('Import error:', err);
        alert('Failed to parse uploaded backup file. Ensure it is a valid JSON config or twanette site .html backup.');
      }
    };
    fileReader.readAsText(file);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-stretch font-sans text-xs">
      
      {/* Blurred overlay backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-brand-charcoal/40 backdrop-blur-sm"
      />

      {/* Main Panel Content drawer (Slides from left or fills screen) */}
      <motion.div
        initial={{ x: '-100%' }}
        animate={{ x: 0 }}
        exit={{ x: '-100%' }}
        transition={{ type: 'spring', damping: 28, stiffness: 200 }}
        className={`relative w-full bg-[#FAF7F2] shadow-2xl border-r border-brand-charcoal/10 flex flex-col justify-between overflow-hidden transition-all duration-300 ${showLivePreview ? 'max-w-full md:max-w-2xl lg:max-w-[640px] xl:max-w-[760px] 2xl:max-w-4xl' : 'max-w-4xl'}`}
      >
        
        {/* Header Block with save notification */}
        <div className="p-6 bg-brand-cream border-b border-brand-charcoal/10 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className={`p-2 rounded-full border ${isAuthenticated ? 'bg-brand-cream border-brand-gold text-brand-gold' : 'bg-brand-cream border-brand-charcoal/10 text-brand-charcoal'}`}>
              {isAuthenticated ? <Unlock className="w-5 h-5" /> : <Lock className="w-5 h-5" />}
            </div>
            <div>
              <h3 className="font-serif italic text-xl text-brand-charcoal font-bold">Artisanal Design Studio</h3>
              <p className="text-[10px] tracking-widest uppercase text-brand-charcoal-light/60 font-mono">
                Creator Control Cabin & Configuration
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            {saveIndicator && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="bg-brand-charcoal border border-brand-gold/30 text-brand-gold py-1 px-3.5 rounded font-mono font-bold text-[10px] uppercase tracking-widest flex items-center space-x-1.5 shadow"
              >
                <Check className="w-3.5 h-3.5" />
                <span>Live Saved</span>
              </motion.div>
            )}

            {isAuthenticated && (
              <button
                onClick={() => setShowLivePreview(!showLivePreview)}
                className={`p-2 px-3.5 rounded-full border text-[10.5px] font-mono uppercase tracking-widest font-bold flex items-center space-x-1.5 transition-all duration-200 ${
                  showLivePreview
                    ? 'bg-brand-gold text-[#FAF7F2] border-brand-gold shadow-md scale-[1.03]'
                    : 'bg-[#FAF7F2] text-brand-charcoal border-brand-charcoal/10 hover:border-brand-gold hover:text-[#9A7A4C]'
                }`}
                title="Toggle Interactive Live Simulator Viewport"
              >
                <Eye className="w-4 h-4" />
                <span>{showLivePreview ? 'Close Live Preview' : 'Live Preview Pop-up'}</span>
              </button>
            )}

            <button
              onClick={onClose}
              className="p-2 rounded-full hover:bg-brand-cream-dark transition-colors text-brand-charcoal-light hover:text-brand-charcoal"
              id="admin-close-panel-btn"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* NOT AUTHENTICATED PANEL */}
        {!isAuthenticated ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center max-w-md mx-auto space-y-6">
            
            {/* Elegant Double Ring Themed Emblem */}
            <div className="relative w-28 h-28 rounded-full border border-brand-charcoal/10 p-1 flex items-center justify-center bg-brand-cream/40 shadow-inner group">
              <div className="absolute inset-0 rounded-full border border-dashed border-brand-gold/30 animate-[spin_50s_linear_infinite]" />
              <div className="w-full h-full rounded-full border border-brand-charcoal/5 flex items-center justify-center bg-brand-cream relative z-10">
                {(!config.adminLogoShape || config.adminLogoShape === 'shell') && (
                  <ScallopSketch className="w-16 h-16 text-brand-gold animate-pulse" stroke="#BC9060" strokeWidth={1} />
                )}
                {config.adminLogoShape === 'key' && (
                  <BoutiqueKeySketch className="w-16 h-16 text-brand-gold animate-pulse" stroke="#BC9060" strokeWidth={1.1} />
                )}
                {config.adminLogoShape === 'lock' && (
                  <BoutiqueLockSketch className="w-16 h-16 text-[#B28A55] animate-pulse" stroke="#BC9060" strokeWidth={1.1} />
                )}
              </div>
            </div>

            <div className="space-y-2">
              <h4 className="font-serif italic text-2xl text-brand-charcoal font-semibold">Twanette Locked Entrance</h4>
              <p className="text-xs text-brand-charcoal-light leading-relaxed">
                Provide your custom creator passcode to modify the website theme, change palettes, structure essays, customize landing blocks, and add artwork.
              </p>
            </div>

            <form onSubmit={handleLoginSubmit} className="w-full space-y-4">
              <div className="space-y-1">
                <label className="block text-left text-[10px] tracking-wider uppercase text-brand-charcoal/60 font-bold font-mono">
                  Passcode
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter studio password"
                    className="w-full text-center text-sm py-3 pl-4 pr-12 bg-brand-cream border border-brand-charcoal/15 rounded text-brand-charcoal focus:outline-none focus:border-brand-gold font-mono"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-brand-charcoal-light hover:text-brand-charcoal p-1.5 rounded hover:bg-brand-cream-dark/50"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {authError && (
                <p className="text-red-600 font-mono text-[10px] tracking-wide uppercase font-bold text-center">
                  ⚠ {authError}
                </p>
              )}

              <button
                type="submit"
                className="w-full py-3 text-[11px] font-bold uppercase tracking-widest text-[#FAF7F2] bg-brand-charcoal rounded hover:bg-brand-charcoal-light transition-colors font-mono hover:scale-[1.01] transition-transform duration-200"
              >
                Unlock Studio Panel
              </button>
            </form>
          </div>
        ) : (
          
          /* AUTHENTICATED WORKSPACE */
          <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
            
            {/* Top Workspace Navigation Bar (for Mobile) */}
            <div className="md:hidden bg-brand-cream-dark/60 border-b border-brand-charcoal/10 p-2.5 space-y-2 select-none shrink-0 font-mono">
              {/* Primary Focus Buttons */}
              <div className="flex overflow-x-auto whitespace-nowrap scrollbar-none space-x-1.5 pb-1">
                {primaryTabs.map((tab) => {
                  const Icon = tab.icon;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => { setActiveTab(tab.id); setEditingProduct(null); setEditingEssay(null); setEditingSection(null); }}
                      className={`flex items-center space-x-1.5 px-3 py-2 rounded transition-all uppercase tracking-wider text-[9px] font-bold shrink-0 ${
                        activeTab === tab.id 
                          ? 'bg-brand-charcoal text-brand-cream shadow' 
                          : 'text-brand-charcoal-light bg-[#FAF7F2] border border-brand-charcoal/10 hover:bg-[#FAF7F2]'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>
              
              {/* Website Customization Dropdown for Mobile */}
              <div className="flex items-center space-x-2">
                <span className="text-[9px] font-mono uppercase text-brand-charcoal/50 font-semibold shrink-0">
                  Customization:
                </span>
                <select
                  value={advancedTabs.some(t => t.id === activeTab) ? activeTab : ''}
                  onChange={(e) => {
                    const val = e.target.value as TabType;
                    if (val) {
                      setActiveTab(val);
                      setEditingProduct(null);
                      setEditingEssay(null);
                      setEditingSection(null);
                    }
                  }}
                  className="flex-grow p-1.5 text-[9.5px] font-mono uppercase bg-brand-cream border border-brand-charcoal/10 rounded font-bold text-brand-charcoal focus:outline-none"
                >
                  <option value="">-- Website Customization --</option>
                  {advancedTabs.map((tab) => (
                    <option key={tab.id} value={tab.id}>
                      {tab.label}
                    </option>
                  ))}
                </select>
                
                <button
                  onClick={handleLogout}
                  className="px-2.5 py-1.5 border border-red-200/50 rounded text-red-700 bg-red-50 hover:bg-red-100 text-[9px] font-bold uppercase tracking-wider shrink-0"
                >
                  Logout
                </button>
              </div>
            </div>

            {/* Left Workspace Navigation Bar (for Desktop) */}
            <div className="hidden md:flex w-52 bg-brand-cream-dark/50 border-r border-brand-charcoal/5 flex-col justify-between py-6 select-none font-mono shrink-0">
              <div className="space-y-4 px-3 overflow-y-auto no-scrollbar">
                {/* Creator Core */}
                <div className="space-y-1">
                  <span className="block px-3 text-[9px] font-bold text-brand-gold uppercase tracking-wider mb-2 font-mono">
                    Creator Core
                  </span>
                  {primaryTabs.map((tab) => {
                    const Icon = tab.icon;
                    return (
                      <button
                        key={tab.id}
                        onClick={() => { setActiveTab(tab.id); setEditingProduct(null); setEditingEssay(null); setEditingSection(null); }}
                        className={`w-full flex items-center space-x-2.5 px-3.5 py-2.5 rounded transition-all text-left uppercase tracking-wider text-[10px] font-semibold ${
                          activeTab === tab.id 
                            ? 'bg-brand-charcoal text-brand-cream font-bold shadow' 
                            : 'text-brand-charcoal-light hover:bg-[#FAF7F2]'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                        <span>{tab.label}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Website Customization Dropdown */}
                <div className="space-y-1 pt-2 border-t border-brand-charcoal/5">
                  <button
                    onClick={() => setAdvancedOpen(!advancedOpen)}
                    className="w-full flex items-center justify-between px-3 py-1.5 text-[9px] font-bold text-brand-charcoal-light uppercase tracking-wider hover:text-brand-charcoal transition-colors text-left"
                  >
                    <span>Website Customization</span>
                    <span className="text-[8px] transform transition-transform duration-200">
                      {advancedOpen ? '▲' : '▼'}
                    </span>
                  </button>

                  {advancedOpen && (
                    <div className="space-y-1 pl-2 border-l border-brand-charcoal/10 ml-2 mt-1 animate-fade-in">
                      {advancedTabs.map((tab) => {
                        const Icon = tab.icon;
                        return (
                          <button
                            key={tab.id}
                            onClick={() => { setActiveTab(tab.id); setEditingProduct(null); setEditingEssay(null); setEditingSection(null); }}
                            className={`w-full flex items-center space-x-2 px-2.5 py-1.5 rounded transition-all text-left uppercase tracking-wider text-[9px] font-semibold ${
                              activeTab === tab.id 
                                ? 'bg-brand-charcoal text-brand-cream font-bold shadow' 
                                : 'text-brand-charcoal-light hover:bg-[#FAF7F2]'
                            }`}
                          >
                            <Icon className="w-3.5 h-3.5 opacity-70" />
                            <span>{tab.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>

              <div className="px-5 border-t border-brand-charcoal/5 pt-6">
                <button
                  onClick={handleLogout}
                  className="w-full py-2 border border-brand-charcoal/15 rounded text-[#222] hover:bg-brand-charcoal hover:text-brand-cream text-[10px] font-bold uppercase transition-colors text-center"
                >
                  Logout Session
                </button>
              </div>
            </div>

            {/* Right Side Working Workspace */}
            <div className="flex-grow flex-1 overflow-y-auto p-4 md:p-8 bg-[#FAF7F2] no-scrollbar">

              {/* BRANDING TAB CONTENT */}
              {activeTab === 'branding' && (
                <div className="space-y-8">
                  <div>
                    <h4 className="font-serif italic text-2xl text-brand-charcoal mb-1">Color palette & Fonts setup</h4>
                    <p className="text-brand-charcoal-light text-xs">
                      Tune the website scheme live. Any adjustments will automatically alter all elements instantaneously.
                    </p>
                  </div>

                  {/* Preset Palettes */}
                  <div className="bg-brand-cream-dark p-5 rounded-lg border border-brand-charcoal/5 space-y-3">
                    <span className="block text-[10px] tracking-wider uppercase font-mono text-brand-charcoal-light font-bold">
                      Select Beautiful Curator Presets
                    </span>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {COLOR_THEMES.map((theme, tIdx) => (
                        <button
                          key={theme.name}
                          onClick={() => handleApplyThemePreset(theme.colors)}
                          className="flex items-center justify-between p-3 border border-brand-charcoal/10 rounded bg-brand-cream hover:border-brand-gold transition-all text-left font-sans"
                        >
                          <span className="font-semibold text-brand-charcoal text-[11px]">{theme.name}</span>
                          <div className="flex space-x-1">
                            <span className="w-4 h-4 rounded-full border border-brand-charcoal/5" style={{ backgroundColor: theme.colors.cream }} title="Cream background" />
                            <span className="w-4 h-4 rounded-full border border-brand-charcoal/5" style={{ backgroundColor: theme.colors.creamDark }} title="Alternate panel background" />
                            <span className="w-4 h-4 rounded-full border border-brand-charcoal/5" style={{ backgroundColor: theme.colors.charcoal }} title="Core typography" />
                            <span className="w-4 h-4 rounded-full border border-brand-charcoal/5" style={{ backgroundColor: theme.colors.gold }} title="Gilding gold accents" />
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Manual Color Hex Pickers */}
                  <div className="space-y-4">
                    <span className="block text-[10px] tracking-wider uppercase font-mono text-brand-charcoal-light font-bold border-b border-brand-charcoal/5 pb-1">
                      Individual Color Hex Codes
                    </span>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-5">
                      {Object.keys(config.colors).map((key) => {
                        const val = (config.colors as any)[key];
                        const labelsMap: Record<string, string> = {
                          cream: 'Base Canvas Background',
                          creamDark: 'Card/Alternate Panel',
                          charcoal: 'Primary Content & TitleText',
                          charcoalLight: 'Muted Body Copy Details',
                          gold: 'Gilded Golden Accents',
                          sage: 'Atmosphere Lagoon Sage'
                        };
                        return (
                          <div key={key} className="space-y-1.5 p-3.5 bg-brand-cream border border-brand-charcoal/5 rounded flex flex-col justify-between">
                            <div>
                              <label className="block text-[10px] font-mono font-bold text-brand-charcoal-light uppercase">{key}</label>
                              <span className="text-[9px] text-brand-charcoal/40 font-sans block leading-none mt-0.5">{labelsMap[key]}</span>
                            </div>
                            <div className="flex items-center space-x-2 mt-2">
                              <input
                                type="color"
                                value={val}
                                onChange={(e) => handleUpdateBranding('colors', key, e.target.value)}
                                className="w-6 h-6 border rounded cursor-pointer shrink-0"
                              />
                              <input
                                type="text"
                                value={val}
                                onChange={(e) => handleUpdateBranding('colors', key, e.target.value)}
                                className="w-full text-[11px] font-mono tracking-wider py-1 px-2 border rounded border-brand-charcoal/10 focus:outline-none uppercase"
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Fonts Customizations */}
                  <div className="space-y-4 pt-4 border-t border-brand-charcoal/5 font-mono">
                    <span className="block text-[10px] tracking-wider uppercase text-brand-charcoal-light font-bold">
                      Dynamic Typography Pairings (Linked Google Fonts)
                    </span>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                      {/* Serif Heading */}
                      <div className="space-y-1.5">
                        <label className="block text-[10px] text-brand-charcoal/60 font-bold uppercase">Heading / Serif Font</label>
                        <select
                          value={config.fonts.serif}
                          onChange={(e) => handleUpdateBranding('fonts', 'serif', e.target.value)}
                          className="w-full text-xs p-2 bg-brand-cream border border-brand-charcoal/10 rounded cursor-pointer focus:outline-none"
                        >
                          {GOOGLE_SERIF_FONTS.map(f => (
                            <option key={f} value={f}>{f}</option>
                          ))}
                        </select>
                      </div>

                      {/* Sans Body */}
                      <div className="space-y-1.5">
                        <label className="block text-[10px] text-brand-charcoal/60 font-bold uppercase">Body / Sans Font</label>
                        <select
                          value={config.fonts.sans}
                          onChange={(e) => handleUpdateBranding('fonts', 'sans', e.target.value)}
                          className="w-full text-xs p-2 bg-brand-cream border border-brand-charcoal/10 rounded cursor-pointer focus:outline-none"
                        >
                          {GOOGLE_SANS_FONTS.map(f => (
                            <option key={f} value={f}>{f}</option>
                          ))}
                        </select>
                      </div>

                      {/* Mono Indicators */}
                      <div className="space-y-1.5">
                        <label className="block text-[10px] text-brand-charcoal/60 font-bold uppercase">Detail / Mono Font</label>
                        <select
                          value={config.fonts.mono}
                          onChange={(e) => handleUpdateBranding('fonts', 'mono', e.target.value)}
                          className="w-full text-xs p-2 bg-brand-cream border border-brand-charcoal/10 rounded cursor-pointer focus:outline-none"
                        >
                          {GOOGLE_MONO_FONTS.map(f => (
                            <option key={f} value={f}>{f}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>

                  {/* Creator Admin Entrance & Locking Emblem */}
                  <div className="space-y-4 pt-6 border-t border-brand-charcoal/10 font-sans">
                    <div>
                      <h4 className="text-[10px] tracking-wider uppercase font-mono text-brand-charcoal-light font-bold">
                        Creator Admin Entrance & Lock Emblem
                      </h4>
                      <p className="text-[11px] text-brand-charcoal-light/75 mt-1 leading-relaxed">
                        Choose the administrative icon shown inside the spinning double-ring circle on the locked gate entrance.
                      </p>
                    </div>

                    <div className="grid grid-cols-3 gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          onUpdateConfig({ ...config, adminLogoShape: 'shell' });
                          notifySave();
                        }}
                        className={`flex flex-col items-center justify-center p-4 border rounded bg-brand-cream hover:border-brand-gold hover:bg-brand-cream-dark transition-all text-center ${
                          (!config.adminLogoShape || config.adminLogoShape === 'shell') 
                            ? 'border-brand-gold ring-2 ring-brand-gold/20' 
                            : 'border-brand-charcoal/10'
                        }`}
                      >
                        <ScallopSketch className="w-8 h-8 text-brand-gold mb-1.5" stroke="#BC9060" />
                        <span className="text-[10px] uppercase font-mono tracking-wider font-semibold text-brand-charcoal">Artisanal Shell</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          onUpdateConfig({ ...config, adminLogoShape: 'key' });
                          notifySave();
                        }}
                        className={`flex flex-col items-center justify-center p-4 border rounded bg-brand-cream hover:border-brand-gold hover:bg-brand-cream-dark transition-all text-center ${
                          config.adminLogoShape === 'key' 
                            ? 'border-brand-gold ring-2 ring-brand-gold/20' 
                            : 'border-brand-charcoal/10'
                        }`}
                      >
                        <BoutiqueKeySketch className="w-8 h-8 text-brand-gold mb-1.5" stroke="#BC9060" />
                        <span className="text-[10px] uppercase font-mono tracking-wider font-semibold text-brand-charcoal">Atelier Key</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          onUpdateConfig({ ...config, adminLogoShape: 'lock' });
                          notifySave();
                        }}
                        className={`flex flex-col items-center justify-center p-4 border rounded bg-brand-cream hover:border-brand-gold hover:bg-brand-cream-dark transition-all text-center ${
                          config.adminLogoShape === 'lock' 
                            ? 'border-brand-gold ring-2 ring-brand-gold/20' 
                            : 'border-brand-charcoal/10'
                        }`}
                      >
                        <BoutiqueLockSketch className="w-8 h-8 text-[#B28A55] mb-1.5" stroke="#BC9060" />
                        <span className="text-[10px] uppercase font-mono tracking-wider font-semibold text-brand-charcoal">Classic Lock</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* ATMOSPHERE TAB CONTENT */}
              {activeTab === 'atmosphere' && (
                <div className="space-y-8 text-brand-charcoal animate-fade-in">
                  <div>
                    <h4 className="font-serif italic text-2xl text-brand-charcoal mb-1">Backdrop & Catalog Categories</h4>
                    <p className="text-brand-charcoal-light text-xs">
                      Take full control of the shoreline storefront details. Customize background colors/photos/patterns and manage product category tags in real-time.
                    </p>
                  </div>

                  {/* 1. Backdrop Configuration Card */}
                  <div className="p-5 bg-brand-cream border border-brand-charcoal/5 rounded-lg space-y-5">
                    <div className="flex items-center space-x-2 border-b border-brand-charcoal/5 pb-2">
                      <Sliders className="w-4 h-4 text-brand-gold" />
                      <span className="text-[11px] font-mono tracking-widest uppercase font-bold text-brand-charcoal/80">1. Website Backdrop & Patterns</span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 font-sans text-xs">
                      {/* Left: Background Types */}
                      <div className="space-y-4">
                        <div className="space-y-1.5">
                          <label className="block text-[10px] font-mono uppercase tracking-wider text-brand-charcoal-light font-bold">Backdrop Visual Type</label>
                          <select
                            value={config.background?.patternType || 'none'}
                            onChange={(e) => {
                              onUpdateConfig({
                                ...config,
                                background: {
                                  ...(config.background || { opacity: 0.15, fixed: true, imageUrl: '' }),
                                  patternType: e.target.value
                                }
                              });
                              notifySave();
                            }}
                            className="w-full text-xs p-2.5 bg-brand-cream-dark border border-brand-charcoal/10 rounded focus:outline-none"
                          >
                            <option value="none">Solid Color Only (Clean Cream Canvas)</option>
                            <option value="ripple">Ocean Ripples (Aesthetic Outlines Pattern)</option>
                            <option value="paper-grain">Linen Paper Grain (Organic Material Texture)</option>
                            <option value="custom">Custom Backdrop Image (Upload or URL)</option>
                          </select>
                        </div>

                        {/* Always show custom image upload & URL fields so it is super obvious to users! */}
                        <div className="space-y-3 p-3.5 bg-brand-cream-dark rounded border border-brand-charcoal/5 animate-fade-in col-span-2">
                          <div className="space-y-1">
                            <label className="block text-[9px] font-mono uppercase text-brand-charcoal-light">Background Image URL</label>
                            <div className="relative">
                              <input
                                type="text"
                                placeholder="Paste image url (https://...)"
                                value={config.background?.imageUrl || ''}
                                onChange={(e) => {
                                  onUpdateConfig({
                                    ...config,
                                    background: {
                                      ...(config.background || { opacity: 0.15, fixed: true }),
                                      imageUrl: e.target.value,
                                      patternType: 'custom' // auto-switch to custom when URL is entered!
                                    }
                                  });
                                  notifySave();
                                }}
                                className="w-full text-xs p-2 pr-16 bg-brand-cream border border-brand-charcoal/10 rounded font-mono"
                              />
                              {config.background?.imageUrl && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    onUpdateConfig({
                                      ...config,
                                      background: {
                                        ...(config.background || { opacity: 0.15, fixed: true }),
                                        imageUrl: '',
                                        patternType: 'none'
                                      }
                                    });
                                    notifySave();
                                  }}
                                  className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] font-mono tracking-wider font-bold uppercase text-red-600 hover:text-red-700 transition-colors bg-brand-cream px-1.5 py-0.5 rounded border border-brand-charcoal/5 shadow-sm"
                                >
                                  Clear
                                </button>
                              )}
                            </div>
                          </div>

                          <div className="space-y-1">
                            <label className="block text-[9px] font-mono uppercase text-brand-charcoal-light">Or Upload Media File (Image/Video/GIF)</label>
                            <input
                              type="file"
                              accept="image/*,video/*"
                              onChange={async (e) => {
                                const file = e.target.files?.[0];
                                if (file) {
                                  try {
                                    const compressedBase64 = await compressImage(file, 1000, 1000, 0.50);
                                    onUpdateConfig({
                                      ...config,
                                      background: {
                                        ...(config.background || { opacity: 0.15, fixed: true }),
                                        imageUrl: compressedBase64,
                                        patternType: 'custom' // auto-switch to custom when uploaded!
                                      }
                                    });
                                    notifySave();
                                  } catch (err) {
                                    console.error('Failed to compress background upload:', err);
                                  }
                                }
                              }}
                              className="w-full text-xs font-mono text-brand-charcoal/70 cursor-pointer"
                            />
                            <p className="text-[9px] text-brand-charcoal/45 italic leading-tight mt-1">
                              Note: Uploading an image or typing a URL automatically activates the "Custom Backdrop Image" setting.
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Right: Background Settings */}
                      <div className="space-y-4">
                        <div className="space-y-1.5">
                          <label className="block text-[10px] font-mono uppercase tracking-wider text-brand-charcoal-light font-bold">Backdrop Opacity ({Math.round((config.background?.opacity ?? 0.15) * 100)}%)</label>
                          <input
                            type="range"
                            min="0.01"
                            max="0.80"
                            step="0.01"
                            value={config.background?.opacity ?? 0.15}
                            onChange={(e) => {
                              onUpdateConfig({
                                ...config,
                                background: {
                                  ...(config.background || { patternType: 'none', fixed: true, imageUrl: '' }),
                                  opacity: parseFloat(e.target.value)
                                }
                              });
                              notifySave();
                            }}
                            className="w-full accent-brand-gold cursor-pointer"
                          />
                        </div>

                        <div className="flex items-center space-x-2.5 pt-2">
                          <input
                            type="checkbox"
                            id="fixed-backdrop"
                            checked={config.background?.fixed ?? true}
                            onChange={(e) => {
                              onUpdateConfig({
                                ...config,
                                background: {
                                  ...(config.background || { opacity: 0.15, patternType: 'none', imageUrl: '' }),
                                  fixed: e.target.checked
                                }
                              });
                              notifySave();
                            }}
                            className="w-4 h-4 rounded border-brand-charcoal/10 text-brand-gold focus:ring-brand-gold cursor-pointer"
                          />
                          <label htmlFor="fixed-backdrop" className="text-xs text-brand-charcoal/80 cursor-pointer select-none">
                            Fixed (Parallax Scrolling) Backdrop Effect
                          </label>
                        </div>

                        {/* Background Preview thumbnail */}
                        {config.background?.imageUrl && (
                          <div className="border border-brand-charcoal/10 p-1 bg-brand-cream rounded h-20 w-44 overflow-hidden relative shadow-inner">
                            {isVideoUrl(config.background.imageUrl) ? (
                              <LoopingVideo src={config.background.imageUrl} autoPlay muted playsInline className="h-full w-full object-cover rounded opacity-40" />
                            ) : (
                              <SafeImage src={config.background.imageUrl} alt="Background Preview" className="h-full w-full object-cover rounded opacity-40" />
                            )}
                            <div className="absolute inset-0 flex items-center justify-center bg-brand-charcoal/10">
                              <span className="text-[8px] font-mono uppercase text-brand-charcoal bg-brand-cream/80 px-1.5 rounded">Active Backdrop</span>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* 2. Category Management Card */}
                  <div className="p-5 bg-brand-cream border border-brand-charcoal/5 rounded-lg space-y-5">
                    <div className="flex items-center space-x-2 border-b border-brand-charcoal/5 pb-2">
                      <Tag className="w-4 h-4 text-brand-gold" />
                      <span className="text-[11px] font-mono tracking-widest uppercase font-bold text-brand-charcoal/80">2. Catalog Category tags</span>
                    </div>

                    <p className="text-xs text-brand-charcoal-light">
                      Renaming a category tag will cascade down to update all active products currently assigned that category instantly. This preserves clean catalog tags!
                    </p>

                    {/* Category List */}
                    <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                      {(config.categories || [
                        'Aroma & Incense',
                        'Coastal Sculptures',
                        'Fine Storage',
                        'Ritual & Cleanse',
                        'Fine Stationery'
                      ]).map((cat) => {
                        const renameVal = catRenameStates[cat] ?? cat;
                        const productCount = config.products.filter(p => p.category === cat).length;

                        return (
                          <div key={cat} className="flex items-center justify-between p-2.5 bg-brand-cream-dark/60 border border-brand-charcoal/5 rounded space-x-2 hover:bg-brand-cream-dark transition-colors">
                            <div className="flex-1 flex items-center space-x-3.5">
                              {/* Rename Input */}
                              <input
                                type="text"
                                value={renameVal}
                                onChange={(e) => setCatRenameStates({ ...catRenameStates, [cat]: e.target.value })}
                                className="bg-brand-cream border border-brand-charcoal/10 rounded px-2 py-1 text-xs text-brand-charcoal font-medium max-w-xs focus:ring-1 focus:ring-brand-gold focus:outline-none"
                              />
                              <span className="text-[9px] font-mono text-brand-charcoal-light uppercase font-semibold">
                                {productCount} {productCount === 1 ? 'Product' : 'Products'}
                              </span>
                            </div>

                            <div className="flex items-center space-x-1.5">
                              {/* Apply Rename Trigger */}
                              {renameVal !== cat && (
                                <button
                                  onClick={() => {
                                    handleRenameCategory(cat, renameVal);
                                    // Remove the state entry so edit resolves
                                    const nextRename = { ...catRenameStates };
                                    delete nextRename[cat];
                                    setCatRenameStates(nextRename);
                                  }}
                                  className="p-1.5 bg-brand-gold text-[#FAF7F2] rounded hover:bg-opacity-90 transition-colors"
                                  title="Apply Category rename & cascade to products"
                                >
                                  <Check className="w-3.5 h-3.5" />
                                </button>
                              )}

                              {/* Delete Trigger */}
                              <button
                                onClick={() => {
                                  if (productCount > 0) {
                                    if (!confirm(`Warning: There are ${productCount} products in "${cat}". Deleting this category tab won't delete the products, but they'll fall back to default groups. Proceed?`)) {
                                      return;
                                    }
                                  }
                                  handleDeleteCategory(cat);
                                }}
                                className="p-1.5 hover:bg-red-50 text-brand-charcoal/50 hover:text-red-600 transition-colors rounded"
                                title="Remove Category Tab"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Add Category Form */}
                    <div className="pt-2 border-t border-brand-charcoal/5">
                      <div className="flex space-x-2">
                        <input
                          type="text"
                          placeholder="New Category Tag (e.g. Sculptured Scallops)"
                          value={newCatName}
                          onChange={(e) => setNewCatName(e.target.value)}
                          className="flex-1 text-xs p-2 bg-brand-cream-dark border border-brand-charcoal/15 rounded text-brand-charcoal font-sans"
                        />
                        <button
                          type="button"
                          onClick={handleAddCategory}
                          className="bg-brand-charcoal hover:bg-brand-charcoal-light text-brand-cream border border-brand-charcoal/5 text-xs px-4 py-2 font-mono uppercase tracking-widest font-bold flex items-center space-x-1 border rounded"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Add</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* HERO & STORY COPIES EDITING STORY */}
              {activeTab === 'hero-about' && (
                <div className="space-y-8 text-brand-charcoal">
                  <div>
                    <h4 className="font-serif italic text-2xl text-brand-charcoal mb-1">Landing Welcome & Story Pillars</h4>
                    <p className="text-brand-charcoal-light text-xs">
                      Tune the editorial copywriting on your homepage welcome hero banner and narrative pillars.
                    </p>
                  </div>

                  {/* HERO FORM */}
                  <form onSubmit={(e) => { e.preventDefault(); notifySave(); }} className="space-y-4 p-5 bg-brand-cream border border-brand-charcoal/5 rounded-lg">
                    <span className="block text-[10px] font-mono tracking-widest uppercase text-brand-gold font-bold border-b border-brand-charcoal/5 pb-2">1. Welcome Banner (Hero Section)</span>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1 col-span-2 md:col-span-1">
                        <label className="text-[10px] font-mono font-bold uppercase text-brand-charcoal/65">Studio Badge / Tag</label>
                        <input
                          type="text"
                          value={config.hero.tag}
                          onChange={(e) => onUpdateConfig({ ...config, hero: { ...config.hero, tag: e.target.value } })}
                          className="w-full p-2 bg-brand-cream-dark border border-brand-charcoal/10 rounded"
                        />
                      </div>
                      <div className="space-y-1 col-span-2 md:col-span-1">
                        <label className="text-[10px] font-mono font-bold uppercase text-brand-charcoal/65">Giant Background Watermark</label>
                        <input
                          type="text"
                          placeholder="Ocean Shell"
                          value={config.hero.watermarkText || ''}
                          onChange={(e) => onUpdateConfig({ ...config, hero: { ...config.hero, watermarkText: e.target.value } })}
                          className="w-full p-2 bg-brand-cream-dark border border-brand-charcoal/10 rounded font-serif italic"
                        />
                      </div>
                      
                      <div className="space-y-1 col-span-2">
                        <label className="text-[10px] font-mono font-bold uppercase text-brand-charcoal/65">Main Heading Title</label>
                        <input
                          type="text"
                          value={config.hero.title}
                          onChange={(e) => onUpdateConfig({ ...config, hero: { ...config.hero, title: e.target.value } })}
                          className="w-full p-2 bg-brand-cream-dark border border-brand-charcoal/10 rounded"
                        />
                      </div>
                      
                      <div className="space-y-1 col-span-2 font-sans">
                        <label className="text-[10px] font-mono font-bold uppercase text-brand-charcoal/65">Secondary Subtitle Description</label>
                        <textarea
                          value={config.hero.subtitle}
                          onChange={(e) => onUpdateConfig({ ...config, hero: { ...config.hero, subtitle: e.target.value } })}
                          rows={3}
                          className="w-full p-2 bg-brand-cream-dark border border-brand-charcoal/10 rounded focus:outline-none"
                        />
                      </div>

                      <div className="space-y-1 col-span-2 md:col-span-1">
                        <label className="text-[10px] font-mono font-bold uppercase text-brand-charcoal/65">Button Call-To-Action (CTA)</label>
                        <input
                          type="text"
                          value={config.hero.ctaText}
                          onChange={(e) => onUpdateConfig({ ...config, hero: { ...config.hero, ctaText: e.target.value } })}
                          className="w-full p-2 bg-brand-cream-dark border border-brand-charcoal/10 rounded"
                        />
                      </div>

                      {/* Hero English Translation Block */}
                      <div className="space-y-1.5 col-span-2 border-t border-brand-charcoal/10 pt-4">
                        <div className="flex justify-between items-center mb-1">
                          <span className="block text-[10px] tracking-wider uppercase font-mono text-brand-gold font-bold">
                            English Translation (Optional)
                          </span>
                          <button
                            type="button"
                            onClick={async () => {
                              if (!config.hero.title && !config.hero.subtitle) {
                                alert('Please fill out the Afrikaans Title and Subtitle first.');
                                return;
                              }
                              try {
                                setIsTranslating(true);
                                const toTranslate: string[] = [];
                                const indices: Record<string, number> = {};
                                
                                if (config.hero.tag) {
                                  indices.tag = toTranslate.length;
                                  toTranslate.push(config.hero.tag);
                                }
                                if (config.hero.watermarkText) {
                                  indices.watermarkText = toTranslate.length;
                                  toTranslate.push(config.hero.watermarkText);
                                }
                                if (config.hero.title) {
                                  indices.title = toTranslate.length;
                                  toTranslate.push(config.hero.title);
                                }
                                if (config.hero.subtitle) {
                                  indices.subtitle = toTranslate.length;
                                  toTranslate.push(config.hero.subtitle);
                                }
                                if (config.hero.ctaText) {
                                  indices.ctaText = toTranslate.length;
                                  toTranslate.push(config.hero.ctaText);
                                }

                                const results = await translateText(toTranslate, 'en');
                                if (results.length > 0) {
                                  const updatedHero = { ...config.hero };
                                  if ('tag' in indices) updatedHero.tag_en = results[indices.tag];
                                  if ('watermarkText' in indices) updatedHero.watermarkText_en = results[indices.watermarkText];
                                  if ('title' in indices) updatedHero.title_en = results[indices.title];
                                  if ('subtitle' in indices) updatedHero.subtitle_en = results[indices.subtitle];
                                  if ('ctaText' in indices) updatedHero.ctaText_en = results[indices.ctaText];
                                  
                                  onUpdateConfig({ ...config, hero: updatedHero });
                                } else {
                                  alert('Could not translate. Check if Gemini API Key is configured.');
                                }
                              } catch (err) {
                                console.error(err);
                                alert('Translation failed.');
                              } finally {
                                setIsTranslating(false);
                              }
                            }}
                            disabled={isTranslating}
                            className="px-2.5 py-1 bg-brand-charcoal text-brand-cream border text-[9px] font-mono font-bold rounded uppercase hover:bg-brand-gold hover:text-brand-charcoal transition-colors disabled:opacity-50"
                          >
                            {isTranslating ? 'Translating...' : '✨ Auto-Translate (Gemini AI)'}
                          </button>
                        </div>

                        <div className="bg-brand-cream-dark/35 p-3.5 rounded border border-brand-charcoal/5 space-y-3">
                          <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-1.5 col-span-2 md:col-span-1">
                              <label className="block text-[9px] font-mono uppercase text-brand-charcoal/65">Studio Badge / Tag (EN)</label>
                              <input
                                type="text"
                                value={config.hero.tag_en || ''}
                                onChange={(e) => onUpdateConfig({ ...config, hero: { ...config.hero, tag_en: e.target.value } })}
                                placeholder="e.g. Coastal Treasures"
                                className="w-full p-2 border rounded bg-brand-cream text-xs"
                              />
                            </div>
                            <div className="space-y-1.5 col-span-2 md:col-span-1">
                              <label className="block text-[9px] font-mono uppercase text-brand-charcoal/65">Giant Background Watermark (EN)</label>
                              <input
                                type="text"
                                value={config.hero.watermarkText_en || ''}
                                onChange={(e) => onUpdateConfig({ ...config, hero: { ...config.hero, watermarkText_en: e.target.value } })}
                                placeholder="e.g. Ocean Shell"
                                className="w-full p-2 border rounded bg-brand-cream text-xs"
                              />
                            </div>
                            <div className="space-y-1.5 col-span-2">
                              <label className="block text-[9px] font-mono uppercase text-brand-charcoal/65">Main Heading Title (EN)</label>
                              <input
                                type="text"
                                value={config.hero.title_en || ''}
                                onChange={(e) => onUpdateConfig({ ...config, hero: { ...config.hero, title_en: e.target.value } })}
                                placeholder="e.g. Artisan Shell Art & Sea Decor"
                                className="w-full p-2 border rounded bg-brand-cream text-xs"
                              />
                            </div>
                            <div className="space-y-1.5 col-span-2">
                              <label className="block text-[9px] font-mono uppercase text-brand-charcoal/65">Secondary Subtitle Description (EN)</label>
                              <textarea
                                value={config.hero.subtitle_en || ''}
                                onChange={(e) => onUpdateConfig({ ...config, hero: { ...config.hero, subtitle_en: e.target.value } })}
                                placeholder="e.g. Handmade coastal sculptures made with 24k gold..."
                                rows={3}
                                className="w-full p-2 border rounded bg-brand-cream text-xs leading-relaxed"
                              />
                            </div>
                            <div className="space-y-1.5 col-span-2 md:col-span-1">
                              <label className="block text-[9px] font-mono uppercase text-brand-charcoal/65">Button Call-To-Action (CTA) (EN)</label>
                              <input
                                type="text"
                                value={config.hero.ctaText_en || ''}
                                onChange={(e) => onUpdateConfig({ ...config, hero: { ...config.hero, ctaText_en: e.target.value } })}
                                placeholder="e.g. Discover Atelier"
                                className="w-full p-2 border rounded bg-brand-cream text-xs"
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* HERO IMAGERY CHANNELS */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-3 border-t border-brand-charcoal/5 text-xs font-sans">
                      {/* Primary Hero Artwork */}
                      <div className="p-3 bg-brand-cream-dark/50 border border-brand-charcoal/5 rounded space-y-2">
                        <span className="block text-[9px] font-bold uppercase text-brand-gold font-mono">A. Primary Hero Artwork</span>
                        <p className="text-[10px] text-brand-charcoal-light leading-snug">Choose an elegant shoreline placeholder or upload your custom design.</p>
                        
                        <div className="space-y-1.5">
                          <div className="relative">
                            <input
                              type="text"
                              placeholder="Artwork Custom URL (https://...)"
                              value={config.hero.imageUrl || ''}
                              onChange={(e) => {
                                onUpdateConfig({ ...config, hero: { ...config.hero, imageUrl: e.target.value } });
                                notifySave();
                              }}
                              className="w-full p-2 pr-16 text-xs bg-brand-cream border border-brand-charcoal/10 rounded font-mono"
                            />
                            {config.hero.imageUrl && (
                              <button
                                type="button"
                                onClick={() => {
                                  onUpdateConfig({ ...config, hero: { ...config.hero, imageUrl: '' } });
                                  notifySave();
                                }}
                                className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] font-mono tracking-wider font-bold uppercase text-red-600 hover:text-red-700 transition-colors bg-brand-cream px-1.5 py-0.5 rounded border border-brand-charcoal/5 shadow-sm"
                              >
                                Clear
                              </button>
                            )}
                          </div>
                          <div className="flex items-center justify-between">
                            <input
                              type="file"
                              accept="image/*,video/*"
                              onChange={async (e) => {
                                const file = e.target.files?.[0];
                                if (file) {
                                  try {
                                    const compressed = await compressImage(file, 800, 800, 0.55);
                                    onUpdateConfig({ ...config, hero: { ...config.hero, imageUrl: compressed } });
                                    notifySave();
                                  } catch (err) {
                                    console.error('Failed to compress image:', err);
                                  }
                                }
                              }}
                              className="text-[10px] text-brand-charcoal-light cursor-pointer"
                            />
                            {config.hero.imageUrl && (
                              <button
                                type="button"
                                onClick={() => { onUpdateConfig({ ...config, hero: { ...config.hero, imageUrl: '' } }); notifySave(); }}
                                className="text-[9px] text-red-600 font-mono font-bold uppercase hover:underline"
                              >
                                Reset Vector
                              </button>
                            )}
                          </div>
                        </div>

                        {config.hero.imageUrl && (
                          <div className="h-16 w-full max-w-[120px] rounded overflow-hidden border border-brand-charcoal/10 mt-1">
                            {isVideoUrl(config.hero.imageUrl) ? (
                              <LoopingVideo src={config.hero.imageUrl} autoPlay muted playsInline className="h-full w-full object-cover" />
                            ) : (
                              <SafeImage src={config.hero.imageUrl} alt="Hero Preview" className="h-full w-full object-cover" />
                            )}
                          </div>
                        )}
                      </div>

                      {/* Secondary Card Overlap Artwork */}
                      <div className="p-3 bg-brand-cream-dark/50 border border-brand-charcoal/5 rounded space-y-2">
                        <span className="block text-[9px] font-bold uppercase text-brand-gold font-mono">B. Secondary Card Overlap Art</span>
                        <p className="text-[10px] text-brand-charcoal-light leading-snug">Watermark backdrop image overlay for the smaller gilded card info box.</p>
                        
                        <div className="space-y-1.5">
                          <div className="relative">
                            <input
                              type="text"
                              placeholder="Overlap image URL (https://...)"
                              value={config.hero.secondaryImageUrl || ''}
                              onChange={(e) => {
                                onUpdateConfig({ ...config, hero: { ...config.hero, secondaryImageUrl: e.target.value } });
                                notifySave();
                              }}
                              className="w-full p-2 pr-16 text-xs bg-brand-cream border border-brand-charcoal/10 rounded font-mono"
                            />
                            {config.hero.secondaryImageUrl && (
                              <button
                                type="button"
                                onClick={() => {
                                  onUpdateConfig({ ...config, hero: { ...config.hero, secondaryImageUrl: '' } });
                                  notifySave();
                                }}
                                className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] font-mono tracking-wider font-bold uppercase text-red-600 hover:text-red-700 transition-colors bg-brand-cream px-1.5 py-0.5 rounded border border-brand-charcoal/5 shadow-sm"
                              >
                                Clear
                              </button>
                            )}
                          </div>
                          <div className="flex items-center justify-between">
                            <input
                              type="file"
                              accept="image/*,video/*"
                              onChange={async (e) => {
                                const file = e.target.files?.[0];
                                if (file) {
                                  try {
                                    const compressed = await compressImage(file, 600, 600, 0.55);
                                    onUpdateConfig({ ...config, hero: { ...config.hero, secondaryImageUrl: compressed } });
                                    notifySave();
                                  } catch (err) {
                                    console.error('Failed to compress image:', err);
                                  }
                                }
                              }}
                              className="text-[10px] text-brand-charcoal-light cursor-pointer"
                            />
                            {config.hero.secondaryImageUrl && (
                              <button
                                type="button"
                                onClick={() => { onUpdateConfig({ ...config, hero: { ...config.hero, secondaryImageUrl: '' } }); notifySave(); }}
                                className="text-[9px] text-red-600 font-mono font-bold uppercase hover:underline"
                              >
                                Reset Card
                              </button>
                            )}
                          </div>
                        </div>

                        {config.hero.secondaryImageUrl && (
                          <div className="h-16 w-full max-w-[120px] rounded overflow-hidden border border-brand-charcoal/10 mt-1">
                            {isVideoUrl(config.hero.secondaryImageUrl) ? (
                              <LoopingVideo src={config.hero.secondaryImageUrl} autoPlay muted playsInline className="h-full w-full object-cover" />
                            ) : (
                              <SafeImage src={config.hero.secondaryImageUrl} alt="Secondary Preview" className="h-full w-full object-cover" />
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </form>

                  {/* ABOUT / STORY FORM */}
                  <form onSubmit={(e) => { e.preventDefault(); notifySave(); }} className="space-y-5 p-5 bg-brand-cream border border-brand-charcoal/5 rounded-lg animate-fade-in">
                    <span className="block text-[10px] font-mono tracking-widest uppercase text-brand-gold font-bold border-b border-brand-charcoal/5 pb-2">2. Our Story / Heritage Section</span>
                    
                    <div className="space-y-3 font-sans text-xs">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1 col-span-2">
                          <label className="text-[10px] font-mono font-semibold uppercase text-brand-charcoal/50">Story Tagline / Header</label>
                          <input
                            type="text"
                            value={config.about.tag}
                            onChange={(e) => onUpdateConfig({ ...config, about: { ...config.about, tag: e.target.value } })}
                            className="w-full p-2 bg-brand-cream-dark border border-brand-charcoal/10 rounded"
                          />
                        </div>
                        
                        <div className="space-y-1 col-span-2">
                          <label className="text-[10px] font-mono font-semibold uppercase text-brand-charcoal/50">Story Heading</label>
                          <input
                            type="text"
                            value={config.about.title}
                            onChange={(e) => onUpdateConfig({ ...config, about: { ...config.about, title: e.target.value } })}
                            className="w-full p-2 bg-brand-cream-dark border border-brand-charcoal/10 rounded"
                          />
                        </div>
                        
                        <div className="space-y-1 col-span-2">
                          <label className="text-[10px] font-mono font-semibold uppercase text-brand-charcoal/50">Descriptive Story Text Overview</label>
                          <textarea
                            value={config.about.subtitle}
                            onChange={(e) => onUpdateConfig({ ...config, about: { ...config.about, subtitle: e.target.value } })}
                            rows={4}
                            className="w-full p-2 bg-brand-cream-dark border border-brand-charcoal/10 rounded"
                          />
                        </div>
                      </div>

                      {/* STORY METADATA MAPS & BACKGROUND PHOTO */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-3 border-t border-brand-charcoal/5">
                        {/* Blueprint narrative */}
                        <div className="space-y-3.5">
                          <div className="space-y-1">
                            <label className="text-[10px] font-mono font-bold uppercase text-brand-charcoal/65">Atelier Location / Street Address</label>
                            <input
                              type="text"
                              value={config.about.coordinates || ''}
                              placeholder="e.g. 15 Beach Boulevard, Jeffreys Bay, 6330"
                              onChange={(e) => {
                                onUpdateConfig({ ...config, about: { ...config.about, coordinates: e.target.value } });
                                notifySave();
                              }}
                              className="w-full p-2 bg-brand-cream-dark border border-brand-charcoal/10 rounded font-sans text-xs"
                            />
                          </div>

                          <div className="grid grid-cols-2 gap-3 pt-1">
                            <div className="space-y-1">
                              <label className="text-[10px] font-mono font-bold uppercase text-brand-gold">Atelier Town (Afrikaans)</label>
                              <input
                                type="text"
                                value={config.about.atelierTown || ''}
                                placeholder="e.g. Jeffreysbaai"
                                onChange={(e) => {
                                  onUpdateConfig({ ...config, about: { ...config.about, atelierTown: e.target.value } });
                                  notifySave();
                                }}
                                className="w-full p-2 bg-brand-cream-dark border border-brand-charcoal/10 rounded font-sans text-xs font-semibold"
                              />
                            </div>
                            <div className="space-y-1">
                              <label className="text-[10px] font-mono font-bold uppercase text-brand-gold">Atelier Town (English)</label>
                              <input
                                type="text"
                                value={config.about.atelierTown_en || ''}
                                placeholder="e.g. Jeffreys Bay"
                                onChange={(e) => {
                                  onUpdateConfig({ ...config, about: { ...config.about, atelierTown_en: e.target.value } });
                                  notifySave();
                                }}
                                className="w-full p-2 bg-brand-cream-dark border border-brand-charcoal/10 rounded font-sans text-xs font-semibold"
                              />
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-3 pt-1">
                            <div className="space-y-1">
                              <label className="text-[10px] font-mono font-bold uppercase text-brand-gold">Cart Pickup Notice Title (Afrikaans)</label>
                              <input
                                type="text"
                                value={config.about.pickupNoticeTitle || ''}
                                placeholder="e.g. ⚓ Enkel Afhaal By Atelier"
                                onChange={(e) => {
                                  onUpdateConfig({ ...config, about: { ...config.about, pickupNoticeTitle: e.target.value } });
                                  notifySave();
                                }}
                                className="w-full p-2 bg-brand-cream-dark border border-brand-charcoal/10 rounded font-sans text-xs"
                              />
                            </div>
                            <div className="space-y-1">
                              <label className="text-[10px] font-mono font-bold uppercase text-brand-gold">Cart Pickup Notice Title (English)</label>
                              <input
                                type="text"
                                value={config.about.pickupNoticeTitle_en || ''}
                                placeholder="e.g. ⚓ Atelier Pick-Up Only"
                                onChange={(e) => {
                                  onUpdateConfig({ ...config, about: { ...config.about, pickupNoticeTitle_en: e.target.value } });
                                  notifySave();
                                }}
                                className="w-full p-2 bg-brand-cream-dark border border-brand-charcoal/10 rounded font-sans text-xs"
                              />
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-3 pt-1">
                            <div className="space-y-1">
                              <label className="text-[10px] font-mono font-bold uppercase text-brand-gold">Cart Pickup Notice Message (Afrikaans)</label>
                              <textarea
                                value={config.about.pickupNoticeDesc || ''}
                                placeholder="e.g. Ons unieke skulpkunswerke kan direk opgetel word..."
                                onChange={(e) => {
                                  onUpdateConfig({ ...config, about: { ...config.about, pickupNoticeDesc: e.target.value } });
                                  notifySave();
                                }}
                                rows={2}
                                className="w-full p-2 bg-brand-cream-dark border border-brand-charcoal/10 rounded font-sans text-xs"
                              />
                            </div>
                            <div className="space-y-1">
                              <label className="text-[10px] font-mono font-bold uppercase text-brand-gold">Cart Pickup Notice Message (English)</label>
                              <textarea
                                value={config.about.pickupNoticeDesc_en || ''}
                                placeholder="e.g. Our unique coastal shell art pieces can be collected..."
                                onChange={(e) => {
                                  onUpdateConfig({ ...config, about: { ...config.about, pickupNoticeDesc_en: e.target.value } });
                                  notifySave();
                                }}
                                rows={2}
                                className="w-full p-2 bg-brand-cream-dark border border-brand-charcoal/10 rounded font-sans text-xs"
                              />
                            </div>
                          </div>

                          <div className="space-y-1">
                            <label className="text-[10px] font-mono font-bold uppercase text-brand-charcoal/65">Blueprint Details Narrative Text</label>
                            <textarea
                              value={config.about.authorQuote || ''}
                              onChange={(e) => {
                                onUpdateConfig({ ...config, about: { ...config.about, authorQuote: e.target.value } });
                                notifySave();
                              }}
                              rows={3}
                              className="w-full p-2 bg-brand-cream-dark border border-brand-charcoal/10 rounded text-xs"
                            />
                          </div>

                          <div className="space-y-1">
                            <label className="text-[10px] font-mono font-bold uppercase text-brand-charcoal/65">Blueprint Card Header Tag (English)</label>
                            <input
                              type="text"
                              value={config.about.cabinTag || ''}
                              placeholder="e.g. Our Atelier Blueprint"
                              onChange={(e) => {
                                onUpdateConfig({ ...config, about: { ...config.about, cabinTag: e.target.value } });
                                notifySave();
                              }}
                              className="w-full p-2 bg-brand-cream-dark border border-brand-charcoal/10 rounded font-sans text-xs"
                            />
                          </div>

                          <div className="space-y-1">
                            <label className="text-[10px] font-mono font-bold uppercase text-brand-charcoal/65">Blueprint Card Title (English)</label>
                            <input
                              type="text"
                              value={config.about.cabinTitle || ''}
                              placeholder="e.g. Twanette's Harbor Cabin"
                              onChange={(e) => {
                                onUpdateConfig({ ...config, about: { ...config.about, cabinTitle: e.target.value } });
                                notifySave();
                              }}
                              className="w-full p-2 bg-brand-cream-dark border border-brand-charcoal/10 rounded font-sans text-xs"
                            />
                          </div>

                          <div className="space-y-1">
                            <label className="text-[10px] font-mono font-bold uppercase text-brand-charcoal/65">Atelier Facebook Page Link</label>
                            <input
                                type="text"
                                value={config.about.facebookUrl || ''}
                                placeholder="e.g. https://www.facebook.com/twanetteshellarts"
                                onChange={(e) => {
                                  onUpdateConfig({ ...config, about: { ...config.about, facebookUrl: e.target.value } });
                                  notifySave();
                                }}
                                className="w-full p-2 bg-brand-cream-dark border border-brand-charcoal/10 rounded font-mono text-xs text-brand-gold font-semibold"
                            />
                          </div>

                          {/* About English Translation Block */}
                          <div className="space-y-1.5 border-t border-brand-charcoal/10 pt-4">
                            <div className="flex justify-between items-center mb-1">
                              <span className="block text-[10px] tracking-wider uppercase font-mono text-brand-gold font-bold">
                                English Translation (Optional)
                              </span>
                              <button
                                type="button"
                                onClick={async () => {
                                  if (!config.about.title && !config.about.subtitle) {
                                    alert('Please fill out the Afrikaans Story Title and Narrative Text first.');
                                    return;
                                  }
                                  try {
                                    setIsTranslating(true);
                                    const toTranslate: string[] = [];
                                    const indices: Record<string, number> = {};
                                    
                                    if (config.about.tag) {
                                      indices.tag = toTranslate.length;
                                      toTranslate.push(config.about.tag);
                                    }
                                    if (config.about.title) {
                                      indices.title = toTranslate.length;
                                      toTranslate.push(config.about.title);
                                    }
                                    if (config.about.subtitle) {
                                      indices.subtitle = toTranslate.length;
                                      toTranslate.push(config.about.subtitle);
                                    }
                                    if (config.about.authorQuote) {
                                      indices.authorQuote = toTranslate.length;
                                      toTranslate.push(config.about.authorQuote);
                                    }
                                    if (config.about.cabinTag) {
                                      indices.cabinTag = toTranslate.length;
                                      toTranslate.push(config.about.cabinTag);
                                    }
                                    if (config.about.cabinTitle) {
                                      indices.cabinTitle = toTranslate.length;
                                      toTranslate.push(config.about.cabinTitle);
                                    }

                                    const results = await translateText(toTranslate, 'en');
                                    if (results.length > 0) {
                                      const updatedAbout = { ...config.about };
                                      if ('tag' in indices) updatedAbout.tag_en = results[indices.tag];
                                      if ('title' in indices) updatedAbout.title_en = results[indices.title];
                                      if ('subtitle' in indices) updatedAbout.subtitle_en = results[indices.subtitle];
                                      if ('authorQuote' in indices) updatedAbout.authorQuote_en = results[indices.authorQuote];
                                      if ('cabinTag' in indices) updatedAbout.cabinTag_en = results[indices.cabinTag];
                                      if ('cabinTitle' in indices) updatedAbout.cabinTitle_en = results[indices.cabinTitle];
                                      
                                      onUpdateConfig({ ...config, about: updatedAbout });
                                    } else {
                                      alert('Could not translate. Check if Gemini API Key is configured.');
                                    }
                                  } catch (err) {
                                    console.error(err);
                                    alert('Translation failed.');
                                  } finally {
                                    setIsTranslating(false);
                                  }
                                }}
                                disabled={isTranslating}
                                className="px-2.5 py-1 bg-brand-charcoal text-brand-cream border text-[9px] font-mono font-bold rounded uppercase hover:bg-brand-gold hover:text-brand-charcoal transition-colors disabled:opacity-50"
                              >
                                {isTranslating ? 'Translating...' : '✨ Auto-Translate (Gemini AI)'}
                              </button>
                            </div>

                            <div className="bg-brand-cream-dark/35 p-3.5 rounded border border-brand-charcoal/5 space-y-3">
                              <div className="space-y-1.5">
                                <label className="block text-[9px] font-mono uppercase text-brand-charcoal/65">Story Tagline / Header (EN)</label>
                                <input
                                  type="text"
                                  value={config.about.tag_en || ''}
                                  onChange={(e) => onUpdateConfig({ ...config, about: { ...config.about, tag_en: e.target.value } })}
                                  placeholder="e.g. Handmade & sun-bleached"
                                  className="w-full p-2 border rounded bg-brand-cream text-xs"
                                />
                              </div>
                              <div className="space-y-1.5">
                                <label className="block text-[9px] font-mono uppercase text-brand-charcoal/65">Story Heading (EN)</label>
                                <input
                                  type="text"
                                  value={config.about.title_en || ''}
                                  onChange={(e) => onUpdateConfig({ ...config, about: { ...config.about, title_en: e.target.value } })}
                                  placeholder="e.g. A Delicate Alliance of Tide and Polish"
                                  className="w-full p-2 border rounded bg-brand-cream text-xs"
                                />
                              </div>
                              <div className="space-y-1.5">
                                <label className="block text-[9px] font-mono uppercase text-brand-charcoal/65">Story Text Overview (EN)</label>
                                <textarea
                                  value={config.about.subtitle_en || ''}
                                  onChange={(e) => onUpdateConfig({ ...config, about: { ...config.about, subtitle_en: e.target.value } })}
                                  placeholder="e.g. Sourced from remote tidal shorelines..."
                                  rows={4}
                                  className="w-full p-2 border rounded bg-brand-cream text-xs leading-relaxed"
                                />
                              </div>
                              <div className="space-y-1.5">
                                <label className="block text-[9px] font-mono uppercase text-brand-charcoal/65">Blueprint Details Narrative Text (EN)</label>
                                <textarea
                                  value={config.about.authorQuote_en || ''}
                                  onChange={(e) => onUpdateConfig({ ...config, about: { ...config.about, authorQuote_en: e.target.value } })}
                                  placeholder="e.g. Our boutique shoreline workspace is located..."
                                  rows={3}
                                  className="w-full p-2 border rounded bg-brand-cream text-xs leading-relaxed"
                                />
                              </div>
                              <div className="space-y-1.5">
                                <label className="block text-[9px] font-mono uppercase text-brand-charcoal/65">Blueprint Card Header Tag (EN)</label>
                                <input
                                  type="text"
                                  value={config.about.cabinTag_en || ''}
                                  onChange={(e) => onUpdateConfig({ ...config, about: { ...config.about, cabinTag_en: e.target.value } })}
                                  placeholder="e.g. Our Atelier Blueprint"
                                  className="w-full p-2 border rounded bg-brand-cream text-xs"
                                />
                              </div>
                              <div className="space-y-1.5">
                                <label className="block text-[9px] font-mono uppercase text-brand-charcoal/65">Blueprint Card Title (EN)</label>
                                <input
                                  type="text"
                                  value={config.about.cabinTitle_en || ''}
                                  onChange={(e) => onUpdateConfig({ ...config, about: { ...config.about, cabinTitle_en: e.target.value } })}
                                  placeholder="e.g. Twanette's Harbor Cabin"
                                  className="w-full p-2 border rounded bg-brand-cream text-xs"
                                />
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Heritage Backdrop Image picker */}
                        <div className="p-3 bg-brand-cream-dark/50 border border-brand-charcoal/5 rounded space-y-2">
                          <span className="block text-[9px] font-bold uppercase text-brand-gold font-mono">C. Story Atelier Custom Photo</span>
                          <p className="text-[10px] text-brand-charcoal-light leading-snug">Replaces the compass sketch inside the story card blueprint layout.</p>
                          
                          <div className="space-y-1.5">
                            <div className="relative">
                              <input
                                type="text"
                                placeholder="Image URL link (https://...)"
                                value={config.about.imageUrl || ''}
                                onChange={(e) => {
                                  onUpdateConfig({ ...config, about: { ...config.about, imageUrl: e.target.value } });
                                  notifySave();
                                }}
                                className="w-full p-2 pr-16 text-xs bg-brand-cream border border-brand-charcoal/10 rounded font-mono"
                              />
                              {config.about.imageUrl && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    onUpdateConfig({ ...config, about: { ...config.about, imageUrl: '' } });
                                    notifySave();
                                  }}
                                  className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] font-mono tracking-wider font-bold uppercase text-red-600 hover:text-red-700 transition-colors bg-brand-cream px-1.5 py-0.5 rounded border border-brand-charcoal/5 shadow-sm"
                                >
                                  Clear
                                </button>
                              )}
                            </div>
                            <div className="flex items-center justify-between">
                              <input
                                type="file"
                                accept="image/*,video/*"
                                onChange={async (e) => {
                                  const file = e.target.files?.[0];
                                  if (file) {
                                    try {
                                      const compressed = await compressImage(file, 800, 800, 0.55);
                                      onUpdateConfig({ ...config, about: { ...config.about, imageUrl: compressed } });
                                      notifySave();
                                    } catch (err) {
                                      console.error('Failed to compress image:', err);
                                    }
                                  }
                                }}
                                className="text-[10px] text-brand-charcoal-light cursor-pointer"
                              />
                              {config.about.imageUrl && (
                                <button
                                  type="button"
                                  onClick={() => { onUpdateConfig({ ...config, about: { ...config.about, imageUrl: '' } }); notifySave(); }}
                                  className="text-[9px] text-red-600 font-mono font-bold uppercase hover:underline"
                                >
                                  Reset Photo
                                </button>
                              )}
                            </div>
                          </div>

                          {config.about.imageUrl && (
                            <div className="h-16 w-full max-w-[120px] rounded overflow-hidden border border-brand-charcoal/10 mt-1">
                              {isVideoUrl(config.about.imageUrl) ? (
                                <LoopingVideo src={config.about.imageUrl} autoPlay muted playsInline className="h-full w-full object-cover" />
                              ) : (
                                <SafeImage src={config.about.imageUrl} alt="Atelier Preview" className="h-full w-full object-cover" />
                              )}
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Pillars Editing */}
                      <div className="space-y-3 pt-3 border-t border-brand-charcoal/10">
                        <span className="block font-mono text-[9px] uppercase tracking-wider text-brand-charcoal-light font-bold">Heritage Pillars (Three core values)</span>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          {config.about.pillars.map((pillar, pIdx) => (
                            <div key={pIdx} className="p-3 bg-brand-cream-dark/50 border border-brand-charcoal/5 rounded space-y-2">
                              <span className="block font-mono text-[10px] font-bold text-brand-gold">Pillar #{pIdx + 1}</span>
                              <input
                                type="text"
                                value={pillar.title}
                                onChange={(e) => {
                                  const updatedPillars = [...config.about.pillars];
                                  updatedPillars[pIdx] = { ...pillar, title: e.target.value };
                                  onUpdateConfig({ ...config, about: { ...config.about, pillars: updatedPillars } });
                                }}
                                placeholder="Pillar Title"
                                className="w-full p-1.5 text-xs bg-brand-cream border border-brand-charcoal/10 rounded font-semibold"
                              />
                              <textarea
                                value={pillar.desc}
                                onChange={(e) => {
                                  const updatedPillars = [...config.about.pillars];
                                  updatedPillars[pIdx] = { ...pillar, desc: e.target.value };
                                  onUpdateConfig({ ...config, about: { ...config.about, pillars: updatedPillars } });
                                }}
                                placeholder="Short core value explanation"
                                rows={3}
                                className="w-full p-1.5 text-[11px] bg-brand-cream border border-brand-charcoal/10 rounded font-sans leading-relaxed"
                              />
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </form>
                </div>
              )}

              {/* PRODUCTS CATALOG MANAGEMENT */}
              {activeTab === 'products' && (
                <div className="space-y-6 text-brand-charcoal">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-serif italic text-2xl text-brand-charcoal">Handmade Catalog Inventory</h4>
                      <p className="text-brand-charcoal-light text-xs">
                        Add, edit, alter sizes/pricing, or delete natural items from your gallery grid.
                      </p>
                    </div>

                    {!editingProduct && !isAddingProduct && (
                      <button
                        onClick={() => {
                          setEditingProduct({
                            id: `product-${Date.now()}`,
                            title: '',
                            price: 0,
                            category: config.categories?.[0] || 'Aroma & Incense',
                            description: '',
                            details: [],
                            size: '',
                            image: 'bg-radial-gradient(ellipse_at_bottom_left,_var(--tw-gradient-stops)) from-stone-200 via-amber-50 to-emerald-100',
                            hoverImage: 'bg-radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops)) from-stone-100 via-amber-100 to-amber-50'
                          });
                          setIsAddingProduct(true);
                        }}
                        className="py-2.5 px-4 bg-brand-charcoal font-mono border text-brand-cream border-brand-charcoal hover:bg-brand-charcoal-light transition-colors text-[10px] font-bold uppercase tracking-widest rounded flex items-center space-x-1.5"
                      >
                        <Plus className="w-4 h-4" />
                        <span>Add Product</span>
                      </button>
                    )}
                  </div>

                  {editingProduct || isAddingProduct ? (
                    
                    /* EDIT OR ADD PRODUCT FORM */
                    <form onSubmit={handleSaveProduct} className="p-6 bg-brand-cream border border-brand-charcoal/10 rounded-lg space-y-4">
                      <div className="flex items-center justify-between border-b border-brand-charcoal/10 pb-3">
                        <span className="font-serif italic text-lg text-brand-charcoal">
                          {isAddingProduct ? 'Assembling A New Creation Card' : `Editing Artwork: ${editingProduct?.title}`}
                        </span>
                        <button
                          type="button"
                          onClick={() => { setEditingProduct(null); setIsAddingProduct(false); }}
                          className="p-1 hover:bg-brand-cream-dark rounded shrink-0 font-bold"
                        >
                          ✕
                        </button>
                      </div>

                      <div className="grid grid-cols-2 gap-4 text-xs font-sans">
                        <div className="space-y-1.5 col-span-2">
                          <label className="block text-[10px] font-mono font-bold uppercase">Artwork Title</label>
                          <input
                            type="text"
                            value={editingProduct?.title || ''}
                            onChange={(e) => setEditingProduct({ ...editingProduct, title: e.target.value })}
                            required
                            className="w-full p-2 border rounded bg-brand-cream-dark"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="block text-[10px] font-mono font-bold uppercase">Atelier Price (R / ZAR)</label>
                          <input
                            type="number"
                            value={editingProduct?.price || ''}
                            onChange={(e) => setEditingProduct({ ...editingProduct, price: Number(e.target.value) })}
                            required
                            min="0"
                            className="w-full p-2 border rounded bg-brand-cream-dark"
                          />
                        </div>

                        <div className="space-y-1.5 font-sans col-span-1">
                          <label className="block text-[10px] font-mono font-bold uppercase">Artwork Category</label>
                          <select
                            value={editingProduct?.category || 'Aroma & Incense'}
                            onChange={(e) => setEditingProduct({ ...editingProduct, category: e.target.value })}
                            className="w-full p-2 border rounded cursor-pointer bg-brand-cream-dark text-xs"
                          >
                            {(config.categories || [
                              'Aroma & Incense',
                              'Coastal Sculptures',
                              'Fine Storage',
                              'Ritual & Cleanse',
                              'Fine Stationery'
                            ]).map((cat) => (
                              <option key={cat} value={cat}>{cat}</option>
                            ))}
                          </select>
                        </div>

                        <div className="space-y-1.5 col-span-2">
                          <label className="block text-[10px] font-mono font-bold uppercase">Size Dimension Info</label>
                          <input
                            type="text"
                            value={editingProduct?.size || ''}
                            onChange={(e) => setEditingProduct({ ...editingProduct, size: e.target.value })}
                            placeholder="e.g. Medium (14x12cm), Pair (approx 9cm each)"
                            className="w-full p-2 border rounded bg-brand-cream-dark"
                          />
                        </div>

                        <div className="space-y-1.5 col-span-2">
                          <label className="block text-[10px] font-mono font-bold uppercase">Story / Description text</label>
                          <textarea
                            value={editingProduct?.description || ''}
                            onChange={(e) => setEditingProduct({ ...editingProduct, description: e.target.value })}
                            required
                            rows={3}
                            className="w-full p-2 border rounded bg-brand-cream-dark leading-relaxed"
                          />
                        </div>

                        {/* Details items list */}
                        <div className="space-y-1.5 col-span-2">
                          <label className="block text-[10px] font-mono font-bold uppercase">Physical properties / details checklist (Line per checklist item)</label>
                          <textarea
                            value={editingProduct?.details?.join('\n') || ''}
                            onChange={(e) => setEditingProduct({ ...editingProduct, details: e.target.value.split('\n') })}
                            placeholder="Genuine sustainably-sourced Tasmanian abalone&#10;Water-polished for intense iridescence&#10;Fitted premium native Walnut tripod base"
                            rows={4}
                            className="w-full p-2 border rounded bg-brand-cream-dark leading-relaxed"
                          />
                        </div>

                        {/* English Translation Sub-section */}
                        <div className="space-y-1.5 col-span-2 border-t border-brand-charcoal/10 pt-4">
                          <div className="flex justify-between items-center mb-1">
                            <span className="block text-[10px] tracking-wider uppercase font-mono text-brand-gold font-bold">
                              English Translation (Optional)
                            </span>
                            <button
                              type="button"
                              onClick={async () => {
                                if (!editingProduct?.title && !editingProduct?.description) {
                                  alert('Please fill out the Afrikaans Title and Description first.');
                                  return;
                                }
                                try {
                                  setIsTranslating(true);
                                  const toTranslate: string[] = [];
                                  const indices: Record<string, number> = {};
                                  
                                  if (editingProduct.title) {
                                    indices.title = toTranslate.length;
                                    toTranslate.push(editingProduct.title);
                                  }
                                  if (editingProduct.size) {
                                    indices.size = toTranslate.length;
                                    toTranslate.push(editingProduct.size);
                                  }
                                  if (editingProduct.description) {
                                    indices.description = toTranslate.length;
                                    toTranslate.push(editingProduct.description);
                                  }
                                  if (editingProduct.details && editingProduct.details.length > 0) {
                                    indices.detailsStart = toTranslate.length;
                                    editingProduct.details.forEach(d => toTranslate.push(d));
                                    indices.detailsEnd = toTranslate.length;
                                  }

                                  const results = await translateText(toTranslate, 'en');
                                  if (results.length > 0) {
                                    const updated: Partial<Product> = { ...editingProduct };
                                    if ('title' in indices) {
                                      updated.title_en = results[indices.title];
                                    }
                                    if ('size' in indices) {
                                      updated.size_en = results[indices.size];
                                    }
                                    if ('description' in indices) {
                                      updated.description_en = results[indices.description];
                                    }
                                    if ('detailsStart' in indices) {
                                      const detailsTranslated = results.slice(indices.detailsStart, indices.detailsEnd);
                                      updated.details_en = detailsTranslated;
                                    }
                                    setEditingProduct(updated);
                                  } else {
                                    alert('Could not translate. Check if Gemini API Key is configured.');
                                  }
                                } catch (err) {
                                  console.error(err);
                                  alert('Translation failed.');
                                } finally {
                                  setIsTranslating(false);
                                }
                              }}
                              disabled={isTranslating}
                              className="px-2.5 py-1 bg-brand-charcoal text-brand-cream border text-[9px] font-mono font-bold rounded uppercase hover:bg-brand-gold hover:text-brand-charcoal transition-colors disabled:opacity-50"
                            >
                              {isTranslating ? 'Translating...' : '✨ Auto-Translate (Gemini AI)'}
                            </button>
                          </div>

                          <div className="bg-brand-cream-dark/35 p-3.5 rounded border border-brand-charcoal/5 space-y-3">
                            <div className="space-y-1.5">
                              <label className="block text-[9px] font-mono uppercase text-brand-charcoal/65">Artwork Title (EN)</label>
                              <input
                                type="text"
                                value={editingProduct?.title_en || ''}
                                onChange={(e) => setEditingProduct({ ...editingProduct, title_en: e.target.value })}
                                placeholder="Auto-translated or manual English title"
                                className="w-full p-2 border rounded bg-brand-cream text-xs"
                              />
                            </div>
                            <div className="space-y-1.5">
                              <label className="block text-[9px] font-mono uppercase text-brand-charcoal/65">Size Dimension (EN)</label>
                              <input
                                type="text"
                                value={editingProduct?.size_en || ''}
                                onChange={(e) => setEditingProduct({ ...editingProduct, size_en: e.target.value })}
                                placeholder="e.g. Medium (14x12cm)"
                                className="w-full p-2 border rounded bg-brand-cream text-xs"
                              />
                            </div>
                            <div className="space-y-1.5">
                              <label className="block text-[9px] font-mono uppercase text-brand-charcoal/65">Story / Description (EN)</label>
                              <textarea
                                value={editingProduct?.description_en || ''}
                                onChange={(e) => setEditingProduct({ ...editingProduct, description_en: e.target.value })}
                                placeholder="Auto-translated or manual English description"
                                rows={3}
                                className="w-full p-2 border rounded bg-brand-cream text-xs leading-relaxed"
                              />
                            </div>
                            <div className="space-y-1.5">
                              <label className="block text-[9px] font-mono uppercase text-brand-charcoal/65">Details Checklist (EN) - Line per item</label>
                              <textarea
                                value={editingProduct?.details_en?.join('\n') || ''}
                                onChange={(e) => setEditingProduct({ ...editingProduct, details_en: e.target.value.split('\n') })}
                                placeholder="Auto-translated or manual English physical details checklist"
                                rows={3}
                                className="w-full p-2 border rounded bg-brand-cream text-xs leading-relaxed"
                              />
                            </div>
                          </div>
                        </div>

                        {/* Image & Stage Visuals */}
                        <div className="space-y-3 col-span-2 border-t border-brand-charcoal/10 pt-4">
                          <span className="block text-[10px] tracking-wider uppercase font-mono text-brand-gold font-bold">
                            Artwork Photography & Stage Background
                          </span>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-brand-cream-dark/35 p-3.5 rounded border border-brand-charcoal/5">
                            {/* Visual Type Selector */}
                            <div className="space-y-1.5 col-span-2 md:col-span-1">
                              <label className="block text-[10px] font-mono font-bold uppercase text-brand-charcoal/65">Artwork Media Type</label>
                              <div className="flex space-x-1">
                                {(
                                  [
                                    { id: 'upload', label: 'Local Upload' },
                                    { id: 'url', label: 'Image URL' },
                                    { id: 'gradient', label: 'Art Gradient' }
                                  ] as const
                                ).map((mediaType) => {
                                  const isCurrent = mediaType.id === productImageTab;

                                  return (
                                    <button
                                      key={mediaType.id}
                                      type="button"
                                      onClick={() => {
                                        if (mediaType.id === productImageTab) return;
                                        setProductImageTab(mediaType.id);
                                        if (mediaType.id === 'gradient') {
                                          setEditingProduct({
                                            ...editingProduct,
                                            image: 'bg-radial-gradient(ellipse_at_bottom_left,_var(--tw-gradient-stops)) from-emerald-100 via-stone-200 to-amber-50',
                                            hoverImage: 'bg-radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops)) from-emerald-50 via-[#FAF7F2] to-amber-100'
                                          });
                                        } else {
                                          // Only clear if the previous image was a gradient preset!
                                          const prevImage = editingProduct?.image || '';
                                          const isPrevGradient = prevImage.includes('bg-') || prevImage.includes('from-');
                                          if (isPrevGradient) {
                                            setEditingProduct({
                                              ...editingProduct,
                                              image: '',
                                              hoverImage: ''
                                            });
                                          }
                                        }
                                      }}
                                      className={`flex-1 py-1.5 px-1 text-[10px] font-mono font-bold uppercase rounded text-center border transition-all ${
                                        isCurrent
                                          ? 'bg-brand-charcoal text-brand-cream border-brand-charcoal font-bold'
                                          : 'bg-brand-cream text-brand-charcoal border-brand-charcoal/10 hover:border-brand-charcoal/30'
                                      }`}
                                    >
                                      {mediaType.label}
                                    </button>
                                  );
                                })}
                              </div>
                            </div>

                            {/* Media Type Forms */}
                            <div className="space-y-1.5 col-span-2 md:col-span-1">
                              {(() => {
                                const currentMediaType = productImageTab;

                                if (currentMediaType === 'upload') {
                                  return (
                                    <div className="space-y-1">
                                      <label className="block text-[10px] font-mono font-semibold uppercase text-brand-charcoal/50">Upload Local Picture File</label>
                                      <div className="relative border border-dashed border-brand-charcoal/20 rounded bg-brand-cream hover:bg-brand-cream-dark/40 transition-colors p-3 text-center cursor-pointer flex flex-col items-center justify-center min-h-[64px]">
                                        <input
                                          type="file"
                                          accept="image/*"
                                          onChange={async (e) => {
                                            const file = e.target.files?.[0];
                                            if (file) {
                                              try {
                                                const compressed = await compressImage(file, 600, 600, 0.55);
                                                setEditingProduct({
                                                  ...editingProduct,
                                                  image: compressed,
                                                  hoverImage: compressed
                                                });
                                              } catch (err) {
                                                console.error('Failed to compress product image:', err);
                                              }
                                            }
                                          }}
                                          className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                                        />
                                        <span className="text-[10px] font-mono text-brand-charcoal/70 block">Click to Browse Photograph</span>
                                        <span className="text-[8px] text-brand-charcoal/40 block mt-0.5">Supports PNG, JPG, WEBP formats</span>
                                      </div>
                                    </div>
                                  );
                                }

                                if (currentMediaType === 'url') {
                                  return (
                                    <div className="space-y-1.5">
                                      <label className="block text-[10px] font-mono font-semibold uppercase text-brand-charcoal/50">Online URL Path</label>
                                      <div className="relative">
                                        <input
                                          type="url"
                                          placeholder="e.g. https://images.unsplash.com/photo-..."
                                          value={(editingProduct?.image || '').startsWith('data:') ? '' : (editingProduct?.image || '')}
                                          onChange={(e) => setEditingProduct({
                                            ...editingProduct,
                                            image: e.target.value,
                                            hoverImage: e.target.value
                                          })}
                                          className="w-full p-2 pr-16 border rounded bg-brand-cream font-mono text-[11px]"
                                        />
                                        {((editingProduct?.image || '').startsWith('data:') ? '' : (editingProduct?.image || '')) && (
                                          <button
                                            type="button"
                                            onClick={() => setEditingProduct({
                                              ...editingProduct,
                                              image: '',
                                              hoverImage: ''
                                            })}
                                            className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] font-mono tracking-wider font-bold uppercase text-red-600 hover:text-red-700 transition-colors bg-brand-cream px-1.5 py-0.5 rounded border border-brand-charcoal/5 shadow-sm"
                                          >
                                            Clear
                                          </button>
                                        )}
                                      </div>
                                    </div>
                                  );
                                }

                                return (
                                  <div className="space-y-1.5">
                                    <label className="block text-[10px] font-mono font-semibold uppercase text-brand-charcoal/50">Art Gradient presets</label>
                                    <select
                                      value={editingProduct?.image || 'bg-radial-gradient(ellipse_at_bottom_left,_var(--tw-gradient-stops)) from-stone-200 via-amber-50 to-emerald-100'}
                                      onChange={(e) => setEditingProduct({ 
                                        ...editingProduct, 
                                        image: e.target.value,
                                        hoverImage: e.target.value.replace('ellipse_at_bottom_left', 'ellipse_at_top_right').replace('emerald-100', 'emerald-50')
                                      })}
                                      className="w-full p-2 border rounded cursor-pointer bg-brand-cream text-xs"
                                    >
                                      <option value="bg-radial-gradient(ellipse_at_bottom_left,_var(--tw-gradient-stops)) from-emerald-100 via-stone-200 to-amber-50">Salty Emerald Breeze (Green/Clay)</option>
                                      <option value="bg-radial-gradient(ellipse_at_bottom_left,_var(--tw-gradient-stops)) from-cyan-100 via-teal-50 to-indigo-100">Deep Ocean Reef (Teal/Indigo)</option>
                                      <option value="bg-radial-gradient(ellipse_at_bottom_left,_var(--tw-gradient-stops)) from-amber-100 via-yellow-50 to-stone-200">Gilded Amber Sun (Gold/Cobble)</option>
                                      <option value="bg-radial-gradient(ellipse_at_bottom_left,_var(--tw-gradient-stops)) from-rose-100 via-stone-150 to-yellow-50">Pearl Coral Lagoon (Rose/Yellow)</option>
                                      <option value="bg-radial-gradient(ellipse_at_bottom_left,_var(--tw-gradient-stops)) from-stone-155 via-yellow-50 to-orange-50">Tuscan Oyster Shell (Charcoal/Sun)</option>
                                    </select>
                                  </div>
                                );
                              })()}
                            </div>
                          </div>

                          {/* Preview container */}
                          {editingProduct?.image && (
                            <div className="flex items-center space-x-3.5 bg-brand-cream p-3.5 rounded border border-brand-charcoal/5">
                              <div className="w-16 h-16 rounded border border-brand-charcoal/10 relative overflow-hidden flex items-center justify-center bg-brand-cream-dark shrink-0">
                                {editingProduct.image.includes('bg-') || editingProduct.image.includes('from-') ? (
                                  <div className={`absolute inset-0 ${editingProduct.image}`} />
                                ) : (
                                  <SafeImage src={editingProduct.image} alt="Preview" className="absolute inset-0 w-full h-full object-cover" />
                                )}
                              </div>
                              <div className="space-y-0.5 text-xs font-mono">
                                <span className="block font-bold">Artistic Media Preview</span>
                                <span className="block text-[9px] text-brand-charcoal/50 max-w-xs truncate">
                                  {editingProduct.image.startsWith('data:') ? 'Custom local Base64 photograph loaded' : editingProduct.image}
                                </span>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="flex space-x-2.5 pt-4 border-t border-brand-charcoal/10 font-mono">
                        <button
                          type="button"
                          onClick={() => { setEditingProduct(null); setIsAddingProduct(false); }}
                          className="flex-1 py-2.5 uppercase tracking-wider text-[10px] border border-brand-charcoal/15 bg-brand-cream font-bold hover:bg-brand-cream-dark transition-all rounded"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          className="flex-1 py-1.5 bg-brand-charcoal hover:bg-brand-charcoal-light uppercase tracking-wider text-[10px] font-bold text-brand-cream rounded"
                        >
                          Confirm & Save Artwork
                        </button>
                      </div>
                    </form>
                  ) : (
                    
                    /* PRODUCTS ACTIVE INVENTORY GRID LIST */
                    <div className="space-y-3">
                      {config.products.map((product) => (
                        <div
                          key={product.id}
                          className="flex items-center justify-between p-4 bg-brand-cream border border-brand-charcoal/5 rounded hover:border-brand-charcoal/20 transition-all font-sans"
                        >
                          <div className="flex items-center space-x-4">
                            {/* Color Sphere Preview placeholder */}
                            <div className="w-12 h-12 rounded border border-brand-charcoal/10 bg-brand-cream-dark relative overflow-hidden shrink-0 flex items-center justify-center">
                              {product.image.includes('bg-') || product.image.includes('from-') ? (
                                <div className={`absolute inset-0 ${product.image}`} />
                              ) : (
                                <SafeImage src={product.image} alt="" className="absolute inset-0 w-full h-full object-cover" />
                              )}
                              <span className="relative font-serif font-bold italic text-[#222] text-[10px] tracking-tight text-center px-1 bg-white/40 rounded-sm">
                                {product.title.slice(0, 2)}
                              </span>
                            </div>
                            <div className="space-y-0.5">
                              <h5 className="font-serif italic font-semibold text-base text-brand-charcoal leading-none">
                                {product.title}
                              </h5>
                              <div className="flex items-center space-x-2 text-[10px] font-mono text-brand-charcoal-light/60">
                                <span>{product.category}</span>
                                <span>•</span>
                                <span>{product.size || 'Unique'}</span>
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center space-x-4">
                            <span className="font-mono text-xs font-bold text-brand-charcoal">
                              R {product.price.toFixed(2)}
                            </span>
                            
                            <div className="flex space-x-1 font-mono">
                              <button
                                onClick={() => { setEditingProduct(product); setIsAddingProduct(false); }}
                                className="p-1 px-2.5 text-[9px] uppercase font-bold tracking-widest text-brand-charcoal-light bg-brand-cream-dark hover:bg-brand-charcoal hover:text-brand-cream rounded transition-colors"
                                title="Edit Product Fields"
                              >
                                Edit
                              </button>
                              <button
                                onClick={() => handleDeleteProduct(product.id)}
                                className="p-1 px-2 text-[9px] uppercase font-bold tracking-widest text-red-600 bg-red-50 hover:bg-red-500 hover:text-brand-cream rounded transition-colors"
                                title="Delete Product"
                              >
                                Delete
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* STORIES EDITING ESSAYS TAB */}
              {activeTab === 'essays' && (
                <div className="space-y-6 text-brand-charcoal">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-serif italic text-2xl text-brand-charcoal">Ocean Journal Editor</h4>
                      <p className="text-brand-charcoal-light text-xs">
                        Publish your latest slow-living guides, shell recipes, and Boathouse essays.
                      </p>
                    </div>

                    {!editingEssay && !isAddingEssay && (
                      <button
                        onClick={() => {
                          setEditingEssay({
                            tag: 'Artisan Profile',
                            title: '',
                            summary: '',
                            readTime: '5 min read',
                            content: ''
                          });
                          setIsAddingEssay(true);
                          setEssayIndex(null);
                        }}
                        className="py-2.5 px-4 bg-brand-charcoal border text-brand-cream border-brand-charcoal hover:bg-brand-charcoal-light transition-colors text-[10px] font-mono font-bold uppercase tracking-widest rounded flex items-center space-x-1.5"
                      >
                        <Plus className="w-4 h-4" />
                        <span>Write Essay</span>
                      </button>
                    )}
                  </div>

                  {editingEssay || isAddingEssay ? (
                    
                    /* EDIT OR ADD ESSAY FORM */
                    <form onSubmit={handleSaveEssay} className="p-6 bg-brand-cream border border-brand-charcoal/10 rounded-lg space-y-4">
                      <div className="flex items-center justify-between border-b border-brand-charcoal/10 pb-3">
                        <span className="font-serif italic text-lg text-brand-charcoal">
                          {isAddingEssay ? 'Drafting A New Sea Essay' : 'Refining Journal Piece'}
                        </span>
                        <button
                          type="button"
                          onClick={() => { setEditingEssay(null); setIsAddingEssay(false); setEssayIndex(null); }}
                          className="p-1 hover:bg-brand-cream-dark rounded shrink-0 font-bold"
                        >
                          ✕
                        </button>
                      </div>

                      <div className="grid grid-cols-2 gap-4 text-xs font-sans">
                        <div className="space-y-1.5 col-span-2">
                          <label className="block text-[10px] font-mono font-bold uppercase">Journal Piece Heading/Title</label>
                          <input
                            type="text"
                            value={editingEssay?.title || ''}
                            onChange={(e) => setEditingEssay({ ...editingEssay, title: e.target.value })}
                            required
                            className="w-full p-2 border rounded bg-brand-cream-dark"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="block text-[10px] font-mono font-bold uppercase">Profile Tag Badge</label>
                          <input
                            type="text"
                            value={editingEssay?.tag || ''}
                            onChange={(e) => setEditingEssay({ ...editingEssay, tag: e.target.value })}
                            placeholder="e.g. Artisan Profile, Coastal Recipes"
                            className="w-full p-2 border rounded bg-brand-cream-dark"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="block text-[10px] font-mono font-bold uppercase">Expected Reading Duration</label>
                          <input
                            type="text"
                            value={editingEssay?.readTime || ''}
                            onChange={(e) => setEditingEssay({ ...editingEssay, readTime: e.target.value })}
                            placeholder="e.g. 5 min read"
                            className="w-full p-2 border rounded bg-brand-cream-dark"
                          />
                        </div>

                        <div className="space-y-1.5 col-span-2">
                          <label className="block text-[10px] font-mono font-bold uppercase">Introductory Summary Overview</label>
                          <textarea
                            value={editingEssay?.summary || ''}
                            onChange={(e) => setEditingEssay({ ...editingEssay, summary: e.target.value })}
                            required
                            rows={3}
                            className="w-full p-2 border rounded bg-brand-cream-dark leading-relaxed font-sans"
                          />
                        </div>

                        <div className="space-y-1.5 col-span-2">
                          <label className="block text-[10px] font-mono font-bold uppercase">Bespoke Full Journal Content Text (Para per line space)</label>
                          <textarea
                            value={editingEssay?.content || ''}
                            onChange={(e) => setEditingEssay({ ...editingEssay, content: e.target.value })}
                            placeholder="Type the long form essay. Entering blank lines creates realistic paragraphs when displayed..."
                            rows={10}
                            className="w-full p-3 border rounded bg-brand-cream-dark leading-relaxed font-sans text-sm"
                          />
                        </div>

                        {/* English Translation Sub-section */}
                        <div className="space-y-1.5 col-span-2 border-t border-brand-charcoal/10 pt-4">
                          <div className="flex justify-between items-center mb-1">
                            <span className="block text-[10px] tracking-wider uppercase font-mono text-brand-gold font-bold">
                              English Translation (Optional)
                            </span>
                            <button
                              type="button"
                              onClick={async () => {
                                if (!editingEssay?.title && !editingEssay?.summary) {
                                  alert('Please fill out the Afrikaans Title and Summary first.');
                                  return;
                                }
                                try {
                                  setIsTranslating(true);
                                  const toTranslate: string[] = [];
                                  const indices: Record<string, number> = {};
                                  
                                  if (editingEssay.title) {
                                    indices.title = toTranslate.length;
                                    toTranslate.push(editingEssay.title);
                                  }
                                  if (editingEssay.tag) {
                                    indices.tag = toTranslate.length;
                                    toTranslate.push(editingEssay.tag);
                                  }
                                  if (editingEssay.readTime) {
                                    indices.readTime = toTranslate.length;
                                    toTranslate.push(editingEssay.readTime);
                                  }
                                  if (editingEssay.summary) {
                                    indices.summary = toTranslate.length;
                                    toTranslate.push(editingEssay.summary);
                                  }
                                  if (editingEssay.content) {
                                    indices.content = toTranslate.length;
                                    toTranslate.push(editingEssay.content);
                                  }

                                  const results = await translateText(toTranslate, 'en');
                                  if (results.length > 0) {
                                    const updated: Partial<Story> = { ...editingEssay };
                                    if ('title' in indices) updated.title_en = results[indices.title];
                                    if ('tag' in indices) updated.tag_en = results[indices.tag];
                                    if ('readTime' in indices) updated.readTime_en = results[indices.readTime];
                                    if ('summary' in indices) updated.summary_en = results[indices.summary];
                                    if ('content' in indices) updated.content_en = results[indices.content];
                                    setEditingEssay(updated);
                                  } else {
                                    alert('Could not translate. Check if Gemini API Key is configured.');
                                  }
                                } catch (err) {
                                  console.error(err);
                                  alert('Translation failed.');
                                } finally {
                                  setIsTranslating(false);
                                }
                              }}
                              disabled={isTranslating}
                              className="px-2.5 py-1 bg-brand-charcoal text-brand-cream border text-[9px] font-mono font-bold rounded uppercase hover:bg-brand-gold hover:text-brand-charcoal transition-colors disabled:opacity-50"
                            >
                              {isTranslating ? 'Translating...' : '✨ Auto-Translate (Gemini AI)'}
                            </button>
                          </div>

                          <div className="bg-brand-cream-dark/35 p-3.5 rounded border border-brand-charcoal/5 space-y-3">
                            <div className="space-y-1.5">
                              <label className="block text-[9px] font-mono uppercase text-brand-charcoal/65">Essay Title (EN)</label>
                              <input
                                type="text"
                                value={editingEssay?.title_en || ''}
                                onChange={(e) => setEditingEssay({ ...editingEssay, title_en: e.target.value })}
                                placeholder="Auto-translated or manual English title"
                                className="w-full p-2 border rounded bg-brand-cream text-xs"
                              />
                            </div>
                            <div className="space-y-1.5">
                              <label className="block text-[9px] font-mono uppercase text-brand-charcoal/65">Tag Badge (EN)</label>
                              <input
                                type="text"
                                value={editingEssay?.tag_en || ''}
                                onChange={(e) => setEditingEssay({ ...editingEssay, tag_en: e.target.value })}
                                placeholder="e.g. Coastal Living"
                                className="w-full p-2 border rounded bg-brand-cream text-xs"
                              />
                            </div>
                            <div className="space-y-1.5">
                              <label className="block text-[9px] font-mono uppercase text-brand-charcoal/65">Read Time (EN)</label>
                              <input
                                type="text"
                                value={editingEssay?.readTime_en || ''}
                                onChange={(e) => setEditingEssay({ ...editingEssay, readTime_en: e.target.value })}
                                placeholder="e.g. 5 min read"
                                className="w-full p-2 border rounded bg-brand-cream text-xs"
                              />
                            </div>
                            <div className="space-y-1.5">
                              <label className="block text-[9px] font-mono uppercase text-brand-charcoal/65">Intro Summary (EN)</label>
                              <textarea
                                value={editingEssay?.summary_en || ''}
                                onChange={(e) => setEditingEssay({ ...editingEssay, summary_en: e.target.value })}
                                placeholder="Auto-translated or manual English summary"
                                rows={3}
                                className="w-full p-2 border rounded bg-brand-cream text-xs leading-relaxed"
                              />
                            </div>
                            <div className="space-y-1.5">
                              <label className="block text-[9px] font-mono uppercase text-brand-charcoal/65">Full Content (EN)</label>
                              <textarea
                                value={editingEssay?.content_en || ''}
                                onChange={(e) => setEditingEssay({ ...editingEssay, content_en: e.target.value })}
                                placeholder="Auto-translated or manual English full essay content"
                                rows={8}
                                className="w-full p-2 border rounded bg-brand-cream text-xs leading-relaxed"
                              />
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="flex space-x-2.5 pt-4 border-t border-brand-charcoal/10 font-mono">
                        <button
                          type="button"
                          onClick={() => { setEditingEssay(null); setIsAddingEssay(false); setEssayIndex(null); }}
                          className="flex-1 py-2.5 uppercase tracking-wider text-[10px] border border-brand-charcoal/15 bg-brand-cream font-bold hover:bg-brand-cream-dark transition-all rounded"
                        >
                          Discard Draft
                        </button>
                        <button
                          type="submit"
                          className="flex-1 py-1.5 bg-brand-charcoal hover:bg-brand-charcoal-light uppercase tracking-wider text-[10px] font-bold text-brand-cream rounded"
                        >
                          Confirm & Post Essay
                        </button>
                      </div>
                    </form>
                  ) : (
                    
                    /* ESSAYS LIST EXCLUDING LOG */
                    <div className="space-y-3">
                      {config.essays.map((story, i) => (
                        <div
                          key={i}
                          className="flex items-center justify-between p-4 bg-brand-cream border border-brand-charcoal/5 rounded hover:border-brand-charcoal/15 transition-all font-sans"
                        >
                          <div className="space-y-0.5">
                            <h5 className="font-serif italic font-semibold text-base text-brand-charcoal leading-none">
                              {story.title}
                            </h5>
                            <div className="flex items-center space-x-2 text-[10px] font-mono text-brand-charcoal-light/65 pt-0.5 animate-none">
                              <span className="text-brand-gold uppercase font-bold">{story.tag}</span>
                              <span>•</span>
                              <span>{story.readTime}</span>
                            </div>
                          </div>

                          <div className="flex space-x-1 font-mono">
                            <button
                              onClick={() => { setEditingEssay(story); setEssayIndex(i); setIsAddingEssay(false); }}
                              className="p-1 px-2.5 text-[9px] uppercase font-bold tracking-widest text-[#222] bg-brand-cream-dark hover:bg-brand-charcoal hover:text-brand-cream rounded transition-colors"
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => handleDeleteEssay(i)}
                              className="p-1 px-2 text-[9px] uppercase font-bold tracking-widest text-red-600 bg-red-50 hover:bg-red-500 hover:text-brand-cream rounded transition-colors"
                            >
                              Delete
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* SECTIONS LAYOUTS TAB */}
              {activeTab === 'sections' && (
                <div className="space-y-6 text-brand-charcoal">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-serif italic text-2xl text-brand-charcoal">Front Sections Grid Overlay</h4>
                      <p className="text-brand-charcoal-light text-xs">
                        Create auxiliary customized content slots such as FAQ, bento cards, or contact boxes mapped instantly.
                      </p>
                    </div>

                    {!editingSection && !isAddingSection && (
                      <button
                        onClick={() => {
                          setEditingSection({
                            id: `custom-sec-${Date.now()}`,
                            title: '',
                            subtitle: '',
                            contentType: 'text',
                            contentJson: JSON.stringify({ body: 'Type content body text here.' }),
                            active: true
                          });
                          setIsAddingSection(true);
                        }}
                        className="py-2.5 px-4 bg-brand-charcoal border text-brand-cream border-brand-charcoal hover:bg-brand-charcoal-light transition-colors text-[10px] font-mono font-bold uppercase tracking-widest rounded flex items-center space-x-1.5"
                      >
                        <Plus className="w-4 h-4" />
                        <span>Add Section</span>
                      </button>
                    )}
                  </div>

                  {editingSection || isAddingSection ? (
                    
                    /* EDITING ADVANCED SECTIONS MODULE */
                    <form onSubmit={handleSaveSection} className="p-6 bg-brand-cream border border-brand-charcoal/10 rounded-lg space-y-4">
                      <div className="flex items-center justify-between border-b border-brand-charcoal/10 pb-3">
                        <span className="font-serif italic text-lg text-brand-charcoal">
                          {isAddingSection ? 'Building custom segment' : `Editing dynamic block: ${editingSection?.title}`}
                        </span>
                        <button
                          type="button"
                          onClick={() => { setEditingSection(null); setIsAddingSection(false); }}
                          className="p-1 hover:bg-brand-cream-dark rounded shrink-0 font-bold"
                        >
                          ✕
                        </button>
                      </div>

                      <div className="grid grid-cols-2 gap-4 text-xs font-sans">
                        <div className="space-y-1.5 col-span-2">
                          <label className="block text-[10px] font-mono font-bold uppercase">Heading title</label>
                          <input
                            type="text"
                            value={editingSection?.title || ''}
                            onChange={(e) => setEditingSection({ ...editingSection, title: e.target.value })}
                            required
                            className="w-full p-2 border rounded bg-brand-cream-dark"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="block text-[10px] font-mono font-bold uppercase">Section Subtitle Tag</label>
                          <input
                            type="text"
                            value={editingSection?.subtitle || ''}
                            onChange={(e) => setEditingSection({ ...editingSection, subtitle: e.target.value })}
                            placeholder="e.g. Studio Coordinates, Answers"
                            className="w-full p-2 border rounded bg-brand-cream-dark"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="block text-[10px] font-mono font-bold uppercase">Segment Template Type</label>
                          <select
                            value={editingSection?.contentType || 'text'}
                            onChange={(e) => {
                              const type = e.target.value as any;
                              let demoJson = '';
                              if (type === 'text') {
                                demoJson = JSON.stringify({ quote: 'Quiet shapes forged by ocean waves.', body: 'Write details...' }, null, 2);
                              } else if (type === 'faq') {
                                demoJson = JSON.stringify({
                                  faqs: [
                                    { question: 'When can I arrive for pick up?', answer: 'We will send a coordination note via Whatsapp to schedule your exact harbor boathouse entrance.' },
                                    { question: 'Can I return custom ordered timber blocks?', answer: 'Due to gathering cycles, all items on catalog are unique final requests.' }
                                  ]
                                }, null, 2);
                              } else if (type === 'contact') {
                                demoJson = JSON.stringify({
                                  address: 'Cabin No. 4, Boathouse pier, Palm Beach NSW 2108',
                                  hours: 'Thursday to Sunday (11:00 AM - 4:00 PM)',
                                  coordinates: '33.5972° S NSW',
                                  whatsappInstructions: 'Checkout your cart to get hold instructions.'
                                }, null, 2);
                              } else if (type === 'bento') {
                                demoJson = JSON.stringify({
                                  cards: [
                                    { badge: 'Sustainably Sourced', header: 'Empty Calcareous Casts', text: 'Gathered strictly under local supervision guidelines so that sealife hermitages are preserved.', highlight: false },
                                    { badge: 'Japanese Gold Guilding', header: '24-Karat Leaf Solder-free Details', text: 'Painstakingly crafted over hours to produce timeless candlelight prisms inside raw oyster structures.', highlight: true, ctaText: 'View catalog', ctaAnchor: 'featured-products' }
                                  ]
                                }, null, 2);
                              }
                              setEditingSection({ ...editingSection, contentType: type, contentJson: demoJson });
                            }}
                            className="w-full p-2 border rounded cursor-pointer bg-brand-cream-dark font-mono text-[11px]"
                          >
                            <option value="text">Centered Text & Quote Block</option>
                            <option value="faq">FAQ Interactive Accordion</option>
                            <option value="contact">Studio Pickup Address & Timing Desk</option>
                            <option value="bento">Modern Highlight Bento Cards Gap</option>
                          </select>
                        </div>

                        {/* Boolean status active */}
                        <div className="space-y-1.5 col-span-2 flex items-center space-x-2">
                          <input
                            type="checkbox"
                            id="sectionActiveCheck"
                            checked={editingSection?.active !== false}
                            onChange={(e) => setEditingSection({ ...editingSection, active: e.target.checked })}
                            className="w-4.5 h-4.5 accent-brand-gold cursor-pointer"
                          />
                          <label htmlFor="sectionActiveCheck" className="text-[10px] font-mono font-bold uppercase select-none cursor-pointer">
                            Toggle Active Visibility Render (Displays live on the welcome page if checked)
                          </label>
                        </div>

                        {/* JSON Textbox */}
                        <div className="space-y-1 col-span-2">
                          <div className="flex justify-between items-center mb-1">
                            <label className="block text-[10px] font-mono font-bold uppercase">Database Section Settings (JSON schema)</label>
                            <span className="text-[9px] text-[#B28A55] font-mono italic">Alter properties carefully</span>
                          </div>
                          <textarea
                            value={editingSection?.contentJson || ''}
                            onChange={(e) => setEditingSection({ ...editingSection, contentJson: e.target.value })}
                            rows={8}
                            required
                            className="w-full p-2 border rounded bg-brand-cream-dark font-mono text-[11px] leading-relaxed"
                          />
                        </div>

                        {/* English Translation Sub-section */}
                        <div className="space-y-1.5 col-span-2 border-t border-brand-charcoal/10 pt-4">
                          <div className="flex justify-between items-center mb-1">
                            <span className="block text-[10px] tracking-wider uppercase font-mono text-brand-gold font-bold">
                              English Translation (Optional)
                            </span>
                            <button
                              type="button"
                              onClick={async () => {
                                if (!editingSection?.title && !editingSection?.contentJson) {
                                  alert('Please fill out the Afrikaans Title and Content JSON first.');
                                  return;
                                }
                                try {
                                  setIsTranslating(true);
                                  
                                  // Translate title and subtitle
                                  const toTranslate: string[] = [];
                                  const indices: Record<string, number> = {};
                                  
                                  if (editingSection.title) {
                                    indices.title = toTranslate.length;
                                    toTranslate.push(editingSection.title);
                                  }
                                  if (editingSection.subtitle) {
                                    indices.subtitle = toTranslate.length;
                                    toTranslate.push(editingSection.subtitle);
                                  }
                                  
                                  // Also send the raw JSON structure but instruct Gemini to translate only the values
                                  let jsonPrompt = '';
                                  if (editingSection.contentJson) {
                                    jsonPrompt = `Translate the textual values inside this JSON object from Afrikaans to English. Keep all JSON keys, structure, and syntax identical. Keep CTA anchor links, URLs, coordinates, and hours format intact. Keep it poetical and high-class:
${editingSection.contentJson}`;
                                  }

                                  const results = await translateText(toTranslate, 'en');
                                  let translatedJson = '';
                                  
                                  if (jsonPrompt) {
                                    const rawTranslate = await translateText([jsonPrompt], 'en');
                                    if (rawTranslate.length > 0) {
                                      translatedJson = rawTranslate[0];
                                    }
                                  }

                                  const updated: Partial<CustomSection> = { ...editingSection };
                                  if (results.length > 0) {
                                    if ('title' in indices) updated.title_en = results[indices.title];
                                    if ('subtitle' in indices) updated.subtitle_en = results[indices.subtitle];
                                  }
                                  if (translatedJson) {
                                    updated.contentJson_en = translatedJson;
                                  }
                                  
                                  setEditingSection(updated);
                                } catch (err) {
                                  console.error(err);
                                  alert('Translation failed.');
                                } finally {
                                  setIsTranslating(false);
                                }
                              }}
                              disabled={isTranslating}
                              className="px-2.5 py-1 bg-brand-charcoal text-brand-cream border text-[9px] font-mono font-bold rounded uppercase hover:bg-brand-gold hover:text-brand-charcoal transition-colors disabled:opacity-50"
                            >
                              {isTranslating ? 'Translating...' : '✨ Auto-Translate (Gemini AI)'}
                            </button>
                          </div>

                          <div className="bg-brand-cream-dark/35 p-3.5 rounded border border-brand-charcoal/5 space-y-3">
                            <div className="space-y-1.5">
                              <label className="block text-[9px] font-mono uppercase text-brand-charcoal/65">Heading Title (EN)</label>
                              <input
                                type="text"
                                value={editingSection?.title_en || ''}
                                onChange={(e) => setEditingSection({ ...editingSection, title_en: e.target.value })}
                                placeholder="Auto-translated or manual English heading"
                                className="w-full p-2 border rounded bg-brand-cream text-xs"
                              />
                            </div>
                            <div className="space-y-1.5">
                              <label className="block text-[9px] font-mono uppercase text-brand-charcoal/65">Subtitle Tag (EN)</label>
                              <input
                                type="text"
                                value={editingSection?.subtitle_en || ''}
                                onChange={(e) => setEditingSection({ ...editingSection, subtitle_en: e.target.value })}
                                placeholder="e.g. Studio Coordinates"
                                className="w-full p-2 border rounded bg-brand-cream text-xs"
                              />
                            </div>
                            <div className="space-y-1.5">
                              <label className="block text-[9px] font-mono uppercase text-brand-charcoal/65">Database Section Settings (EN JSON schema)</label>
                              <textarea
                                value={editingSection?.contentJson_en || ''}
                                onChange={(e) => setEditingSection({ ...editingSection, contentJson_en: e.target.value })}
                                placeholder="Auto-translated English JSON content matching structure above"
                                rows={8}
                                className="w-full p-2 border rounded bg-brand-cream font-mono text-[11px] leading-relaxed"
                              />
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="flex space-x-2.5 pt-4 border-t border-brand-charcoal/10 font-mono">
                        <button
                          type="button"
                          onClick={() => { setEditingSection(null); setIsAddingSection(false); }}
                          className="flex-1 py-2.5 uppercase tracking-wider text-[10px] border border-brand-charcoal/15 bg-brand-cream font-bold hover:bg-brand-cream-dark transition-all rounded"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          className="flex-1 py-1.5 bg-brand-charcoal hover:bg-brand-charcoal-light uppercase tracking-wider text-[10px] font-bold text-brand-cream rounded"
                        >
                          Confirm & Mount Section
                        </button>
                      </div>
                    </form>
                  ) : (
                    
                    /* SECTIONS LISTED */
                    <div className="space-y-3">
                      {config.customSections.map((sec) => (
                        <div
                          key={sec.id}
                          className="flex items-center justify-between p-4 bg-brand-cream border border-brand-charcoal/5 rounded hover:border-brand-charcoal/15 transition-all font-sans"
                        >
                          <div className="space-y-0.5">
                            <div className="flex items-center space-x-2">
                              <h5 className="font-serif italic font-semibold text-base text-brand-charcoal leading-none">
                                {sec.title}
                              </h5>
                              <span className={`text-[8px] tracking-wider uppercase font-mono px-1.5 py-0.5 rounded font-bold ${sec.active ? 'bg-[#F2ECE4] text-[#B28A55] border border-[#B28A55]/30' : 'bg-stone-100 text-stone-500'}`}>
                                {sec.active ? 'Visible' : 'Inactive'}
                              </span>
                            </div>
                            <div className="flex items-center space-x-2 text-[10px] font-mono text-brand-charcoal-light/60 pt-1">
                              <span className="text-[#B28A55] uppercase font-bold">{sec.contentType}</span>
                              <span>•</span>
                              <span>ID: {sec.id}</span>
                            </div>
                          </div>

                          <div className="flex space-x-1 font-mono">
                            <button
                              onClick={() => { setEditingSection(sec); setIsAddingSection(false); }}
                              className="p-1 px-2.5 text-[9px] uppercase font-bold tracking-widest text-[#222] bg-brand-cream-dark hover:bg-brand-charcoal hover:text-brand-cream rounded transition-colors"
                            >
                              Edit Layout
                            </button>
                            <button
                              onClick={() => handleDeleteSection(sec.id)}
                              className="p-1 px-2 text-[9px] uppercase font-bold tracking-widest text-red-600 bg-red-50 hover:bg-red-500 hover:text-brand-cream rounded transition-colors"
                            >
                              Delete
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* SITE LAYOUTS CONFIGURATION TAB */}
              {activeTab === 'layouts' && (
                <div className="space-y-8 text-brand-charcoal font-sans">
                  <div>
                    <h4 className="font-serif italic text-2xl text-brand-charcoal mb-1">Interactive Website Window Layouts</h4>
                    <p className="text-brand-charcoal-light text-xs">
                      Rearrange, toggle, and restyle the whole website canvas structure under custom design formulas.
                    </p>
                  </div>

                  <div className={`grid grid-cols-1 ${showLivePreview ? 'xl:grid-cols-12' : 'lg:grid-cols-12'} gap-8`}>
                    {/* LEFT PANEL: SECTION REORDERING & VISIBILITY */}
                    <div className={`${showLivePreview ? 'xl:col-span-5' : 'lg:col-span-5'} bg-brand-cream border border-brand-charcoal/5 rounded-lg p-6 space-y-6`}>
                      <div>
                        <h5 className="font-serif italic text-lg font-semibold text-brand-charcoal">Homepage Section Sequence</h5>
                        <p className="text-[10px] text-brand-charcoal-light/80 uppercase font-mono mt-0.5">Define screen stack orders</p>
                      </div>

                      <div className="space-y-3">
                        {(() => {
                          const order = config.layout?.sectionOrder || ['hero', 'products', 'about', 'journal', 'customSections'];
                          const visibility = config.layout?.sectionVisibility || {
                            hero: true,
                            products: true,
                            about: true,
                            journal: true,
                            customSections: true
                          };
                          const sectionLabels: Record<string, string> = {
                            hero: "Hero Custom Welcome",
                            products: "Slow Catalog Collections",
                            about: "Narrative Story & Blueprints",
                            journal: "Coastal Journal Essays",
                            customSections: "Front Custom Blocks"
                          };

                          return order.map((secId, index) => {
                            const isVisible = visibility[secId] ?? true;
                            return (
                              <div 
                                key={secId} 
                                className={`flex items-center justify-between p-3.5 rounded border transition-all duration-300 ${
                                  isVisible 
                                    ? 'bg-brand-cream-dark/40 border-brand-charcoal/10 shadow-sm' 
                                    : 'bg-stone-50 border-stone-200 opacity-60'
                                }`}
                              >
                                <div className="flex items-center space-x-3">
                                  <input 
                                    type="checkbox"
                                    checked={isVisible}
                                    id={`check-vis-${secId}`}
                                    onChange={() => {
                                      const nextVisibility = {
                                        ...visibility,
                                        [secId]: !isVisible
                                      };
                                      onUpdateConfig({
                                        ...config,
                                        layout: {
                                          ...(config.layout || {}),
                                          sectionVisibility: nextVisibility
                                        }
                                      });
                                    }}
                                    className="accent-brand-gold w-4 h-4 rounded border-brand-charcoal/25 cursor-pointer animate-none"
                                  />
                                  <div>
                                    <span className="block text-[11px] font-mono tracking-widest text-brand-gold font-bold">
                                      0{index + 1} Step
                                    </span>
                                    <span className="font-serif italic text-sm font-semibold text-brand-charcoal">
                                      {sectionLabels[secId] || secId}
                                    </span>
                                  </div>
                                </div>

                                <div className="flex items-center space-x-1.5">
                                  <button
                                    onClick={() => {
                                      if (index === 0) return;
                                      const nextOrder = [...order];
                                      const temp = nextOrder[index];
                                      nextOrder[index] = nextOrder[index - 1];
                                      nextOrder[index - 1] = temp;
                                      onUpdateConfig({
                                        ...config,
                                        layout: {
                                          ...(config.layout || {}),
                                          sectionOrder: nextOrder
                                        }
                                      });
                                    }}
                                    disabled={index === 0}
                                    className={`p-1 px-2 text-xs border rounded transition-colors ${
                                      index === 0 
                                        ? 'border-gray-200 text-gray-300 cursor-not-allowed' 
                                        : 'border-brand-charcoal/15 text-brand-charcoal hover:bg-brand-charcoal hover:text-brand-cream'
                                    }`}
                                    title="Move Up"
                                  >
                                    ↑
                                  </button>
                                  <button
                                    onClick={() => {
                                      if (index === order.length - 1) return;
                                      const nextOrder = [...order];
                                      const temp = nextOrder[index];
                                      nextOrder[index] = nextOrder[index + 1];
                                      nextOrder[index + 1] = temp;
                                      onUpdateConfig({
                                        ...config,
                                        layout: {
                                          ...(config.layout || {}),
                                          sectionOrder: nextOrder
                                        }
                                      });
                                    }}
                                    disabled={index === order.length - 1}
                                    className={`p-1 px-2 text-xs border rounded transition-colors ${
                                      index === order.length - 1 
                                        ? 'border-gray-200 text-gray-300 cursor-not-allowed' 
                                        : 'border-brand-charcoal/15 text-brand-charcoal hover:bg-brand-charcoal hover:text-brand-cream'
                                    }`}
                                    title="Move Down"
                                  >
                                    ↓
                                  </button>
                                </div>
                              </div>
                            );
                          });
                        })()}
                      </div>
                    </div>

                    {/* RIGHT PANEL: DISPLAY OPTIONS */}
                    <div className={`${showLivePreview ? 'xl:col-span-7' : 'lg:col-span-7'} bg-brand-cream border border-brand-charcoal/5 rounded-lg p-6 space-y-6`}>
                      <div>
                        <h5 className="font-serif italic text-lg font-semibold text-brand-charcoal">Atelier Landscape Presets</h5>
                        <p className="text-[10px] text-brand-charcoal-light/80 uppercase font-mono mt-0.5">Instantly transition the entire website layout environment</p>
                      </div>

                      {/* Layout Presets Selection Row */}
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 bg-brand-cream-dark/45 p-4 rounded-xl border border-brand-charcoal/5">
                        {[
                          {
                            id: 'minimalist',
                            name: 'Minimalist Atelier',
                            badge: 'Raw & Sharp',
                            desc: 'Airy, flat boundaries, sharp corners, minimal headers, focused entirely on clean lines.',
                            layout: {
                              heroLayoutStyle: 'editorial-minimal' as const,
                              productsColumns: 3 as const,
                              productsLayoutStyle: 'minimal-deck' as const,
                              aboutPillarsStyle: 'columns' as const,
                              journalDisplayStyle: 'list' as const,
                              headerStyle: 'minimal-hidden' as const,
                              footerStyle: 'cozy-compact' as const,
                              globalThemeLayout: 'default-cream' as const,
                              cardCornersShape: 'sharp-minimal' as const,
                              sectionOrder: config.layout?.sectionOrder || ['hero', 'products', 'about', 'journal', 'customSections'],
                              sectionVisibility: config.layout?.sectionVisibility || { hero: true, products: true, about: true, journal: true, customSections: true }
                            }
                          },
                          {
                            id: 'editorial',
                            name: 'Coastal Editorial',
                            badge: 'Asymmetric Muse',
                            desc: 'Rich sand tones, soft organic corners, journal timeline narratives, horizontal sliding decks.',
                            layout: {
                              heroLayoutStyle: 'left-split' as const,
                              productsColumns: 3 as const,
                              productsLayoutStyle: 'masonry-card' as const,
                              aboutPillarsStyle: 'timeline' as const,
                              journalDisplayStyle: 'cozy-slider' as const,
                              headerStyle: 'classic-elegant' as const,
                              footerStyle: 'centered-signature' as const,
                              globalThemeLayout: 'ocean-sand' as const,
                              cardCornersShape: 'organic-curved' as const,
                              sectionOrder: config.layout?.sectionOrder || ['hero', 'products', 'about', 'journal', 'customSections'],
                              sectionVisibility: config.layout?.sectionVisibility || { hero: true, products: true, about: true, journal: true, customSections: true }
                            }
                          },
                          {
                            id: 'grid-heavy',
                            name: 'Grid Exhibitor',
                            badge: 'Bold & Dark',
                            desc: 'Striking high-contrast charcoal theme, full rounded corners, wide cinematic headers, dense grids.',
                            layout: {
                              heroLayoutStyle: 'centered-cinematic' as const,
                              productsColumns: 4 as const,
                              productsLayoutStyle: 'elegant-grid' as const,
                              aboutPillarsStyle: 'grid' as const,
                              journalDisplayStyle: 'grid' as const,
                              headerStyle: 'floating-translucent' as const,
                              footerStyle: 'split-socials' as const,
                              globalThemeLayout: 'high-contrast-charcoal' as const,
                              cardCornersShape: 'rounded-atelier' as const,
                              sectionOrder: config.layout?.sectionOrder || ['hero', 'products', 'about', 'journal', 'customSections'],
                              sectionVisibility: config.layout?.sectionVisibility || { hero: true, products: true, about: true, journal: true, customSections: true }
                            }
                          }
                        ].map((preset) => {
                          const isActive = 
                            (config.layout?.heroLayoutStyle || 'left-split') === preset.layout.heroLayoutStyle &&
                            (config.layout?.productsColumns || 4) === preset.layout.productsColumns &&
                            (config.layout?.productsLayoutStyle || 'elegant-grid') === preset.layout.productsLayoutStyle &&
                            (config.layout?.aboutPillarsStyle || 'columns') === preset.layout.aboutPillarsStyle &&
                            (config.layout?.journalDisplayStyle || 'grid') === preset.layout.journalDisplayStyle &&
                            (config.layout?.headerStyle || 'floating-translucent') === preset.layout.headerStyle &&
                            (config.layout?.footerStyle || 'split-socials') === preset.layout.footerStyle &&
                            (config.layout?.globalThemeLayout || 'default-cream') === preset.layout.globalThemeLayout &&
                            (config.layout?.cardCornersShape || 'rounded-atelier') === preset.layout.cardCornersShape;

                          return (
                            <button
                              key={preset.id}
                              onClick={() => {
                                onUpdateConfig({
                                  ...config,
                                  layout: preset.layout
                                });
                              }}
                              className={`p-3 rounded-lg border text-left flex flex-col justify-between transition-all duration-300 relative group h-full ${
                                isActive 
                                  ? 'border-brand-gold bg-[#FAF7F2] shadow-md scale-[1.02] ring-1 ring-brand-gold/20' 
                                  : 'border-brand-charcoal/10 bg-[#FFF]/70 hover:bg-[#FFF] hover:border-brand-gold/50 hover:shadow-sm'
                              }`}
                            >
                              <div>
                                <div className="flex items-center justify-between gap-1 mb-1">
                                  <span className={`text-[8.5px] font-mono uppercase tracking-wider font-bold px-1.5 py-0.5 rounded-full ${
                                    isActive
                                      ? 'bg-brand-gold/15 text-brand-gold'
                                      : 'bg-brand-charcoal/5 text-brand-charcoal-light'
                                  }`}>
                                    {preset.badge}
                                  </span>
                                  {isActive && (
                                    <span className="text-brand-gold flex items-center gap-0.5 text-[9px] font-bold font-mono">
                                      <Check className="w-3 h-3" /> Active
                                    </span>
                                  )}
                                </div>
                                <h6 className="font-serif italic text-xs font-bold text-brand-charcoal group-hover:text-brand-gold transition-colors">
                                  {preset.name}
                                </h6>
                                <p className="text-[10px] text-brand-charcoal-light/85 mt-1.5 leading-relaxed">
                                  {preset.desc}
                                </p>
                              </div>
                              <div className="mt-3 pt-2 border-t border-brand-charcoal/5 w-full flex items-center justify-between text-[8px] font-mono text-brand-charcoal-light uppercase tracking-wider">
                                <span>Theme: {preset.layout.globalThemeLayout.split('-')[0]}</span>
                                <span>{preset.layout.productsColumns} Col</span>
                              </div>
                            </button>
                          );
                        })}
                      </div>

                      <div className="space-y-6 divide-y divide-brand-charcoal/5">
                        
                        {/* HERO STYLE LAYOUT options */}
                        <div className="pt-2 pb-4 space-y-3">
                          <label className="block text-xs font-semibold text-brand-charcoal tracking-wider uppercase font-mono">
                            Hero Welcome Screen Visual Template
                          </label>
                          <div className="grid grid-cols-3 gap-2">
                            {(['left-split', 'centered-cinematic', 'editorial-minimal'] as const).map((style) => (
                              <button
                                key={style}
                                onClick={() => {
                                  onUpdateConfig({
                                    ...config,
                                    layout: {
                                      ...(config.layout || {}),
                                      heroLayoutStyle: style
                                    }
                                  });
                                }}
                                className={`p-3 border rounded text-center transition-all ${
                                  (config.layout?.heroLayoutStyle || 'left-split') === style
                                    ? 'border-brand-gold bg-brand-gold/10 text-brand-charcoal font-bold font-serif'
                                    : 'border-brand-charcoal/10 bg-[#FFF] text-brand-charcoal-light hover:border-brand-charcoal'
                                }`}
                              >
                                <span className="block text-xs capitalize">
                                  {style.replace('-', ' ')}
                                </span>
                              </button>
                            ))}
                          </div>
                          <p className="text-[10.5px] text-brand-charcoal-light/80">
                            <strong>Left split</strong> renders sliding graphic layers. <strong>Centered cinematic</strong> utilizes cozy card backdrops. <strong>Editorial minimal</strong> displays refined asymmetry.
                          </p>
                        </div>

                        {/* PRODUCT LAYOUT STYLES options */}
                        <div className="pt-4 pb-4 space-y-3">
                          <label className="block text-xs font-semibold text-brand-charcoal tracking-wider uppercase font-mono">
                            Product Artworks Catalog Style
                          </label>
                          
                          <div className="space-y-2">
                            <span className="block text-[10px] text-brand-charcoal-light font-bold">Catalog Column Grid Span</span>
                            <div className="grid grid-cols-3 gap-2">
                              {([2, 3, 4] as const).map((cols) => (
                                <button
                                  key={cols}
                                  onClick={() => {
                                    onUpdateConfig({
                                      ...config,
                                      layout: {
                                        ...(config.layout || {}),
                                        productsColumns: cols
                                      }
                                    });
                                  }}
                                  className={`p-2 border rounded text-center text-xs transition-all ${
                                    (config.layout?.productsColumns || 4) === cols
                                      ? 'border-brand-gold bg-brand-gold/10 text-brand-charcoal font-bold'
                                      : 'border-brand-charcoal/10 bg-[#FFF] text-brand-charcoal-light'
                                  }`}
                                >
                                  {cols} Columns
                                </button>
                              ))}
                            </div>
                          </div>

                          <div className="space-y-2">
                            <span className="block text-[10px] text-brand-charcoal-light font-bold">Catalog Item Borders & Accent Theme</span>
                            <div className="grid grid-cols-3 gap-2">
                              {(['elegant-grid', 'masonry-card', 'minimal-deck'] as const).map((pStyle) => (
                                <button
                                  key={pStyle}
                                  onClick={() => {
                                    onUpdateConfig({
                                      ...config,
                                      layout: {
                                        ...(config.layout || {}),
                                        productsLayoutStyle: pStyle
                                      }
                                    });
                                  }}
                                  className={`p-2 border rounded text-xs text-center transition-all ${
                                    (config.layout?.productsLayoutStyle || 'elegant-grid') === pStyle
                                      ? 'border-brand-gold bg-brand-gold/10 text-brand-charcoal font-bold'
                                      : 'border-brand-charcoal/10 bg-[#FFF] text-brand-charcoal-light'
                                  }`}
                                >
                                  <span className="block capitalize">{pStyle.replace('-', ' ')}</span>
                                </button>
                              ))}
                            </div>
                          </div>
                        </div>

                        {/* STORY BLUEPRINT STYLE options */}
                        <div className="pt-4 pb-4 space-y-3">
                          <label className="block text-xs font-semibold text-brand-charcoal tracking-wider uppercase font-mono">
                            Atelier Narrative Pillars Format
                          </label>
                          <div className="grid grid-cols-3 gap-2">
                            {(['columns', 'grid', 'timeline'] as const).map((pStyle) => (
                              <button
                                key={pStyle}
                                onClick={() => {
                                  onUpdateConfig({
                                    ...config,
                                    layout: {
                                      ...(config.layout || {}),
                                      aboutPillarsStyle: pStyle
                                    }
                                  });
                                }}
                                className={`p-2 border rounded text-xs text-center transition-all ${
                                  (config.layout?.aboutPillarsStyle || 'columns') === pStyle
                                    ? 'border-brand-gold bg-brand-gold/10 text-brand-charcoal font-bold'
                                    : 'border-brand-charcoal/10 bg-[#FFF] text-brand-charcoal-light'
                                  }`}
                              >
                                <span className="block capitalize">{pStyle}</span>
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* ESSAYS LIST JOURNAL STYLE options */}
                        <div className="pt-4 pb-4 space-y-3">
                          <label className="block text-xs font-semibold text-brand-charcoal tracking-wider uppercase font-mono">
                            Coastal Journal Exhibit Display
                          </label>
                          <div className="grid grid-cols-3 gap-2">
                            {(['grid', 'list', 'cozy-slider'] as const).map((jStyle) => (
                              <button
                                key={jStyle}
                                onClick={() => {
                                  onUpdateConfig({
                                    ...config,
                                    layout: {
                                      ...(config.layout || {}),
                                      journalDisplayStyle: jStyle
                                    }
                                  });
                                }}
                                className={`p-2 border rounded text-xs text-center transition-all ${
                                  (config.layout?.journalDisplayStyle || 'grid') === jStyle
                                    ? 'border-brand-gold bg-brand-gold/10 text-brand-charcoal font-bold'
                                    : 'border-brand-charcoal/10 bg-[#FFF] text-brand-charcoal-light'
                                }`}
                              >
                                <span className="block capitalize">{jStyle.replace('-', ' ')}</span>
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* HEADER STYLE OPTIONS */}
                        <div className="pt-4 pb-4 space-y-3">
                          <label className="block text-xs font-semibold text-brand-charcoal tracking-wider uppercase font-mono">
                            Atelier Top Header Style
                          </label>
                          <div className="grid grid-cols-3 gap-2">
                            {(['floating-translucent', 'classic-elegant', 'minimal-hidden'] as const).map((hStyle) => (
                              <button
                                key={hStyle}
                                onClick={() => {
                                  onUpdateConfig({
                                    ...config,
                                    layout: {
                                      ...(config.layout || {}),
                                      headerStyle: hStyle
                                    }
                                  });
                                }}
                                className={`p-2 border rounded text-xs text-center transition-all ${
                                  (config.layout?.headerStyle || 'floating-translucent') === hStyle
                                    ? 'border-brand-gold bg-brand-gold/10 text-brand-charcoal font-bold font-serif'
                                    : 'border-brand-charcoal/10 bg-[#FFF] text-brand-charcoal-light'
                                }`}
                              >
                                <span className="block capitalize text-[10.5px]">{hStyle.replace('-', ' ')}</span>
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* FOOTER STYLE OPTIONS */}
                        <div className="pt-4 pb-4 space-y-3">
                          <label className="block text-xs font-semibold text-brand-charcoal tracking-wider uppercase font-mono">
                            Atelier Bottom Footer Curation
                          </label>
                          <div className="grid grid-cols-3 gap-2">
                            {(['split-socials', 'centered-signature', 'cozy-compact'] as const).map((fStyle) => (
                              <button
                                key={fStyle}
                                onClick={() => {
                                  onUpdateConfig({
                                    ...config,
                                    layout: {
                                      ...(config.layout || {}),
                                      footerStyle: fStyle
                                    }
                                  });
                                }}
                                className={`p-2 border rounded text-xs text-center transition-all ${
                                  (config.layout?.footerStyle || 'split-socials') === fStyle
                                    ? 'border-brand-gold bg-brand-gold/10 text-brand-charcoal font-bold font-serif'
                                    : 'border-brand-charcoal/10 bg-[#FFF] text-brand-charcoal-light'
                                }`}
                              >
                                <span className="block capitalize text-[10.5px]">{fStyle.replace('-', ' ')}</span>
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* GLOBAL ATMOSPHERE SPACE THEMES */}
                        <div className="pt-4 pb-4 space-y-3">
                          <label className="block text-xs font-semibold text-brand-charcoal tracking-wider uppercase font-mono">
                            Website Atmosphere Color Tone
                          </label>
                          <div className="grid grid-cols-3 gap-2">
                            {(['default-cream', 'ocean-sand', 'high-contrast-charcoal'] as const).map((gStyle) => (
                              <button
                                key={gStyle}
                                onClick={() => {
                                  onUpdateConfig({
                                    ...config,
                                    layout: {
                                      ...(config.layout || {}),
                                      globalThemeLayout: gStyle
                                    }
                                  });
                                }}
                                className={`p-2 border rounded text-xs text-center transition-all ${
                                  (config.layout?.globalThemeLayout || 'default-cream') === gStyle
                                    ? 'border-brand-gold bg-brand-gold/10 text-brand-charcoal font-bold'
                                    : 'border-brand-charcoal/10 bg-[#FFF] text-brand-charcoal-light'
                                }`}
                              >
                                <span className="block capitalize text-[10.5px]">{gStyle.replace('-', ' ')}</span>
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* CARD CORNERS DECORATION */}
                        <div className="pt-4 space-y-3">
                          <label className="block text-xs font-semibold text-brand-charcoal tracking-wider uppercase font-mono">
                            Artwork Card Border Rounding
                          </label>
                          <div className="grid grid-cols-3 gap-2">
                            {(['sharp-minimal', 'rounded-atelier', 'organic-curved'] as const).map((cStyle) => (
                              <button
                                key={cStyle}
                                onClick={() => {
                                  onUpdateConfig({
                                    ...config,
                                    layout: {
                                      ...(config.layout || {}),
                                      cardCornersShape: cStyle
                                    }
                                  });
                                }}
                                className={`p-2 border rounded text-xs text-center transition-all ${
                                  (config.layout?.cardCornersShape || 'rounded-atelier') === cStyle
                                    ? 'border-brand-gold bg-brand-gold/10 text-brand-charcoal font-bold'
                                    : 'border-brand-charcoal/10 bg-[#FFF] text-brand-charcoal-light'
                                }`}
                              >
                                <span className="block capitalize text-[10.5px]">{cStyle.replace('-', ' ')}</span>
                              </button>
                            ))}
                          </div>
                        </div>

                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* WHATSAPP MESSAGE CONFIGURATION TAB */}
              {activeTab === 'whatsapp' && (
                <div className="space-y-8 text-brand-charcoal font-sans">
                  <div>
                    <h4 className="font-serif italic text-2xl text-brand-charcoal mb-1">WhatsApp Message Customization</h4>
                    <p className="text-brand-charcoal-light text-xs">
                      Tailor the automated message format dispatched to your studio lines when customers check out their basket.
                    </p>
                  </div>

                  <div className={`grid grid-cols-1 ${showLivePreview ? 'xl:grid-cols-12' : 'lg:grid-cols-12'} gap-8`}>
                    {/* LEFT PANEL: CONFIGURATION FIELDS */}
                    <div className={`${showLivePreview ? 'xl:col-span-7' : 'lg:col-span-7'} space-y-6 bg-brand-cream border border-brand-charcoal/5 rounded-lg p-6`}>
                      
                      {/* WhatsApp Phone Number */}
                      <div>
                        <label className="block text-xs font-mono tracking-wider uppercase text-brand-gold font-bold mb-1.5">
                          Atelier Hotline Phone Number (WhatsApp)
                        </label>
                        <input
                          type="text"
                          value={whatsappNumber || ''}
                          onChange={(e) => onChangeWhatsapp?.(e.target.value)}
                          placeholder="e.g. 27780557638"
                          className="w-full bg-[#FFF] border border-brand-charcoal/15 rounded px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-brand-gold text-brand-charcoal"
                        />
                        <p className="text-[10px] text-brand-charcoal-light/70 font-sans mt-1">
                          Must be numeric, with country code, and no spaces or special symbols (e.g., 27780557638 for South Africa).
                        </p>
                      </div>

                      {/* Cheatsheet Panel */}
                      <div className="p-4 bg-brand-cream-dark/30 border border-brand-charcoal/5 rounded-md space-y-2">
                        <h5 className="text-[10px] font-mono tracking-wider uppercase text-brand-gold font-bold">
                          Available Template Placeholders
                        </h5>
                        <p className="text-[10px] text-brand-charcoal-light leading-relaxed">
                          Insert these exact tags into your template fields. They will be replaced dynamically when the buyer checks out:
                        </p>
                        <div className="grid grid-cols-2 gap-2 text-[10px] font-mono text-brand-charcoal/80 pt-1">
                          <div className="flex items-center space-x-1.5">
                            <span className="text-brand-gold font-bold">{'{name}'}</span>
                            <span className="text-brand-charcoal-light/70 font-sans">— Buyer's full name</span>
                          </div>
                          <div className="flex items-center space-x-1.5">
                            <span className="text-brand-gold font-bold">{'{phone}'}</span>
                            <span className="text-brand-charcoal-light/70 font-sans">— Buyer's contact number</span>
                          </div>
                          <div className="flex items-center space-x-1.5">
                            <span className="text-brand-gold font-bold">{'{items}'}</span>
                            <span className="text-brand-charcoal-light/70 font-sans">— List of items & prices</span>
                          </div>
                          <div className="flex items-center space-x-1.5">
                            <span className="text-brand-gold font-bold">{'{subtotal}'}</span>
                            <span className="text-brand-charcoal-light/70 font-sans">— Subtotal amount</span>
                          </div>
                          <div className="flex items-center space-x-1.5">
                            <span className="text-brand-gold font-bold">{'{total}'}</span>
                            <span className="text-brand-charcoal-light/70 font-sans">— Total amount</span>
                          </div>
                          <div className="flex items-center space-x-1.5">
                            <span className="text-brand-gold font-bold">{'{notes}'}</span>
                            <span className="text-brand-charcoal-light/70 font-sans">— Custom gift/order notes</span>
                          </div>
                        </div>
                      </div>

                      {/* Afrikaans Editor */}
                      <div>
                        <label className="block text-xs font-mono tracking-wider uppercase text-brand-gold font-bold mb-1.5">
                          Afrikaans Message Template (af)
                        </label>
                        <textarea
                          rows={10}
                          value={config.whatsappTemplates?.af || ''}
                          onChange={(e) => {
                            onUpdateConfig({
                              ...config,
                              whatsappTemplates: {
                                af: e.target.value,
                                en: config.whatsappTemplates?.en || ''
                              }
                            });
                          }}
                          className="w-full bg-[#FFF] border border-brand-charcoal/15 rounded p-3 text-xs font-mono focus:outline-none focus:ring-1 focus:ring-brand-gold text-brand-charcoal leading-relaxed whitespace-pre"
                        />
                      </div>

                      {/* English Editor */}
                      <div>
                        <label className="block text-xs font-mono tracking-wider uppercase text-brand-gold font-bold mb-1.5">
                          English Message Template (en)
                        </label>
                        <textarea
                          rows={10}
                          value={config.whatsappTemplates?.en || ''}
                          onChange={(e) => {
                            onUpdateConfig({
                              ...config,
                              whatsappTemplates: {
                                af: config.whatsappTemplates?.af || '',
                                en: e.target.value
                              }
                            });
                          }}
                          className="w-full bg-[#FFF] border border-brand-charcoal/15 rounded p-3 text-xs font-mono focus:outline-none focus:ring-1 focus:ring-brand-gold text-brand-charcoal leading-relaxed whitespace-pre"
                        />
                      </div>

                      <div className="flex space-x-3 pt-2">
                        <button
                          type="button"
                          onClick={() => {
                            onUpdateConfig({
                              ...config,
                              whatsappTemplates: {
                                af: DEFAULT_SITE_CONFIG.whatsappTemplates?.af || '',
                                en: DEFAULT_SITE_CONFIG.whatsappTemplates?.en || ''
                              }
                            });
                          }}
                          className="px-3.5 py-2 border border-brand-charcoal/15 rounded text-[10px] font-mono uppercase tracking-wider text-brand-charcoal hover:bg-brand-charcoal/5 transition-colors"
                        >
                          Reset templates to default
                        </button>
                      </div>

                    </div>

                    {/* RIGHT PANEL: LIVE WHATSAPP PREVIEW */}
                    <div className={`${showLivePreview ? 'xl:col-span-5' : 'lg:col-span-5'} space-y-4`}>
                      <div className="sticky top-4">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-xs font-mono tracking-widest text-brand-gold uppercase font-bold">
                            Live Simulated Preview
                          </span>
                          <span className="text-[10px] text-brand-charcoal-light font-sans italic">
                            How buyers will see it
                          </span>
                        </div>

                        {/* Interactive WhatsApp bubble mockup */}
                        <div className="rounded-lg border border-emerald-500/10 bg-[#efeae2] shadow-md p-4 relative overflow-hidden flex flex-col justify-between max-h-[350px] overflow-y-auto mb-4">
                          {/* Top Whatsapp header bar */}
                          <div className="flex items-center space-x-2 bg-[#075e54] text-white p-2.5 rounded-t absolute inset-x-0 top-0 select-none">
                            <div className="w-5 h-5 rounded-full bg-stone-300 flex items-center justify-center text-[9px] font-bold text-brand-charcoal">
                              T
                            </div>
                            <div>
                              <p className="text-[9px] font-semibold leading-none">Twanette Shell Arts</p>
                              <p className="text-[7px] text-emerald-100 font-sans mt-0.5">Online</p>
                            </div>
                          </div>

                          {/* Message container */}
                          <div className="mt-8 space-y-3">
                            <div className="bg-[#d9fdd3] rounded p-3 text-[10px] text-brand-charcoal leading-relaxed max-w-[95%] self-end shadow-sm border border-emerald-100 ml-auto whitespace-pre-wrap font-mono">
                              {(() => {
                                const sampleItems = `• *Nautilus Pearl Incense Holder*  
  _Qty: 1 | Size: Medium (14x12cm)_  
  Price: R 145.00

• *Polished Tasmanian Abalone Bowl*  
  _Qty: 1 | Size: Large (16x11cm)_  
  Price: R 75.00`;

                                const sampleNotes = `*BESPOKE / CUSTOMIZATION NOTES:*
_Please select matching cream tone shells if possible!_`;

                                const activeTemplate = config.whatsappTemplates?.en || '';

                                const tStr = activeTemplate
                                  .split('{name}').join('Hanny')
                                  .split('{phone}').join('0605945636')
                                  .split('{items}').join(sampleItems)
                                  .split('{subtotal}').join('220.00')
                                  .split('{total}').join('220.00')
                                  .split('{notes}').join(sampleNotes);

                                return tStr || 'No English template text defined.';
                              })()}
                              <div className="flex justify-end items-center space-x-0.5 text-[7px] text-stone-400 mt-1">
                                <span>10:43 AM</span>
                                <span className="text-sky-500 font-bold">✓✓</span>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Afrikaans mockup bubble */}
                        <div className="rounded-lg border border-emerald-500/10 bg-[#efeae2] shadow-md p-4 relative overflow-hidden flex flex-col justify-between max-h-[350px] overflow-y-auto">
                          {/* Top Whatsapp header bar */}
                          <div className="flex items-center space-x-2 bg-[#075e54] text-white p-2.5 rounded-t absolute inset-x-0 top-0 select-none">
                            <div className="w-5 h-5 rounded-full bg-stone-300 flex items-center justify-center text-[9px] font-bold text-brand-charcoal">
                              T
                            </div>
                            <div>
                              <p className="text-[9px] font-semibold leading-none">Twanette se Skulpkuns (Afrikaans)</p>
                              <p className="text-[7px] text-emerald-100 font-sans mt-0.5">Aanlyn</p>
                            </div>
                          </div>

                          <div className="mt-8 space-y-3">
                            <div className="bg-[#d9fdd3] rounded p-3 text-[10px] text-brand-charcoal leading-relaxed max-w-[95%] self-end shadow-sm border border-emerald-100 ml-auto whitespace-pre-wrap font-mono">
                              {(() => {
                                const sampleItemsAf = `• *Nautilus Pearl Incense Holder*  
  _Aantal: 1 | Grootte: Medium (14x12cm)_  
  Prys: R 145.00

• *Polished Tasmanian Abalone Bowl*  
  _Aantal: 1 | Grootte: Large (16x11cm)_  
  Prys: R 75.00`;

                                const sampleNotesAf = `*SPESIALE REWES / GESKENKNOTAS:*
_Kies asseblief bypassende roomkleur skulpe indien moontlik!_`;

                                const activeTemplateAf = config.whatsappTemplates?.af || '';

                                const tStrAf = activeTemplateAf
                                  .split('{name}').join('Hanny')
                                  .split('{phone}').join('0605945636')
                                  .split('{items}').join(sampleItemsAf)
                                  .split('{subtotal}').join('220.00')
                                  .split('{total}').join('220.00')
                                  .split('{notes}').join(sampleNotesAf);

                                return tStrAf || 'Geen Afrikaanse boodskap gedefinieer nie.';
                              })()}
                              <div className="flex justify-end items-center space-x-0.5 text-[7px] text-stone-400 mt-1">
                                <span>10:43 AM</span>
                                <span className="text-sky-500 font-bold">✓✓</span>
                              </div>
                            </div>
                          </div>
                        </div>

                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* STORE BACKUPS TAB */}
              {activeTab === 'backups' && (
                <div className="space-y-8 text-brand-charcoal font-sans">
                  <div>
                    <h4 className="font-serif italic text-2xl text-brand-charcoal mb-1">Configuration backup & settings</h4>
                    <p className="text-brand-charcoal-light text-xs">
                      Export and protect your customized gallery setup. You can restore your changes on any computer or server.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* EXPORT PANEL */}
                    <div className="p-6 bg-brand-cream border border-brand-charcoal/5 rounded-lg space-y-4">
                      <Download className="w-8 h-8 text-brand-gold" />
                      <div className="space-y-1.5">
                        <h5 className="font-serif italic text-lg text-brand-charcoal font-semibold">Download Backup</h5>
                        <p className="text-xs text-brand-charcoal-light leading-relaxed">
                          Saves all active custom colors, font variables, newly written essays, and added products catalog details. You can download either raw data or a fully styled offline webpage!
                        </p>
                      </div>

                      <div className="space-y-2.5">
                        <button
                          onClick={handleExportBackup}
                          className="w-full py-3 bg-brand-charcoal text-brand-cream hover:bg-brand-charcoal-light transition-colors rounded text-[10px] font-mono uppercase tracking-widest font-bold tracking-widest"
                        >
                          Export Backup File (.json)
                        </button>
                        
                        <button
                          onClick={handleExportHTML}
                          className="w-full py-3 bg-brand-gold text-brand-cream hover:bg-brand-charcoal transition-all rounded text-[10px] font-mono uppercase tracking-widest font-bold tracking-widest flex items-center justify-center space-x-1.5 shadow-sm"
                        >
                          <Globe className="w-3.5 h-3.5" />
                          <span>Export Design (.html)</span>
                        </button>
                      </div>
                    </div>

                    {/* IMPORT PANEL */}
                    <div className="p-6 bg-brand-cream border border-brand-charcoal/5 rounded-lg space-y-4">
                      <Upload className="w-8 h-8 text-brand-gold" />
                      <div className="space-y-1.5">
                        <h5 className="font-serif italic text-lg text-brand-charcoal font-semibold">Upload Backup</h5>
                        <p className="text-xs text-brand-charcoal-light leading-relaxed">
                          Restore your custom boathouse layout by uploading a saved backup (.json or .html). This replaces all local items instantly!
                        </p>
                      </div>

                      <input
                        type="file"
                        ref={fileInputRef}
                        onChange={handleImportBackup}
                        accept="application/json, text/html"
                        className="hidden"
                      />

                      <button
                        onClick={() => fileInputRef.current?.click()}
                        className="w-full py-3 bg-brand-cream border border-brand-charcoal/20 text-brand-charcoal hover:bg-brand-cream-dark transition-colors rounded text-[10px] font-mono uppercase tracking-widest font-bold font-mono"
                      >
                        Import Backup File
                      </button>
                    </div>
                  </div>

                  {/* FACTORY RESET WARNING PANEL */}
                  <div className="p-6 bg-red-50 border border-red-100 rounded-lg space-y-3.5 mt-4">
                    <div className="flex items-center space-x-3 text-red-700">
                      <RotateCcw className="w-6 h-6 shrink-0" />
                      <h5 className="font-serif italic font-semibold text-lg leading-none">Revert to Default Australian Layout</h5>
                    </div>
                    <p className="text-xs text-red-600/80 leading-relaxed pr-4">
                      Warning: Reverting to defaults deletes all added products, newly published essays, custom sections, and restored hex color settings. Your site will instantly go back to its factory-fresh Australian Coastal look.
                    </p>

                    <button
                      onClick={() => {
                        if (confirm('Are you absolutely certain you want to erase all customization drafts? This is irreversible.')) {
                          onResetToDefault();
                          onClose();
                          alert('Studio configurations returned to default successfully.');
                        }
                      }}
                      className="py-2.5 px-5 bg-red-600 hover:bg-red-700 text-brand-cream rounded text-[10px] font-mono uppercase tracking-widest font-bold"
                    >
                      Reset Factory Layout
                    </button>
                  </div>
                </div>
              )}

              {/* ORDERS HISTORY TAB */}
              {activeTab === 'orders' && (
                <div className="space-y-6 text-brand-charcoal font-sans">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                      <h4 className="font-serif italic text-2xl text-brand-charcoal mb-1">Bespoke Orders Ledger</h4>
                      <p className="text-brand-charcoal-light text-xs">
                        View real-time customized client checkouts, slow-made request blue-prints, and revenue analytics.
                      </p>
                    </div>
                    
                    <button
                      onClick={fetchOrders}
                      disabled={isLoadingOrders}
                      className="shrink-0 self-start sm:self-center px-4 py-2 bg-brand-cream border border-brand-charcoal/20 text-brand-charcoal hover:bg-brand-cream-dark disabled:opacity-50 transition-all rounded text-[10px] font-mono uppercase tracking-wider font-bold"
                    >
                      {isLoadingOrders ? 'Refreshing...' : 'Sync Ledger'}
                    </button>
                  </div>

                  {/* Summary Metric Stats Card */}
                  <div className="p-6 bg-brand-cream border border-brand-charcoal/10 rounded-lg shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <span className="font-mono text-[10px] uppercase tracking-widest text-brand-charcoal-light">LIFETIME REVENUE</span>
                      <div className="font-serif italic text-3xl font-bold text-brand-charcoal">
                        R {globalOrders.reduce((sum, o) => sum + o.total, 0).toFixed(2)}
                      </div>
                    </div>
                    <div className="flex gap-6">
                      <div className="space-y-1">
                        <span className="font-mono text-[10px] uppercase tracking-widest text-brand-charcoal-light">TOTAL COMPLETED ORDERS</span>
                        <div className="font-serif italic text-xl font-bold text-brand-charcoal">
                          {globalOrders.length}
                        </div>
                      </div>
                      <div className="space-y-1">
                        <span className="font-mono text-[10px] uppercase tracking-widest text-brand-charcoal-light">AVERAGE BASKET</span>
                        <div className="font-serif italic text-xl font-bold text-brand-charcoal">
                          R {globalOrders.length > 0 
                            ? (globalOrders.reduce((sum, o) => sum + o.total, 0) / globalOrders.length).toFixed(2) 
                            : '0.00'}
                        </div>
                      </div>
                    </div>
                  </div>

                  {isLoadingOrders ? (
                    <div className="py-12 text-center text-xs text-brand-charcoal-light font-mono">
                      Loading bespoke ledger entries from Firestore...
                    </div>
                  ) : ordersError ? (
                    <div className="py-12 text-center text-xs text-red-600 font-mono">
                      {ordersError}
                    </div>
                  ) : globalOrders.length === 0 ? (
                    <div className="py-16 text-center border-2 border-dashed border-brand-charcoal/10 rounded-lg">
                      <Receipt className="w-10 h-10 text-brand-charcoal-light/30 mx-auto mb-3" />
                      <p className="font-serif italic text-brand-charcoal text-base mb-1">Ledger is empty</p>
                      <p className="text-brand-charcoal-light text-xs max-w-sm mx-auto">
                        No orders have been submitted yet. Once a client completes checkout, the record will sync instantly to this master dashboard.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {globalOrders.map((order) => (
                        <div 
                          key={order.id} 
                          className="bg-white border border-brand-charcoal/10 rounded-lg overflow-hidden shadow-sm hover:shadow-md transition-shadow"
                        >
                          {/* Order Header Summary */}
                          <div className="p-4 bg-brand-cream/40 border-b border-brand-charcoal/5 flex flex-col md:flex-row md:items-center justify-between gap-3 font-sans">
                            <div className="flex items-center space-x-3">
                              <span className="px-2.5 py-1 bg-brand-charcoal text-brand-cream font-mono text-[10px] font-bold rounded">
                                {order.id}
                              </span>
                              <span className="text-xs text-brand-charcoal-light font-mono">
                                {order.date}
                              </span>
                            </div>
                            
                            <div className="flex items-center justify-between md:justify-end gap-6">
                              <div className="text-right">
                                <span className="font-mono text-[9px] text-brand-charcoal-light uppercase tracking-wider block">GRAND TOTAL</span>
                                <span className="font-serif italic font-bold text-lg text-brand-charcoal">
                                  R {order.total.toFixed(2)}
                                </span>
                              </div>
                              
                              <button
                                onClick={() => handleDeleteOrder(order.id)}
                                className="p-2 text-brand-charcoal-light hover:text-red-600 hover:bg-red-50 rounded transition-colors"
                                title="Delete Order Record"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>

                          {/* Client & Products Grid */}
                          <div className="p-5 grid grid-cols-1 md:grid-cols-12 gap-6 font-sans">
                            {/* Client Details Section */}
                            <div className="md:col-span-4 space-y-3.5 border-b md:border-b-0 md:border-r border-brand-charcoal/5 pb-4 md:pb-0 pr-0 md:pr-4">
                              <div>
                                <span className="font-mono text-[9px] uppercase tracking-wider text-brand-charcoal-light block">CUSTOMER PROFILE</span>
                                <span className="font-bold text-sm text-brand-charcoal">{order.customerName}</span>
                              </div>
                              <div>
                                <span className="font-mono text-[9px] uppercase tracking-wider text-brand-charcoal-light block">CONTACT TELEPHONE</span>
                                <span className="text-xs text-brand-charcoal">{order.customerPhone}</span>
                              </div>
                              {order.customerAddress && (
                                <div>
                                  <span className="font-mono text-[9px] uppercase tracking-wider text-brand-charcoal-light block">DELIVERY / COLLECTION</span>
                                  <span className="text-xs text-brand-charcoal leading-relaxed block">{order.customerAddress}</span>
                                </div>
                              )}
                              <div>
                                <span className="font-mono text-[9px] uppercase tracking-wider text-brand-charcoal-light block">ACCOUNT MAIL</span>
                                <span className="text-xs text-brand-charcoal-light italic block">{order.customerEmail}</span>
                              </div>
                            </div>

                            {/* Ordered Items List */}
                            <div className="md:col-span-8 flex flex-col justify-between space-y-4">
                              <div className="space-y-2">
                                <span className="font-mono text-[9px] uppercase tracking-wider text-brand-charcoal-light block">PURCHASED ARTWORKS ({order.items.length})</span>
                                <div className="divide-y divide-brand-charcoal/5 max-h-[220px] overflow-y-auto pr-1 no-scrollbar">
                                  {order.items.map((item, idx) => (
                                    <div key={idx} className="py-2.5 flex justify-between items-center text-xs gap-3">
                                      <div className="min-w-0 flex-1">
                                        <p className="font-semibold text-brand-charcoal truncate">{item.product.title}</p>
                                        <p className="text-[10px] text-brand-charcoal-light">
                                          Size: {item.product.size} &bull; Qty: {item.quantity}
                                        </p>
                                      </div>
                                      <div className="text-right shrink-0">
                                        <p className="font-medium text-brand-charcoal font-mono">
                                          R {(item.product.price * item.quantity).toFixed(2)}
                                        </p>
                                        <p className="text-[9px] text-brand-charcoal-light font-mono">
                                          R {item.product.price.toFixed(2)} each
                                        </p>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              </div>

                              {/* Customer customization notes */}
                              {order.notes && (
                                <div className="p-3.5 bg-brand-cream/30 border border-brand-charcoal/5 rounded font-serif italic text-xs text-brand-charcoal-light leading-relaxed">
                                  <span className="font-sans font-semibold text-[9px] uppercase tracking-wider text-brand-charcoal-light/70 block not-italic mb-1 font-mono">CLIENT SPECIAL INSTRUCTIONS</span>
                                  &ldquo;{order.notes}&rdquo;
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

            </div>
          </div>
        )}
      </motion.div>

      {/* Interactive Website Live Simulator Window */}
      <AnimatePresence>
        {showLivePreview && (() => {
          let simulatedOuterWidth = '100%';
          const simulatedOuterHeight = 540;

          if (previewViewport === 'mobile') {
            simulatedOuterWidth = '350px';
          } else if (previewViewport === 'tablet') {
            simulatedOuterWidth = '540px';
          }

          // A dynamic key that changes whenever any core configuration value changes,
          // instantly re-rendering the iframe to load the new cached state from localStorage.
          const iframeKey = `sim-${config.layout?.productsLayoutStyle}-${config.layout?.globalThemeLayout}-${config.layout?.cardCornersShape}-${config.layout?.headerStyle}-${config.layout?.footerStyle}-${config.layout?.productsColumns}-${config.layout?.heroLayoutStyle}-${config.colors?.cream}-${config.colors?.charcoal}-${config.colors?.gold}`;

          return (
            <motion.div
              initial={{ x: '100%', opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: '100%', opacity: 0 }}
              transition={{ type: 'spring', damping: 30, stiffness: 180 }}
              className={`flex-grow min-w-[320px] bg-[#EFECE4] border-l border-brand-charcoal/10 flex flex-col relative overflow-hidden shadow-2xl z-20 transition-all duration-300 ${
                previewViewport === 'desktop' 
                  ? 'max-w-4xl xl:max-w-5xl 2xl:max-w-6xl' 
                  : previewViewport === 'tablet' 
                    ? 'max-w-2xl' 
                    : 'max-w-md'
              }`}
            >
              {/* Live Preview Header & Controls */}
              <div className="p-4 bg-brand-cream border-b border-brand-charcoal/10 flex items-center justify-between font-mono">
                <div className="flex items-center space-x-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                  <h4 className="font-serif italic text-sm font-bold text-brand-charcoal">Atelier Live Simulator</h4>
                </div>
                
                {/* Viewport & Focus Controls */}
                <div className="flex items-center space-x-2">
                  <div className="bg-brand-cream-dark/60 p-1 rounded-md flex space-x-1 border border-brand-charcoal/5">
                    <button
                      onClick={() => setPreviewViewport('mobile')}
                      className={`p-1.5 rounded transition-all ${previewViewport === 'mobile' ? 'bg-[#9A7A4C] text-[#FAF7F2] shadow-sm' : 'text-brand-charcoal-light hover:text-brand-charcoal'}`}
                      title="Simulate Mobile Portrait View"
                    >
                      <Smartphone className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => setPreviewViewport('tablet')}
                      className={`p-1.5 rounded transition-all ${previewViewport === 'tablet' ? 'bg-[#9A7A4C] text-[#FAF7F2] shadow-sm' : 'text-brand-charcoal-light hover:text-brand-charcoal'}`}
                      title="Simulate Tablet Landscape View"
                    >
                      <Tablet className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => setPreviewViewport('desktop')}
                      className={`p-1.5 rounded transition-all ${previewViewport === 'desktop' ? 'bg-[#9A7A4C] text-[#FAF7F2] shadow-sm' : 'text-brand-charcoal-light hover:text-brand-charcoal'}`}
                      title="Simulate Desktop Wide View"
                    >
                      <Monitor className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  
                  <button
                    onClick={() => setShowLivePreview(false)}
                    className="p-1 px-1.5 border border-brand-charcoal/10 rounded-md hover:bg-brand-cream-dark transition-colors"
                  >
                    <X className="w-4 h-4 text-brand-charcoal" />
                  </button>
                </div>
              </div>

              {/* Quick Filter Section / Focusing */}
              <div className="p-3 bg-brand-cream border-b border-brand-charcoal/5 flex items-center justify-between gap-1 overflow-x-auto no-scrollbar font-mono text-[10px] tracking-wider uppercase font-semibold">
                <span className="text-brand-charcoal-light/60 pl-1 shrink-0">Responsive Live Preview</span>
                <span 
                  className="text-brand-gold font-mono text-[9px] lowercase bg-brand-gold/10 px-2 py-0.5 rounded border border-brand-gold/20 mr-1 truncate max-w-[130px] md:max-w-[240px] select-all cursor-copy"
                  title={typeof window !== 'undefined' ? window.location.host : 'local'}
                >
                  origin: {typeof window !== 'undefined' ? window.location.host : 'local'}
                </span>
              </div>

              {/* Simulated Frame Area */}
              <div className="flex-grow overflow-y-auto p-4 flex items-start justify-center no-scrollbar bg-black/5 relative">
                <div 
                  className={`transition-all duration-300 bg-[#FAF7F2] shadow-2xl flex flex-col overflow-hidden relative ${
                    previewViewport === 'desktop' 
                      ? 'w-full border border-brand-charcoal/10 rounded-lg' 
                      : 'border-4 border-brand-charcoal rounded-[1.75rem]'
                  }`}
                  style={{
                    width: simulatedOuterWidth,
                    height: `${simulatedOuterHeight + (previewViewport === 'desktop' ? 36 : 28)}px`,
                    '--color-brand-cream': config.colors?.cream || '#FAF7F2',
                    '--color-brand-charcoal': config.colors?.charcoal || '#2A323A',
                    '--color-brand-gold': config.colors?.gold || '#BC9060',
                    '--color-brand-cream-dark': config.colors?.creamDark || '#EEECE4',
                  } as any}
                >
                  {/* Top Bar Chrome */}
                  {previewViewport === 'desktop' ? (
                    <div className="h-9 bg-brand-cream border-b border-brand-charcoal/10 flex items-center px-4 space-x-2 shrink-0 select-none">
                      <div className="flex space-x-1.5 shrink-0">
                        <span className="w-2.5 h-2.5 rounded-full bg-red-400 border border-red-500/10" />
                        <span className="w-2.5 h-2.5 rounded-full bg-yellow-400 border border-yellow-500/10" />
                        <span className="w-2.5 h-2.5 rounded-full bg-green-400 border border-green-500/10" />
                      </div>
                      <div className="flex-1 flex justify-center max-w-sm mx-auto">
                        <div className="w-full bg-brand-cream-dark/50 text-[10px] tracking-wide text-brand-charcoal/60 px-3 py-1 rounded-md border border-brand-charcoal/5 font-mono flex items-center justify-between">
                          <span className="truncate">https://artisanal.atelier/design</span>
                          <span className="text-[8px] text-brand-charcoal-light/40">🔒 secure</span>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="h-4 bg-brand-charcoal flex items-center justify-center z-40 select-none shrink-0 border-b border-brand-charcoal/10">
                      <div className="w-16 h-1.5 bg-black rounded-b-md" />
                    </div>
                  )}

                  {/* Simulated Content Area (Self-contained high-fidelity iframe) */}
                  <div 
                    className="flex-grow overflow-hidden relative bg-[#FAF7F2]"
                    style={{
                      height: `${simulatedOuterHeight}px`
                    }}
                  >
                    <iframe
                      key={iframeKey}
                      src="/"
                      className="w-full h-full border-none outline-none select-none bg-brand-cream pointer-events-auto"
                      title="Atelier Live Frame"
                    />
                  </div>

                  {/* Bottom Home Indicator Bar or standard browser status line */}
                  {previewViewport !== 'desktop' ? (
                    <div className="h-3 bg-brand-charcoal flex items-center justify-center z-40 select-none shrink-0 font-sans">
                      <div className="w-20 h-0.5 bg-[#FAF7F2]/40 rounded-full" />
                    </div>
                  ) : (
                    <div className="h-1 bg-brand-cream shrink-0 select-none font-mono text-[8px] border-t border-brand-charcoal/5" />
                  )}
                </div>
              </div>
            </motion.div>
          );
        })()}
      </AnimatePresence>
    </div>
  );
}