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
  ChevronRight,
  Sprout,
  Award,
  Leaf,
  FlaskConical,
  LayoutGrid,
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
  const [footerCatOpen, setFooterCatOpen] = useState(true);
  const [footerLinksOpen, setFooterLinksOpen] = useState(true);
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
      if (e.key === 'Escape') {
        setLangMenuOpen(false);
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  // Lock background scroll while full-screen mobile menu is open
  useEffect(() => {
    if (!mobileMenuOpen) {
      document.body.style.overflow = '';
      return undefined;
    }
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [mobileMenuOpen]);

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
    { to: '/contact', label: 'Contact', icon: Phone },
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
                    `px-3 xl:px-4 py-1.5 rounded-full text-[13px] whitespace-nowrap transition-all ${isActive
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
                        className={`w-full text-left px-3.5 py-2 text-xs font-semibold flex items-center justify-between transition-colors ${language === lang.code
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

        {/* Scroll Progress Hairline Bar */}
        <div
          ref={progressRef}
          aria-hidden="true"
          className="h-[2px] w-full origin-left scale-x-0 bg-gradient-to-r from-[#173F2A] via-[#2E754D] to-[#D99B35]"
        />
      </header>

      {/* Full-Screen Mobile / Tablet Navigation Menu (outside <header> so backdrop-blur doesn't clip fixed inset-0) */}
      {mobileMenuOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Mobile Menu"
          className="fixed inset-0 z-50 lg:hidden bg-[#FCFCF8] flex flex-col"
        >
          {/* Drawer Header */}
          <div className="h-[72px] shrink-0 px-4 sm:px-6 flex items-center justify-between border-b border-[#173F2A]/10 bg-white">
            <Link
              to="/"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center"
              aria-label={settings.shopName}
            >
              <img
                src={advikLogo}
                alt={settings.shopName}
                className="h-11 w-auto object-contain select-none"
              />
            </Link>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Close Menu"
              className="inline-flex items-center justify-center w-10 h-10 rounded-full border border-[#173F2A]/15 bg-[#F3F5F4] text-[#173F2A] active:scale-95 transition-transform"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Vertical Navigation List */}
          <nav className="flex-1 overflow-y-auto px-5 py-4">
            <ul className="divide-y divide-[#173F2A]/10">
              {[
                ...navItems,
                ...(currentUser ? [{ to: '/orders', label: t('navOrders') }] : []),
              ].map((item) => (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    end={item.to === '/'}
                    onClick={() => setMobileMenuOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center justify-between py-4 text-lg transition-colors ${
                        isActive
                          ? 'text-[#173F2A] font-extrabold'
                          : 'text-[#25332B] font-semibold hover:text-[#173F2A]'
                      }`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <span className="flex items-center gap-3">
                          {isActive && (
                            <span className="w-1.5 h-1.5 rounded-full bg-[#D99B35]" />
                          )}
                          <span>{item.label}</span>
                        </span>
                        <ChevronRight className="w-5 h-5 text-[#6B7D72]" />
                      </>
                    )}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>

          {/* Bottom Actions */}
          <div className="shrink-0 px-5 pt-4 pb-[calc(24px+env(safe-area-inset-bottom))] border-t border-[#173F2A]/10 bg-white space-y-3">
            <Link
              to="/account"
              onClick={() => setMobileMenuOpen(false)}
              className="w-full flex items-center justify-center gap-2 py-3.5 rounded-full bg-[#173F2A] hover:bg-[#1F5638] text-white text-sm font-bold transition-colors active:scale-[0.98]"
            >
              <User className="w-4 h-4" strokeWidth={2} />
              <span>{currentUser ? currentUser.name : t('login')}</span>
            </Link>
            <div className="flex items-center justify-center gap-4 text-xs text-[#4A5B51]">
              <a
                href={`tel:${settings.phone.replace(/\s+/g, '')}`}
                className="inline-flex items-center gap-1.5 font-semibold"
              >
                <Phone className="w-3.5 h-3.5 text-[#D99B35]" />
                {settings.phone}
              </a>
              <span className="text-[#173F2A]/20">•</span>
              <a
                href={`https://wa.me/${settings.whatsapp.replace(/\D/g, '')}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 font-semibold text-emerald-700"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                WhatsApp
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Page Content */}
      <main ref={mainRef} className="flex-1">
        <Outlet />
      </main>

      {/* Footer */}
      {!hideFooter && (
        <footer
          className="relative overflow-hidden text-[#F5F3E9] mt-16 border-t border-white/10"
          style={{ background: 'linear-gradient(180deg, #173F2A 0%, #0D2719 100%)' }}
        >
          {/* Subtle Botanical Watermark Glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 top-10 w-80 h-80 rounded-full blur-3xl"
            style={{ background: 'rgba(217, 155, 53, 0.08)' }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -left-24 bottom-12 w-72 h-72 rounded-full blur-3xl"
            style={{ background: 'rgba(46, 117, 77, 0.16)' }}
          />

          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-6 sm:pt-12 sm:pb-8 space-y-6 sm:space-y-8">
            {/* Top Grid: Brand Card + Links + Contact Card */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
              {/* Brand Identity Glass Card */}
              <div className="lg:col-span-4 rounded-2xl border border-white/15 bg-white/5 backdrop-blur-sm p-5 shadow-lg">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-[#0B1F15] border border-white/10 p-1 flex items-center justify-center shrink-0 overflow-hidden">
                    <img
                      src={advikLogo}
                      alt={settings.shopName}
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <span className="text-lg sm:text-xl font-extrabold text-white leading-tight">
                    {settings.shopName}
                  </span>
                </div>
                <p className="mt-3.5 text-[13px] text-[#D5E6DB] leading-relaxed">
                  Serving Maharashtra’s progressive farmers since 2008 with 100% genuine fertilizers, crop protection medicines, and certified seeds.
                </p>
                <div className="mt-4 inline-flex items-center gap-1.5 rounded-xl border border-[#D99B35]/30 bg-white/10 px-3 py-1.5 text-[11px] font-semibold text-[#FAE9C6]">
                  <Award className="w-3.5 h-3.5 text-[#D99B35] shrink-0" />
                  <span>Authorized & Trusted Since 2008</span>
                </div>
              </div>

              {/* Authorized Dealer Pills (mobile sits right under brand card) */}
              <div className="lg:hidden">
                <h4 className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#D99B35] mb-3">
                  Authorized Dealer
                </h4>
                <div className="flex items-center gap-2.5 overflow-x-auto pb-1 scrollbar-thin">
                  {[
                    { name: 'Mahadhan', badge: 'M', color: '#D99B35' },
                    { name: 'Bayer', badge: 'B', color: '#15803D' },
                    { name: 'Syngenta', badge: 'S', color: '#0369A1' },
                    { name: 'IFFCO', badge: 'I', color: '#166534' },
                    { name: 'FMC', badge: 'F', color: '#B91C1C' },
                    { name: 'Coromandel', badge: 'C', color: '#92400E' },
                  ].map((brand) => (
                    <span
                      key={brand.name}
                      className="inline-flex items-center gap-2 rounded-full border border-[#D99B35]/40 bg-white/5 px-3 py-1.5 text-xs font-semibold text-white whitespace-nowrap shrink-0"
                    >
                      <span
                        className="w-5 h-5 rounded-full bg-white text-[10px] font-extrabold flex items-center justify-center shrink-0"
                        style={{ color: brand.color }}
                      >
                        {brand.badge}
                      </span>
                      {brand.name}
                    </span>
                  ))}
                </div>
              </div>

              {/* Shop by Category & Quick Links */}
              <div className="lg:col-span-4 grid grid-cols-2 gap-5 sm:gap-6">
                <div>
                  <button
                    type="button"
                    onClick={() => setFooterCatOpen((v) => !v)}
                    className="w-full flex items-center justify-between text-[11px] sm:text-xs font-bold uppercase tracking-[0.12em] text-[#D99B35] pb-2.5 border-b border-white/10"
                  >
                    <span>{t('shopByCategory')}</span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 transition-transform sm:hidden ${footerCatOpen ? 'rotate-180' : ''
                        }`}
                    />
                  </button>
                  <ul
                    className={`mt-3 space-y-2.5 text-[13px] text-[#E4EFE8] ${footerCatOpen ? 'block' : 'hidden sm:block'
                      }`}
                  >
                    <li>
                      <Link to="/category/fertilizers" className="inline-flex items-center gap-2 hover:text-[#FAE9C6] transition-colors">
                        <Leaf className="w-3.5 h-3.5 text-[#D99B35] shrink-0" />
                        <span>{t('catFertilizers')}</span>
                      </Link>
                    </li>
                    <li>
                      <Link to="/category/medicines" className="inline-flex items-center gap-2 hover:text-[#FAE9C6] transition-colors">
                        <FlaskConical className="w-3.5 h-3.5 text-[#D99B35] shrink-0" />
                        <span>{t('catMedicines')}</span>
                      </Link>
                    </li>
                    <li>
                      <Link to="/category/seeds" className="inline-flex items-center gap-2 hover:text-[#FAE9C6] transition-colors">
                        <Sprout className="w-3.5 h-3.5 text-[#D99B35] shrink-0" />
                        <span>{t('catSeeds')}</span>
                      </Link>
                    </li>
                    <li>
                      <Link to="/products" className="inline-flex items-center gap-2 hover:text-[#FAE9C6] transition-colors">
                        <LayoutGrid className="w-3.5 h-3.5 text-[#D99B35] shrink-0" />
                        <span>{t('navProducts')}</span>
                      </Link>
                    </li>
                  </ul>
                </div>

                <div>
                  <button
                    type="button"
                    onClick={() => setFooterLinksOpen((v) => !v)}
                    className="w-full flex items-center justify-between text-[11px] sm:text-xs font-bold uppercase tracking-[0.12em] text-[#D99B35] pb-2.5 border-b border-white/10"
                  >
                    <span>Quick Links</span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 transition-transform sm:hidden ${footerLinksOpen ? 'rotate-180' : ''
                        }`}
                    />
                  </button>
                  <ul
                    className={`mt-3 space-y-2.5 text-[13px] text-[#E4EFE8] ${footerLinksOpen ? 'block' : 'hidden sm:block'
                      }`}
                  >
                    <li className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#D99B35] shrink-0" />
                      {currentUser ? (
                        <Link to="/orders" className="hover:text-[#FAE9C6] transition-colors">
                          {t('navOrders')}
                        </Link>
                      ) : (
                        <Link to="/account" className="hover:text-[#FAE9C6] transition-colors">
                          {t('login')}
                        </Link>
                      )}
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#D99B35] shrink-0" />
                      <Link to="/about" className="hover:text-[#FAE9C6] transition-colors">
                        {t('navAbout')}
                      </Link>
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#D99B35] shrink-0" />
                      <Link to="/contact" className="hover:text-[#FAE9C6] transition-colors">
                        Contact Us
                      </Link>
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#D99B35] shrink-0" />
                      <Link to="/privacy-policy" className="hover:text-[#FAE9C6] transition-colors">
                        Privacy Policy
                      </Link>
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#D99B35] shrink-0" />
                      <Link to="/terms" className="hover:text-[#FAE9C6] transition-colors">
                        Terms & Conditions
                      </Link>
                    </li>
                  </ul>
                </div>
              </div>

              {/* Contact Us Glass Card */}
              <div className="lg:col-span-4">
                <h4 className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.14em] text-[#D99B35] mb-3">
                  Contact Us
                </h4>
                <div className="rounded-2xl border border-white/15 bg-white/5 backdrop-blur-sm p-4 space-y-3 text-[13px] text-[#E4EFE8]">
                  <div className="flex items-start gap-2.5">
                    <MapPin className="w-4 h-4 text-[#D99B35] shrink-0 mt-0.5" />
                    <div className="leading-snug">
                      <span>{settings.address}</span>{' '}
                      <a
                        href="https://www.google.com/maps/dir/?api=1&destination=20.0797,74.1071"
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 ml-1 mt-1 rounded-full border border-[#D99B35]/40 bg-[#D99B35]/20 hover:bg-[#D99B35]/30 px-2.5 py-0.5 text-[11px] font-semibold text-[#FAE9C6] transition-colors"
                      >
                        <MapPin className="w-3 h-3 text-[#D99B35]" />
                        View on Map
                      </a>
                    </div>
                  </div>
                  <a
                    href={`tel:${settings.phone.replace(/\s+/g, '')}`}
                    className="flex items-center gap-2.5 hover:text-[#FAE9C6] transition-colors"
                  >
                    <Phone className="w-4 h-4 text-[#D99B35] shrink-0" />
                    <span>{settings.phone}</span>
                  </a>
                  <a
                    href={`mailto:${settings.email}`}
                    className="flex items-center gap-2.5 hover:text-[#FAE9C6] transition-colors break-all"
                  >
                    <Mail className="w-4 h-4 text-[#D99B35] shrink-0" />
                    <span>{settings.email}</span>
                  </a>
                </div>
              </div>
            </div>

            {/* Authorized Dealer Row (Desktop — Center Aligned) */}
            <div className="hidden lg:flex flex-col items-center justify-center gap-3 border-t border-white/10 pt-5 text-center">
              <h4 className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#D99B35]">
                Authorized Dealer
              </h4>
              <div className="flex flex-wrap items-center justify-center gap-2.5">
                {[
                  { name: 'Mahadhan', badge: 'M', color: '#D99B35' },
                  { name: 'Bayer', badge: 'B', color: '#15803D' },
                  { name: 'Syngenta', badge: 'S', color: '#0369A1' },
                  { name: 'IFFCO', badge: 'I', color: '#166534' },
                  { name: 'FMC', badge: 'F', color: '#B91C1C' },
                  { name: 'Coromandel', badge: 'C', color: '#92400E' },
                ].map((brand) => (
                  <span
                    key={brand.name}
                    className="inline-flex items-center gap-2 rounded-full border border-[#D99B35]/35 bg-white/5 px-3 py-1 text-xs font-semibold text-white"
                  >
                    <span
                      className="w-5 h-5 rounded-full bg-white text-[10px] font-extrabold flex items-center justify-center shrink-0"
                      style={{ color: brand.color }}
                    >
                      {brand.badge}
                    </span>
                    {brand.name}
                  </span>
                ))}
              </div>
            </div>

            {/* Social Links & Secure Payments */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center border-t border-white/10 pt-5">
              {/* Connect With Us */}
              <div className="md:col-span-4">
                <h4 className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#D99B35] mb-3">
                  Connect With Us
                </h4>
                <div className="flex items-center gap-2.5">
                  <a
                    href={`https://wa.me/${settings.whatsapp.replace(/\D/g, '')}`}
                    target="_blank"
                    rel="noreferrer"
                    aria-label="WhatsApp"
                    className="w-9 h-9 rounded-full border border-[#D99B35]/40 bg-white/5 hover:bg-[#D99B35] text-[#D99B35] hover:text-[#0B1F15] flex items-center justify-center transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" />
                  </a>
                  <a
                    href="https://facebook.com"
                    target="_blank"
                    rel="noreferrer"
                    aria-label="Facebook"
                    className="w-9 h-9 rounded-full border border-[#D99B35]/40 bg-white/5 hover:bg-[#D99B35] text-[#D99B35] hover:text-[#0B1F15] flex items-center justify-center transition-colors"
                  >
                    <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
                      <path d="M13.5 21v-8h2.7l.4-3.1h-3.1V7.9c0-.9.3-1.5 1.5-1.5h1.7V3.6c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3v2.1H7.3V13H10v8h3.5Z" />
                    </svg>
                  </a>
                  <a
                    href="https://youtube.com"
                    target="_blank"
                    rel="noreferrer"
                    aria-label="YouTube"
                    className="w-9 h-9 rounded-full border border-[#D99B35]/40 bg-white/5 hover:bg-[#D99B35] text-[#D99B35] hover:text-[#0B1F15] flex items-center justify-center transition-colors"
                  >
                    <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
                      <path d="M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4a2.5 2.5 0 0 0-1.8 1.8A26 26 0 0 0 2 12a26 26 0 0 0 .4 4.8 2.5 2.5 0 0 0 1.8 1.8c1.6.4 7.8.4 7.8.4s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8A26 26 0 0 0 22 12a26 26 0 0 0-.4-4.8ZM10 15V9l5.2 3L10 15Z" />
                    </svg>
                  </a>
                  <a
                    href="https://instagram.com"
                    target="_blank"
                    rel="noreferrer"
                    aria-label="Instagram"
                    className="w-9 h-9 rounded-full border border-[#D99B35]/40 bg-white/5 hover:bg-[#D99B35] text-[#D99B35] hover:text-[#0B1F15] flex items-center justify-center transition-colors"
                  >
                    <svg viewBox="0 0 24 24" className="w-4 h-4 fill-none stroke-current" strokeWidth="2" aria-hidden="true">
                      <rect x="3" y="3" width="18" height="18" rx="5" />
                      <circle cx="12" cy="12" r="4" />
                      <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" stroke="none" />
                    </svg>
                  </a>
                </div>
              </div>

              {/* Secure Payments (Right Aligned on Desktop) */}
              <div className="md:col-span-8 md:flex md:flex-col md:items-end">
                <h4 className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#D99B35] mb-3 md:text-right">
                  Secure Payments
                </h4>
                <div className="flex flex-wrap items-center md:justify-end gap-2">
                  <span className="rounded-lg border border-white/15 bg-white/10 px-2.5 py-1.5 text-[11px] font-extrabold italic tracking-wide text-white">
                    UPI
                  </span>
                  <span className="rounded-lg border border-white/15 bg-white/10 px-2.5 py-1.5 text-[11px] font-bold italic text-white">
                    RuPay
                  </span>
                  <span className="rounded-lg border border-white/15 bg-white/10 px-2.5 py-1.5 text-[11px] font-extrabold tracking-wider text-white">
                    VISA
                  </span>
                  <span className="inline-flex items-center rounded-lg border border-white/15 bg-white/10 px-2.5 py-1.5" aria-label="Mastercard">
                    <span className="w-3.5 h-3.5 rounded-full bg-red-500/90" />
                    <span className="w-3.5 h-3.5 -ml-1.5 rounded-full bg-amber-400/90" />
                  </span>
                  <span className="rounded-lg border border-white/15 bg-white/10 px-2.5 py-1 text-[10px] leading-tight font-semibold text-[#E4EFE8] text-center">
                    Cash on<br />Delivery
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#D99B35]/30 bg-white/5 px-3 py-1.5 text-[11px] font-semibold text-[#D5E6DB]">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#D99B35] shrink-0" />
                    100% Safe & Secure Checkout
                  </span>
                </div>
              </div>
            </div>

            {/* Krushi AI Prompt Pill */}
            <div className="pt-1 flex justify-center">
              <Link
                to="/advisory"
                className="inline-flex items-center gap-2 rounded-full border border-[#D99B35]/50 bg-[#0B1F15]/60 hover:bg-[#0B1F15] px-4 py-2 text-xs font-medium text-[#FAE9C6] shadow-md transition-colors"
              >
                <MessageCircle className="w-3.5 h-3.5 text-[#D99B35] shrink-0" />
                <span className="font-bold text-white">Krushi AI</span>
                <span className="text-[#D99B35]">•</span>
                <span className="text-[#D5E6DB]">Ask about farming, crops & fertilizers</span>
              </Link>
            </div>

            {/* Bottom Copyright */}
            <div className="border-t border-white/10 pt-4 text-center text-[11px] text-[#ABD0B9]">
              © {new Date().getFullYear()} {settings.shopName}. All rights reserved.
            </div>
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
        className={`fixed ${hasMobileStickyAction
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
                  `relative flex flex-col items-center justify-center gap-1.5 text-[11px] transition-colors active:scale-95 ${isActive ? 'text-[#173F2A] font-bold' : 'text-[#6B7D72] font-medium'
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
