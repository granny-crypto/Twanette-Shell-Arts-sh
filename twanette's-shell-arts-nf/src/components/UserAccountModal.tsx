import { useState, useEffect, FormEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, User, Mail, Lock, Phone, MapPin, Heart, ShoppingBag, ClipboardList, LogOut, Info, AlertTriangle, Eye, EyeOff } from 'lucide-react';
import { Product, UserAccount, CartItem, SavedOrder } from '../types';
import { Language } from '../utils/translations';
import { getUserAccount, saveUserAccount } from '../firebase';
import SafeImage from './SafeImage';

interface UserAccountModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: UserAccount | null;
  onLoginSuccess: (user: UserAccount) => void;
  onLogout: () => void;
  onUpdateProfile: (updated: UserAccount) => void;
  allProducts: Product[];
  onAddToCart: (prod: Product) => void;
  currentLanguage?: Language;
}

export default function UserAccountModal({
  isOpen,
  onClose,
  currentUser,
  onLoginSuccess,
  onLogout,
  onUpdateProfile,
  allProducts,
  onAddToCart,
  currentLanguage = 'af',
}: UserAccountModalProps) {
  // Mode can be 'login', 'register', or 'profile'
  const [mode, setMode] = useState<'login' | 'register' | 'profile'>('login');
  
  // Login form fields
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  
  // Register form fields
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regAddress, setRegAddress] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [showRegPassword, setShowRegPassword] = useState(false);
  
  // Profile sub-tabs
  const [activeTab, setActiveTab] = useState<'details' | 'wishlist' | 'orders'>('details');
  
  // Profile edit fields
  const [editName, setEditName] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editAddress, setEditAddress] = useState('');

  // Sync profile details when current user changes
  useEffect(() => {
    if (currentUser) {
      setMode('profile');
      setEditName(currentUser.name || '');
      setEditPhone(currentUser.phone || '');
      setEditAddress(currentUser.address || '');
    } else {
      setMode('login');
    }
  }, [currentUser]);

  // Handle Login submission
  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    if (!loginEmail || !loginPassword) {
      alert('Please fill in all fields.');
      return;
    }

    try {
      // Try to fetch from Cloud database (Firestore)
      const cloudUser = await getUserAccount(loginEmail);
      if (cloudUser && cloudUser.passwordHash === loginPassword) {
        // Cache to local storage for offline support & fast loading
        const storedUsersJson = localStorage.getItem('twanettes_users');
        const users: UserAccount[] = storedUsersJson ? JSON.parse(storedUsersJson) : [];
        const updatedUsers = [...users.filter(u => u.email.toLowerCase() !== loginEmail.toLowerCase()), cloudUser];
        localStorage.setItem('twanettes_users', JSON.stringify(updatedUsers));
        
        onLoginSuccess(cloudUser);
        setLoginPassword('');
        return;
      }
    } catch (err) {
      console.warn("Cloud login fetch failed, falling back to local storage:", err);
    }

    const storedUsersJson = localStorage.getItem('twanettes_users');
    const users: UserAccount[] = storedUsersJson ? JSON.parse(storedUsersJson) : [];
    
    // Find matching user (simple plaintext security checks on local system)
    const matched = users.find(u => u.email.toLowerCase() === loginEmail.toLowerCase());
    
    if (matched && matched.passwordHash === loginPassword) {
      // Sync to Firestore for future sessions
      saveUserAccount(matched).catch(err => console.error("Failed to sync local user to Firestore:", err));
      onLoginSuccess(matched);
      setLoginPassword('');
    } else if (loginEmail.toLowerCase() === 'slowmade@atelier.com' && loginPassword === 'twanette') {
      // Seed a default admin/VIP demo account if they want to test easily
      const defaultVIP: UserAccount = {
        id: 'slowmade@atelier.com',
        email: 'slowmade@atelier.com',
        passwordHash: 'twanette',
        name: 'Slow Made Collector',
        phone: '+27 82 555 1234',
        address: '24 Wavecrest Ave, Jeffreys Bay, 6330',
        wishlist: allProducts.slice(0, 2).map(p => p.id),
        orders: [
          {
            id: 'ORD-9304',
            date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toLocaleDateString(),
            items: [
              {
                product: allProducts[0] || { id: 'demo', title: 'Aroma Sand Scented Shell', price: 340, description: '', category: '', details: [], image: '', hoverImage: '', size: 'MINI' },
                quantity: 1
              }
            ],
            total: (allProducts[0]?.price || 340),
            deliveryMethod: 'Atelier Collection'
          }
        ]
      };
      
      const newUsers = [...users.filter(u => u.email !== defaultVIP.email), defaultVIP];
      localStorage.setItem('twanettes_users', JSON.stringify(newUsers));
      saveUserAccount(defaultVIP).catch(err => console.error("Failed to sync seeded user to Firestore:", err));
      onLoginSuccess(defaultVIP);
      setLoginPassword('');
    } else {
      alert('Invalid email or password. Hint: You can register a new account instantly, or log in with slowmade@atelier.com and password "twanette" for a demo collector account.');
    }
  };

  // Handle Registration
  const handleRegister = async (e: FormEvent) => {
    e.preventDefault();
    if (!regName || !regEmail || !regPassword) {
      alert('Please specify your name, email address, and password.');
      return;
    }

    try {
      const cloudExists = await getUserAccount(regEmail);
      if (cloudExists || regEmail.toLowerCase() === 'slowmade@atelier.com') {
        alert('This email address is already registered.');
        return;
      }
    } catch (err) {
      console.warn("Could not check email registry in cloud, continuing with local registration:", err);
    }

    const storedUsersJson = localStorage.getItem('twanettes_users');
    const users: UserAccount[] = storedUsersJson ? JSON.parse(storedUsersJson) : [];

    const exists = users.some(u => u.email.toLowerCase() === regEmail.toLowerCase());
    if (exists || regEmail.toLowerCase() === 'slowmade@atelier.com') {
      alert('This email address is already registered.');
      return;
    }

    const newUser: UserAccount = {
      id: regEmail.toLowerCase(),
      email: regEmail,
      passwordHash: regPassword,
      name: regName,
      phone: regPhone,
      address: regAddress,
      wishlist: [],
      orders: []
    };

    const updatedUsers = [...users, newUser];
    localStorage.setItem('twanettes_users', JSON.stringify(updatedUsers));
    
    // Save to Cloud database (Firestore)
    saveUserAccount(newUser).catch(err => console.error("Failed to sync new user to Firestore:", err));

    // Auto login
    onLoginSuccess(newUser);
    
    // Clear registration fields
    setRegName('');
    setRegEmail('');
    setRegPhone('');
    setRegAddress('');
    setRegPassword('');
  };

  // Handle Profile Update
  const handleUpdateProfileSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;

    const updated: UserAccount = {
      ...currentUser,
      name: editName,
      phone: editPhone,
      address: editAddress,
    };

    // Save back to local storage list of users
    const storedUsersJson = localStorage.getItem('twanettes_users');
    let users: UserAccount[] = storedUsersJson ? JSON.parse(storedUsersJson) : [];
    users = users.map(u => u.email.toLowerCase() === currentUser.email.toLowerCase() ? updated : u);
    localStorage.setItem('twanettes_users', JSON.stringify(users));

    // Sync to Cloud database
    saveUserAccount(updated).catch(err => console.error("Failed to update user profile in Firestore:", err));

    onUpdateProfile(updated);
    alert('Your profile details have been saved beautifully!');
  };

  // Favorites / Wishlist details
  const favoriteProducts = allProducts.filter(p => currentUser?.wishlist?.includes(p.id)) || [];

  const handleRemoveWishlist = (productId: string) => {
    if (!currentUser) return;
    const updatedWishlist = currentUser.wishlist.filter(id => id !== productId);
    const updatedUser = { ...currentUser, wishlist: updatedWishlist };
    
    // Save
    const storedUsersJson = localStorage.getItem('twanettes_users');
    let users: UserAccount[] = storedUsersJson ? JSON.parse(storedUsersJson) : [];
    users = users.map(u => u.email.toLowerCase() === currentUser.email.toLowerCase() ? updatedUser : u);
    localStorage.setItem('twanettes_users', JSON.stringify(users));

    // Sync to Cloud database
    saveUserAccount(updatedUser).catch(err => console.error("Failed to update wishlist in Firestore:", err));

    onUpdateProfile(updatedUser);
  };

  const handleAddWishlistItemToCart = (p: Product) => {
    onAddToCart(p);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-brand-charcoal/60 backdrop-blur-sm"
          />

          {/* Modal Modal Window */}
          <motion.div
            initial={{ scale: 0.95, opacity: 0, y: 15 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 15 }}
            transition={{ type: 'spring', damping: 25, stiffness: 220 }}
            className="bg-[#FAF7F2] border border-brand-charcoal/15 rounded-lg p-6 md:p-8 max-w-2xl w-full max-h-[85vh] overflow-y-auto shadow-2xl relative z-10 font-sans flex flex-col justify-between"
          >
            <div>
              {/* Top Row title & close button */}
              <div className="flex justify-between items-start border-b border-brand-charcoal/10 pb-4 mb-6">
                <div>
                  <h3 className="font-serif italic text-2xl text-brand-charcoal font-semibold">
                    {mode === 'login' && (currentLanguage === 'af' ? 'Ateljee Versamelaarsportaal' : 'Atelier Collector Portal')}
                    {mode === 'register' && (currentLanguage === 'af' ? 'Skep Versamelaarsrekening' : 'Create Collector Account')}
                    {mode === 'profile' && (currentLanguage === 'af' ? 'My Handgemaakte Rekening' : 'My Slow-Made Account')}
                  </h3>
                  <p className="text-[10px] tracking-widest uppercase text-brand-charcoal/50 font-mono mt-0.5">
                    {mode === 'login' && (currentLanguage === 'af' ? 'Teken in om jou bestellings en wenslys te sinchroniseer' : 'Log in to sync your bespoke checkouts & wishlist')}
                    {mode === 'register' && (currentLanguage === 'af' ? 'Sluit aan vir bestelgeskiedenis en gunstelinge' : 'Join for order history tracking and favorites')}
                    {mode === 'profile' && (currentLanguage === 'af' ? `Welkom Terug, ${currentUser?.name}` : `Welcome Back, ${currentUser?.name}`)}
                  </p>
                </div>
                <button 
                  onClick={onClose}
                  className="p-1 rounded-full text-brand-charcoal-light hover:text-brand-charcoal hover:bg-brand-cream-dark transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* VIEW 1: LOGIN FORM */}
              {mode === 'login' && (
                <form onSubmit={handleLogin} className="space-y-4 max-w-md mx-auto pt-4">
                  <div className="space-y-1">
                    <label className="block text-[10px] tracking-wider uppercase text-brand-charcoal/60 font-semibold font-mono">
                      Email Address
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-3 w-4 h-4 text-brand-charcoal/40" />
                      <input
                        type="email"
                        value={loginEmail}
                        onChange={(e) => setLoginEmail(e.target.value)}
                        placeholder="collector@slowmade.com"
                        className="w-full text-sm py-2.5 pl-10 pr-3 bg-brand-cream border border-brand-charcoal/10 rounded focus:outline-none focus:border-brand-gold text-brand-charcoal"
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="block text-[10px] tracking-wider uppercase text-brand-charcoal/60 font-semibold font-mono">
                      Password
                    </label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-3 w-4 h-4 text-brand-charcoal/40" />
                      <input
                        type={showLoginPassword ? 'text' : 'password'}
                        value={loginPassword}
                        onChange={(e) => setLoginPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full text-sm py-2.5 pl-10 pr-10 bg-brand-cream border border-brand-charcoal/10 rounded focus:outline-none focus:border-brand-gold text-brand-charcoal font-mono"
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowLoginPassword(!showLoginPassword)}
                        className="absolute right-3 top-3 p-0.5 text-brand-charcoal/40 hover:text-brand-charcoal"
                      >
                        {showLoginPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2.5 mt-2 bg-brand-charcoal text-brand-cream font-bold text-xs uppercase tracking-widest hover:bg-brand-charcoal-light rounded transition-colors"
                  >
                    Log In to Account
                  </button>

                  <div className="text-center pt-4 text-xs text-brand-charcoal/60">
                    Don't have an account?{' '}
                    <button
                      type="button"
                      onClick={() => setMode('register')}
                      className="text-brand-gold hover:underline font-bold"
                    >
                      Sign Up & Register
                    </button>
                  </div>

                  {/* Seed Help Notice */}
                  <div className="bg-brand-cream/60 border border-brand-charcoal/5 rounded p-3 text-[11px] text-brand-charcoal-light flex items-start space-x-2 mt-6">
                    <Info className="w-4 h-4 text-[#B28A55] shrink-0 mt-0.5" />
                    <div>
                      <p className="font-medium text-brand-charcoal">Demo Login Credentials:</p>
                      <p>Enter email <span className="font-mono text-brand-gold font-bold">slowmade@atelier.com</span> and password <span className="font-mono text-brand-gold font-bold">twanette</span> to instantly pre-load a VIP demo account with historic checkouts and wishlists!</p>
                    </div>
                  </div>
                </form>
              )}

              {/* VIEW 2: REGISTER FORM */}
              {mode === 'register' && (
                <form onSubmit={handleRegister} className="space-y-4 max-w-lg mx-auto pt-2 grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-3">
                  <div className="sm:col-span-2 space-y-1">
                    <label className="block text-[10px] tracking-wider uppercase text-brand-charcoal/60 font-semibold font-mono">
                      Full Name
                    </label>
                    <div className="relative">
                      <User className="absolute left-3 top-3 w-4 h-4 text-brand-charcoal/40" />
                      <input
                        type="text"
                        value={regName}
                        onChange={(e) => setRegName(e.target.value)}
                        placeholder="John Doe"
                        className="w-full text-sm py-2.5 pl-10 pr-3 bg-brand-cream border border-brand-charcoal/10 rounded focus:outline-none focus:border-brand-gold text-brand-charcoal"
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="block text-[10px] tracking-wider uppercase text-brand-charcoal/60 font-semibold font-mono">
                      Email Address
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-3 w-4 h-4 text-brand-charcoal/40" />
                      <input
                        type="email"
                        value={regEmail}
                        onChange={(e) => setRegEmail(e.target.value)}
                        placeholder="john@gildedcoast.com"
                        className="w-full text-sm py-2.5 pl-10 pr-3 bg-brand-cream border border-brand-charcoal/10 rounded focus:outline-none focus:border-brand-gold text-brand-charcoal"
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="block text-[10px] tracking-wider uppercase text-brand-charcoal/60 font-semibold font-mono">
                      Contact Phone (E.164 digits)
                    </label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-3 w-4 h-4 text-brand-charcoal/40" />
                      <input
                        type="tel"
                        value={regPhone}
                        onChange={(e) => setRegPhone(e.target.value.replace(/[^\d]/g, ''))}
                        placeholder="e.g. 27821234567"
                        className="w-full text-sm py-2.5 pl-10 pr-3 bg-brand-cream border border-brand-charcoal/10 rounded focus:outline-none focus:border-brand-gold text-brand-charcoal font-mono"
                      />
                    </div>
                  </div>

                  <div className="sm:col-span-2 space-y-1">
                    <label className="block text-[10px] tracking-wider uppercase text-brand-charcoal/60 font-semibold font-mono">
                      Collection/Delivery Address
                    </label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-3 w-4 h-4 text-brand-charcoal/40" />
                      <input
                        type="text"
                        value={regAddress}
                        onChange={(e) => setRegAddress(e.target.value)}
                        placeholder="16 Marina Boulevard, Jeffreys Bay, 6330"
                        className="w-full text-sm py-2.5 pl-10 pr-3 bg-brand-cream border border-brand-charcoal/10 rounded focus:outline-none focus:border-brand-gold text-brand-charcoal"
                      />
                    </div>
                  </div>

                  <div className="sm:col-span-2 space-y-1">
                    <label className="block text-[10px] tracking-wider uppercase text-brand-charcoal/60 font-semibold font-mono">
                      A Atelier Password
                    </label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-3 w-4 h-4 text-brand-charcoal/40" />
                      <input
                        type={showRegPassword ? 'text' : 'password'}
                        value={regPassword}
                        onChange={(e) => setRegPassword(e.target.value)}
                        placeholder="Choose a password"
                        className="w-full text-sm py-2.5 pl-10 pr-10 bg-brand-cream border border-brand-charcoal/10 rounded focus:outline-none focus:border-brand-gold text-brand-charcoal"
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowRegPassword(!showRegPassword)}
                        className="absolute right-3 top-3 p-0.5 text-brand-charcoal/40 hover:text-brand-charcoal"
                      >
                        {showRegPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <div className="sm:col-span-2 pt-2">
                    <button
                      type="submit"
                      className="w-full py-2.5 bg-brand-charcoal text-brand-cream font-bold text-xs uppercase tracking-widest hover:bg-brand-charcoal-light rounded transition-colors animate-pulse"
                    >
                      Register Collector Profile
                    </button>
                  </div>

                  <div className="sm:col-span-2 text-center pt-2 text-xs text-brand-charcoal/60">
                    Already have an account?{' '}
                    <button
                      type="button"
                      onClick={() => setMode('login')}
                      className="text-brand-gold hover:underline font-bold"
                    >
                      Log In here
                    </button>
                  </div>
                </form>
              )}

              {/* VIEW 3: PROFILE INTERFACE WITH TABS (DETAILS, WISHLIST, ORDERS) */}
              {mode === 'profile' && currentUser && (
                <div className="space-y-6">
                  {/* Account Header with Logout */}
                  <div className="flex flex-col sm:flex-row justify-between items-center bg-brand-cream border border-brand-charcoal/5 rounded-lg p-4 space-y-2 sm:space-y-0">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 rounded-full bg-brand-charcoal text-brand-cream flex items-center justify-center font-serif italic text-lg font-bold">
                        {currentUser.name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <h4 className="font-serif italic text-base text-brand-charcoal font-semibold leading-tight">{currentUser.name}</h4>
                        <p className="text-[10px] text-brand-charcoal-light font-mono lowercase">{currentUser.email}</p>
                      </div>
                    </div>
                    
                    <button
                      onClick={() => {
                        onLogout();
                        onClose();
                      }}
                      className="px-3.5 py-1.5 border border-red-500/20 text-red-500 hover:bg-red-550 hover:bg-red-500 hover:text-[#FFF] rounded text-[10px] font-mono font-bold uppercase tracking-widest transition-all flex items-center space-x-1.5"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Log Out</span>
                    </button>
                  </div>

                  {/* Account Tab Controls */}
                  <div className="flex border-b border-brand-charcoal/10 font-mono text-[10px] uppercase tracking-widest font-bold">
                    <button
                      onClick={() => setActiveTab('details')}
                      className={`flex-1 pb-3 text-center transition-colors border-b-2 ${
                        activeTab === 'details' ? 'border-brand-gold text-brand-charcoal font-bold' : 'border-transparent text-brand-charcoal-light hover:text-brand-charcoal'
                      } flex items-center justify-center space-x-1.5`}
                    >
                      <User className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Profile Settings</span>
                      <span className="inline sm:hidden">Details</span>
                    </button>
                    <button
                      onClick={() => setActiveTab('wishlist')}
                      className={`flex-1 pb-3 text-center transition-colors border-b-2 ${
                        activeTab === 'wishlist' ? 'border-brand-gold text-brand-charcoal font-bold' : 'border-transparent text-brand-charcoal-light hover:text-brand-charcoal'
                      } flex items-center justify-center space-x-1.5`}
                    >
                      <Heart className="w-3.5 h-3.5 text-brand-gold" />
                      <span>Wishlist ({favoriteProducts.length})</span>
                    </button>
                    <button
                      onClick={() => setActiveTab('orders')}
                      className={`flex-1 pb-3 text-center transition-colors border-b-2 ${
                        activeTab === 'orders' ? 'border-brand-gold text-brand-charcoal font-bold' : 'border-transparent text-brand-charcoal-light hover:text-brand-charcoal'
                      } flex items-center justify-center space-x-1.5`}
                    >
                      <ClipboardList className="w-3.5 h-3.5" />
                      <span>Orders ({currentUser.orders?.length || 0})</span>
                    </button>
                  </div>

                  {/* Sub-Tab 1: PROFILE SETTINGS DETAILS FORM */}
                  {activeTab === 'details' && (
                    <form onSubmit={handleUpdateProfileSubmit} className="space-y-4 pt-2">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <label className="block text-[10px] tracking-wider uppercase text-brand-charcoal/60 font-semibold font-mono">
                            Full Name
                          </label>
                          <input
                            type="text"
                            value={editName}
                            onChange={(e) => setEditName(e.target.value)}
                            className="w-full text-sm py-2.5 px-3 bg-brand-cream border border-brand-charcoal/10 rounded focus:outline-none focus:border-brand-gold text-brand-charcoal"
                            required
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="block text-[10px] tracking-wider uppercase text-brand-charcoal/60 font-semibold font-mono">
                            Cell Phone
                          </label>
                          <input
                            type="tel"
                            value={editPhone}
                            onChange={(e) => setEditPhone(e.target.value.replace(/[^\d+]/g, ''))}
                            className="w-full text-sm py-2.5 px-3 bg-brand-cream border border-brand-charcoal/10 rounded focus:outline-none focus:border-brand-gold text-brand-charcoal font-mono"
                          />
                        </div>
                      </div>

                      <div className="space-y-1">
                        <label className="block text-[10px] tracking-wider uppercase text-brand-charcoal/60 font-semibold font-mono">
                          Default Collection or Delivery Address
                        </label>
                        <input
                          type="text"
                          value={editAddress}
                          onChange={(e) => setEditAddress(e.target.value)}
                          className="w-full text-sm py-2.5 px-3 bg-brand-cream border border-brand-charcoal/10 rounded focus:outline-none focus:border-brand-gold text-brand-charcoal"
                        />
                      </div>

                      <div className="pt-2">
                        <button
                          type="submit"
                          className="px-5 py-2.5 bg-brand-charcoal text-brand-cream text-xs uppercase tracking-widest font-bold hover:bg-brand-charcoal-light rounded transition-colors"
                        >
                          Save Profile Alterations
                        </button>
                      </div>
                    </form>
                  )}

                  {/* Sub-Tab 2: WISHLIST VIEWGRID */}
                  {activeTab === 'wishlist' && (
                    <div className="pt-2">
                      {favoriteProducts.length === 0 ? (
                        <div className="text-center py-12 border border-dashed border-brand-charcoal/10 rounded-lg bg-brand-cream/40">
                          <Heart className="w-8 h-8 text-brand-charcoal-light/45 mx-auto mb-2.5" />
                          <h4 className="font-serif italic text-base text-brand-charcoal">Your Wishlist is Empty</h4>
                          <p className="text-xs text-brand-charcoal-light max-w-sm mx-auto mt-1 leading-relaxed">Save elegant shoreline artwork or sculptures using the small golden heart emblem to track availability!</p>
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          {favoriteProducts.map((p) => (
                            <div key={p.id} className="flex border border-brand-charcoal/5 bg-brand-cream rounded-md p-3 justify-between items-center">
                              <div className="flex items-center space-x-3.5 min-w-0">
                                {p.image && !p.image.includes('bg-') ? (
                                  <SafeImage src={p.image} className="w-12 h-14 object-cover rounded-sm shrink-0" alt="" />
                                ) : (
                                  <div className={`w-12 h-14 rounded-sm shrink-0 ${p.image || 'bg-brand-sage'}`} />
                                )}
                                <div className="truncate">
                                  <h5 className="font-serif italic font-semibold text-xs text-brand-charcoal truncate">{p.title}</h5>
                                  <p className="text-[10px] font-mono text-brand-gold font-bold mt-0.5">R {p.price.toFixed(2)}</p>
                                </div>
                              </div>
                              
                              <div className="flex flex-col items-end space-y-1.5">
                                <button
                                  onClick={() => handleAddWishlistItemToCart(p)}
                                  className="px-3 py-1 bg-brand-charcoal hover:bg-brand-charcoal-light text-[#FFF] text-[9px] font-mono font-bold uppercase tracking-wider rounded"
                                >
                                  Add to Bag
                                </button>
                                <button
                                  onClick={() => handleRemoveWishlist(p.id)}
                                  className="text-[9px] font-sans text-red-500 hover:underline hover:text-red-650"
                                >
                                  Remove
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Sub-Tab 3: ORDERS HISTORY LIST */}
                  {activeTab === 'orders' && (
                    <div className="pt-2">
                      {!currentUser.orders || currentUser.orders.length === 0 ? (
                        <div className="text-center py-12 border border-dashed border-brand-charcoal/10 rounded-lg bg-brand-cream/40">
                          <ClipboardList className="w-8 h-8 text-brand-charcoal-light/45 mx-auto mb-2.5" />
                          <h4 className="font-serif italic text-base text-brand-charcoal">No Checkout Records</h4>
                          <p className="text-xs text-brand-charcoal-light max-w-sm mx-auto mt-1 leading-relaxed">Your assembled checkout packages will reside here for personal log lookup, ensuring transparent coordination records!</p>
                        </div>
                      ) : (
                        <div className="space-y-4">
                          {currentUser.orders.map((ord) => (
                            <div key={ord.id} className="border border-brand-charcoal/10 bg-brand-cream rounded-md p-4 space-y-3.5">
                              {/* Summary Topbar */}
                              <div className="flex justify-between items-center border-b border-brand-charcoal/5 pb-2 font-mono text-[10px]">
                                <div className="space-y-0.5">
                                  <span className="block text-brand-charcoal font-bold">{ord.id}</span>
                                  <span className="block text-brand-charcoal-light">{ord.date}</span>
                                </div>
                                <div className="text-right space-y-0.5">
                                  <span className="block text-brand-gold font-extrabold text-xs">R {ord.total.toFixed(2)}</span>
                                  <span className="block bg-green-500/10 text-green-700 px-2 py-0.5 rounded-full inline-block font-sans text-[8px] tracking-widest uppercase font-black">Assembled</span>
                                </div>
                              </div>

                              {/* Items list */}
                              <div className="space-y-1.5 font-sans">
                                {ord.items.map((it, idx) => (
                                  <div key={idx} className="flex justify-between items-start text-xs select-none">
                                    <div className="flex space-x-1.5">
                                      <span className="font-mono text-brand-gold font-bold">{it.quantity}x</span>
                                      <span className="text-brand-charcoal-light">{it.product?.title || 'Shoreline Piece'} ({it.product?.size || 'MINI'})</span>
                                    </div>
                                    <span className="font-mono text-[11px] text-brand-charcoal font-medium">R {((it.product?.price || 0) * it.quantity).toFixed(2)}</span>
                                  </div>
                                ))}
                              </div>

                              {/* Delivery info */}
                              {ord.notes && (
                                <div className="p-2 bg-[#FAF7F2] rounded border border-brand-charcoal/5 text-[10.5px] italic text-brand-charcoal-light leading-normal">
                                  <strong className="font-mono uppercase text-[9px] tracking-wider text-brand-charcoal/40 not-italic">Notes:</strong> "{ord.notes}"
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
