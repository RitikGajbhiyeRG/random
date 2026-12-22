import React, { useState, useRef, useEffect } from 'react';
import { Link, NavLink, Outlet, useNavigate, useLocation } from 'react-router-dom';
import {
  Search,
  ShoppingCart,
  Heart,
  Menu,
  X,
  Globe,
  ChevronDown,
  Sprout,
  PackageCheck,
  ShieldCheck,
  Phone,
  Mail,
  MapPin,
  User,
  MessageCircle,
  Home,
  Store,
  ClipboardList,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useLanguage } from '../../context/LanguageContext';
import advikLogo from '../../assets/advik-logo.png';
import { gsap, prefersReducedMotion } from '../../utils/gsap';

export function CustomerLayout() {
  const { cartDetails, wishlist, settings, currentUser } = useApp();
  const { language, setLanguage, t, LANGUAGES } = useLanguage();
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const langMenuRef = useRef(null);
  const progressRef = useRef(null);
  const cartBtnRef = useRef(null);
  const mobileCartBadgeRef = useRef(null);
  const mainRef = useRef(null);
  const prevCartCount = useRef(cartDetails.itemCount);
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const hasMobileStickyAction =
    pathname.startsWith('/product/') || (pathname === '/cart' && cartDetails.items.length > 0);
  const hideFooter = pathname === '/products';

  // Scroll progress hairline bar across bottom of sticky header
  useEffect(() => {
    if (!progressRef.current || prefersReducedMotion()) return undefined;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        progressRef.current,
        { scaleX: 0 },
        {
          scaleX: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: document.documentElement,
            start: 'top top',
            end: 'bottom bottom',
            scrub: 0.2,
          },
        }
      );
    });
    return () => ctx.revert();
  }, [pathname]);

  // Tactile bounce whenever an item is added to cart (desktop + mobile)
  useEffect(() => {
    if (cartDetails.itemCount > prevCartCount.current && !prefersReducedMotion()) {
      [cartBtnRef.current, mobileCartBadgeRef.current].forEach((node) => {
        if (!node) return;
        gsap.fromTo(
          node,
          { scale: 1 },
          { scale: 1.24, duration: 0.16, yoyo: true, repeat: 1, ease: 'power2.out' }
        );
      });
    }
    prevCartCount.current = cartDetails.itemCount;
  }, [cartDetails.itemCount]);

  // Smooth native-feeling route entrance glide (mobile-first)
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    if (!mainRef.current || prefersReducedMotion()) return;
    gsap.fromTo(
      mainRef.current,
      { opacity: 0.4, y: 10 },
      { opacity: 1, y: 0, duration: 0.35, ease: 'power2.out', clearProps: 'transform,opacity' }
    );
  }, [pathname]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (langMenuRef.current && !langMenuRef.current.contains(e.target)) {
        setLangMenuOpen(false);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setLangMenuOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    const q = searchQuery.trim();
    navigate(q ? `/products?q=${encodeURIComponent(q)}` : '/products');
    setMobileMenuOpen(false);
  };

  const navItems = [
    { to: '/', label: t('navHome') },
    { to: '/products', label: t('navProducts') },
    { to: '/advisory', label: t('navAdvisory') },
    { to: '/about', label: t('navAbout') },
    { to: '/contact', label: t('navContact') },
  ];

  const mobileTabs = [
    { to: '/', label: 'Home', icon: Home, end: true },
    { to: '/products', label: 'Shop', icon: Store },
    { to: '/advisory', label: 'Krushi Dr', icon: Sprout },
    currentUser
      ? { to: '/orders', label: 'Orders', icon: ClipboardList }
      : { to: '/account', label: t('login'), icon: User },
    { to: '/cart', label: 'Cart', icon: ShoppingCart, badge: cartDetails.itemCount },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#FCFCF8] text-[#25332B] pb-[calc(68px+env(safe-area-inset-bottom))] md:pb-0">
      {/* Main Sticky Header */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#173F2A]/5">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="h-[72px] flex items-center justify-between gap-3">
            {/* Logo */}
            <Link to="/" className="shrink-0 flex items-center" aria-label={settings.shopName}>
              <img
                src={advikLogo}
                alt={settings.shopName}
                className="h-11 sm:h-12 w-auto object-contain select-none"
              />
            </Link>

            {/* Center Pill Navigation (Desktop) */}
            <nav
              aria-label="Primary Navigation"
              className="hidden lg:flex items-center bg-[#F3F5F4] border border-[#173F2A]/8 rounded-full p-1 shrink-0"
            >
              {navItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  className={({ isActive }) =>
                    `px-3 xl:px-4 py-1.5 rounded-full text-[13px] whitespace-nowrap transition-all ${
                      isActive
                        ? 'bg-white text-[#173F2A] font-semibold shadow-sm'
                        : 'text-[#4A5B51] hover:text-[#173F2A] font-medium'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>

            {/* Right Utility Actions */}
            <div className="flex items-center justify-end gap-2 shrink-0">
              {/* Compact Pill Search */}
              <form onSubmit={handleSearch} className="hidden md:flex items-center relative w-36 xl:w-52 2xl:w-60">
                <Search className="w-4 h-4 text-[#6B7D72] absolute left-3.5 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t('searchShort')}
                  aria-label={t('searchShort')}
                  className="w-full h-10 pl-9 pr-3.5 rounded-full bg-white border border-[#173F2A]/15 text-[13px] text-[#25332B] placeholder:text-[#7A8B81] focus:outline-none focus:ring-2 focus:ring-[#173F2A]/20 focus:border-[#173F2A]/35 transition-all"
                />
              </form>

              {/* Language Switcher Dropdown */}
              <div className="relative" ref={langMenuRef}>
                <button
                  type="button"
                  onClick={() => setLangMenuOpen((v) => !v)}
                  className="h-10 px-2.5 rounded-full border border-[#173F2A]/15 bg-white hover:bg-[#F3F5F4] text-[#173F2A] inline-flex items-center gap-1 text-xs font-semibold transition-colors"
                  aria-label="Select Language"
                  aria-expanded={langMenuOpen}
                >
                  <Globe className="w-3.5 h-3.5 shrink-0" />
                  <span>{language.toUpperCase()}</span>
                  <ChevronDown className="w-3 h-3 text-[#6B7D72] shrink-0" />
                </button>
                {langMenuOpen && (
                  <div className="absolute right-0 mt-2 w-32 rounded-2xl bg-white border border-[#173F2A]/12 shadow-card-hover py-1.5 z-50">
                    {LANGUAGES.map((lang) => (
                      <button
                        key={lang.code}
                        type="button"
                        onClick={() => {
                          setLanguage(lang.code);
                          setLangMenuOpen(false);
                        }}
                        className={`w-full text-left px-3.5 py-2 text-xs font-semibold flex items-center justify-between transition-colors ${
                          language === lang.code
                            ? 'bg-[#EEF5F0] text-[#173F2A]'
                            : 'text-[#4A5B51] hover:bg-[#F3F5F4] hover:text-[#173F2A]'
                        }`}
                      >
                        <span>{lang.native}</span>
                        <span className="text-[10px] uppercase text-[#6B7D72]">{lang.code}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Wishlist Icon */}
              <Link
                to="/products?wishlist=1"
                className="relative hidden sm:inline-flex items-center justify-center w-10 h-10 rounded-full border border-[#173F2A]/15 bg-white hover:bg-[#F3F5F4] text-[#173F2A] transition-colors"
                title={t('wishlist')}
                aria-label={t('wishlist')}
              >
                <Heart className="w-[18px] h-[18px]" />
                {wishlist.length > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-4 h-4 px-1 rounded-full bg-[#D99B35] text-white text-[10px] font-bold flex items-center justify-center leading-none">
                    {wishlist.length}
                  </span>
                )}
              </Link>

              {/* Customer Account / Login Icon */}
              <Link
                to="/account"
                className="relative hidden sm:inline-flex items-center justify-center w-10 h-10 rounded-full border border-[#173F2A]/15 bg-white hover:bg-[#F3F5F4] text-[#173F2A] transition-colors"
                title={currentUser ? currentUser.name : t('login')}
                aria-label={currentUser ? currentUser.name : t('login')}
              >
                <User className="w-[18px] h-[18px]" strokeWidth={2} />
                {currentUser && (
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-emerald-600" />
                )}
              </Link>

              {/* Cart Icon */}
              <Link
                ref={cartBtnRef}
                to="/cart"
                className="relative inline-flex items-center justify-center w-10 h-10 rounded-full bg-[#173F2A] text-white hover:bg-[#1F5638] transition-colors shadow-xs active:scale-90"
                title={t('cart')}
                aria-label={t('cart')}
              >
                <ShoppingCart className="w-[18px] h-[18px]" />
                {cartDetails.itemCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-4 h-4 px-1 rounded-full bg-[#D99B35] text-[#0B1F15] text-[10px] font-extrabold flex items-center justify-center leading-none">
                    {cartDetails.itemCount}
                  </span>
                )}
              </Link>

              {/* Mobile / Tablet Menu Button */}
              <button
                type="button"
                onClick={() => setMobileMenuOpen((v) => !v)}
                className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-full border border-[#173F2A]/15 bg-white text-[#173F2A]"
                aria-label="Toggle Menu"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {/* Always-Visible Mobile Search Bar (Amazon.in-style) */}
          <form onSubmit={handleSearch} className="md:hidden pb-2.5">
            <div className="relative">
              <Search className="w-4 h-4 text-[#6B7D72] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t('searchPlaceholder')}
                aria-label={t('searchPlaceholder')}
                className="w-full h-10 pl-10 pr-4 rounded-full bg-[#F3F5F4] border border-[#173F2A]/12 text-base text-[#25332B] placeholder:text-[#7A8B81] focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#173F2A]/20"
              />
            </div>
          </form>
        </div>

        {/* Mobile / Tablet Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-[#173F2A]/10 bg-white px-4 py-4 space-y-3">
            <div className="grid grid-cols-2 gap-2">
              {navItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    `px-3 py-2.5 rounded-xl text-sm font-semibold ${
                      isActive ? 'bg-[#173F2A] text-white' : 'bg-[#F5F3E9] text-[#25332B]'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
              <Link
                to="/account"
                onClick={() => setMobileMenuOpen(false)}
                className="col-span-2 flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-[#EEF5F0] text-[#173F2A] text-sm font-bold"
              >
                <User className="w-4 h-4" strokeWidth={2} />
                {currentUser ? currentUser.name : t('login')}
              </Link>
            </div>
          </div>
        )}
        {/* Scroll Progress Hairline Bar */}
        <div
          ref={progressRef}
          aria-hidden="true"
          className="h-[2px] w-full origin-left scale-x-0 bg-gradient-to-r from-[#173F2A] via-[#2E754D] to-[#D99B35]"
        />
      </header>

      {/* Page Content */}
      <main ref={mainRef} className="flex-1">
        <Outlet />
      </main>

      {/* Footer */}
      {!hideFooter && (
        <footer className="bg-[#173F2A] text-[#F5F3E9] mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          <div>
            <div className="flex items-center gap-2.5 mb-3">
              <div className="w-9 h-9 rounded-xl bg-[#D99B35] text-[#173F2A] flex items-center justify-center">
                <Sprout className="w-5 h-5" />
              </div>
              <span className="text-lg font-extrabold text-white">{settings.shopName}</span>
            </div>
            <p className="text-sm text-[#D5E6DB] leading-relaxed">
              Serving Maharashtra’s progressive farmers since 2008 with 100% genuine fertilizers, crop protection medicines, and certified seeds.
            </p>
            <div className="mt-4 flex items-center gap-2 text-xs text-[#FAE9C6]">
              <ShieldCheck className="w-4 h-4 text-[#D99B35]" />
              <span>Authorized Dealer: Mahadhan, Bayer, Syngenta, IFFCO</span>
            </div>
          </div>

          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-[#D99B35] mb-4">
              {t('shopByCategory')}
            </h4>
            <ul className="space-y-2.5 text-sm text-[#D5E6DB]">
              <li><Link to="/category/fertilizers" className="hover:text-white transition-colors">{t('catFertilizers')}</Link></li>
              <li><Link to="/category/medicines" className="hover:text-white transition-colors">{t('catMedicines')}</Link></li>
              <li><Link to="/category/seeds" className="hover:text-white transition-colors">{t('catSeeds')}</Link></li>
              <li><Link to="/products" className="hover:text-white transition-colors">{t('navProducts')}</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-[#D99B35] mb-4">
              Quick Links
            </h4>
            <ul className="space-y-2.5 text-sm text-[#D5E6DB]">
              {currentUser ? (
                <li><Link to="/orders" className="hover:text-white transition-colors">{t('navOrders')}</Link></li>
              ) : (
                <li><Link to="/account" className="hover:text-white transition-colors">{t('login')}</Link></li>
              )}
              <li><Link to="/about" className="hover:text-white transition-colors">{t('navAbout')}</Link></li>
              <li><Link to="/contact" className="hover:text-white transition-colors">{t('navContact')}</Link></li>
              <li><Link to="/privacy-policy" className="hover:text-white transition-colors">Privacy Policy</Link></li>
              <li><Link to="/terms" className="hover:text-white transition-colors">Terms & Conditions</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-[#D99B35] mb-4">
              {t('navContact')}
            </h4>
            <ul className="space-y-3 text-sm text-[#D5E6DB]">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#D99B35] shrink-0 mt-0.5" />
                <span>{settings.address}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#D99B35] shrink-0" />
                <span>{settings.phone}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#D99B35] shrink-0" />
                <span>{settings.email}</span>
              </li>
              <li className="flex items-center gap-2.5 text-xs text-[#FAE9C6]">
                <PackageCheck className="w-4 h-4 text-[#D99B35] shrink-0" />
                <span>{settings.businessHours}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-white/10 py-4 px-4 text-center text-xs text-[#ABD0B9]">
          © {new Date().getFullYear()} {settings.shopName}. All rights reserved. • Frontend Demo Prototype (LocalStorage Persistence)
        </div>
        </footer>
      )}

      {/* Floating WhatsApp Agronomy Expert Button */}
      <a
        href={`https://wa.me/${settings.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(
          `Namaste ${settings.shopName}, I need crop advisory / product information.`
        )}`}
        target="_blank"
        rel="noreferrer"
        className={`fixed ${
          hasMobileStickyAction
            ? 'bottom-[calc(136px+env(safe-area-inset-bottom))]'
            : 'bottom-[calc(76px+env(safe-area-inset-bottom))]'
        } md:bottom-5 right-3.5 md:right-5 z-40 inline-flex items-center gap-2 p-3 md:px-4 md:py-3 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-lg transition-transform hover:scale-105`}
        title="Chat on WhatsApp"
        aria-label="Chat on WhatsApp"
      >
        <MessageCircle className="w-5 h-5 md:w-4 md:h-4" />
        <span className="hidden md:inline">WhatsApp Expert</span>
      </a>

      {/* Sticky Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Mobile Navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-[#FCFCF8]/95 backdrop-blur-md border-t border-[#173F2A]/10 pb-[env(safe-area-inset-bottom)]"
      >
        <div className="grid grid-cols-5 h-[68px]">
          {mobileTabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <NavLink
                key={tab.to}
                to={tab.to}
                end={tab.end}
                className={({ isActive }) =>
                  `relative flex flex-col items-center justify-center gap-1.5 text-[11px] transition-colors active:scale-95 ${
                    isActive ? 'text-[#173F2A] font-bold' : 'text-[#6B7D72] font-medium'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span className="relative">
                      <Icon className="w-[22px] h-[22px]" strokeWidth={isActive ? 2.2 : 1.75} />
                      {tab.badge > 0 && (
                        <span
                          ref={tab.to === '/cart' ? mobileCartBadgeRef : undefined}
                          className="absolute -top-1.5 -right-2.5 min-w-[16px] h-[16px] px-1 rounded-full bg-[#D99B35] text-[#0B1F15] text-[9px] font-extrabold flex items-center justify-center leading-none"
                        >
                          {tab.badge}
                        </span>
                      )}
                    </span>
                    <span className="leading-none truncate max-w-full px-1">{tab.label}</span>
                  </>
                )}
              </NavLink>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
