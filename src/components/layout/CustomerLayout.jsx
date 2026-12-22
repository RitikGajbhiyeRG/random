import React, { useState, useRef, useEffect } from 'react';
import { Link, NavLink, Outlet, useNavigate, useLocation } from 'react-router-dom';
import {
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
import { KrushiChatbot } from '../ui/KrushiChatbot';
import { SmartSearchBar } from '../ui/SmartSearchBar';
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
  const { pathname, search } = useLocation();

  useEffect(() => {
    if (pathname === '/products') {
      const q = new URLSearchParams(search).get('q') || '';
      setSearchQuery(q);
    }
  }, [pathname, search]);
  const hasMobileStickyAction =
    pathname.startsWith('/product/') || (pathname === '/cart' && cartDetails.items.length > 0);
  const hideFooter = pathname !== '/';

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

  const handleSearchSubmit = (q) => {
    const clean = (q || '').trim();
    navigate(clean ? `/products?q=${encodeURIComponent(clean)}` : '/products');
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
    { to: '/', label: t('navHome'), icon: Home, end: true },
    { to: '/products', label: language === 'mr' ? 'खरेदी' : language === 'hi' ? 'दुकान' : 'Shop', icon: Store },
    { to: '/advisory', label: language === 'mr' ? 'कृषी डॉ.' : language === 'hi' ? 'कृषि डॉ.' : 'Krushi Dr', icon: Sprout },
    currentUser
      ? { to: '/orders', label: language === 'mr' ? 'ऑर्डर्स' : language === 'hi' ? 'ऑर्डर' : 'Orders', icon: ClipboardList }
      : { to: '/account', label: t('login'), icon: User },
    { to: '/contact', label: t('navContact'), icon: Phone },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#EAF1E6] text-[#25332B] pb-[calc(68px+env(safe-area-inset-bottom))] md:pb-0">
      {/* Optional Admin-Controlled Notice Banner */}
      {settings.noticeEnabled && settings.noticeBanner && (
        <div className="bg-[#173F2A] text-[#FAE9C6] text-[11px] sm:text-xs font-semibold text-center px-4 py-1.5">
          {settings.noticeBanner}
        </div>
      )}

      {/* Main Sticky Header */}
      <header className="sticky top-0 z-40 bg-[#F4F8F0]/95 backdrop-blur-md border-b border-[#173F2A]/15 shadow-sm">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="h-[72px] flex items-center justify-between gap-4">
            {/* Left Group: Logo + Navigation Menu */}
            <div className="flex items-center gap-4 xl:gap-6 min-w-0">
              {/* Logo */}
              <Link
                to="/"
                className="shrink-0 flex items-center"
                aria-label={settings.shopName}
              >
                <img
                  src={advikLogo}
                  alt={settings.shopName}
                  className="h-12 sm:h-[52px] xl:h-[58px] w-auto object-contain select-none"
                />
              </Link>

              {/* Left-Aligned Pill Navigation (Desktop) */}
              <nav
                aria-label="Primary Navigation"
                className="hidden lg:flex items-center h-10 bg-[#DFE9DA] border border-[#173F2A]/15 rounded-full p-1 gap-0.5 shrink-0"
              >
                {navItems.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.to === '/'}
                    className={({ isActive }) =>
                      `h-8 inline-flex items-center px-3 xl:px-3.5 2xl:px-4 rounded-full text-[13px] leading-none whitespace-nowrap transition-all ${isActive
                        ? 'bg-[#173F2A] text-[#FAE9C6] font-semibold shadow-sm'
                        : 'text-[#2E4337] hover:text-[#173F2A] hover:bg-white/60 font-medium'
                      }`
                    }
                  >
                    {item.label}
                  </NavLink>
                ))}
              </nav>
            </div>

            {/* Right Utility Actions (uniform 40px height) */}
            <div className="flex items-center justify-end gap-2 shrink-0 ml-auto">
              {/* Compact Pill Search with Autocomplete */}
              <SmartSearchBar
                variant="header-desktop"
                value={searchQuery}
                onChange={setSearchQuery}
                onSubmitSearch={handleSearchSubmit}
                placeholder={t('searchShort')}
              />

              {/* Language Switcher Dropdown */}
              <div className="relative" ref={langMenuRef}>
                <button
                  type="button"
                  onClick={() => setLangMenuOpen((v) => !v)}
                  className="h-10 px-2.5 rounded-full border border-[#173F2A]/15 bg-[#FAFBF6] hover:bg-[#DFE9DA] text-[#173F2A] inline-flex items-center gap-1 text-xs font-semibold transition-colors"
                  aria-label="Select Language"
                  aria-expanded={langMenuOpen}
                >
                  <Globe className="w-3.5 h-3.5 shrink-0" />
                  <span>{language.toUpperCase()}</span>
                  <ChevronDown className="w-3 h-3 text-[#6B7D72] shrink-0" />
                </button>
                {langMenuOpen && (
                  <div className="absolute right-0 mt-2 w-32 rounded-2xl bg-white border border-[#173F2A]/15 shadow-card-hover py-1.5 z-50">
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

              {/* Wishlist Icon (only when signed in) */}
              {currentUser && (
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
              )}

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

          {/* Always-Visible Mobile Search Bar with Autocomplete */}
          <SmartSearchBar
            variant="header-mobile"
            value={searchQuery}
            onChange={setSearchQuery}
            onSubmitSearch={handleSearchSubmit}
            placeholder={t('searchPlaceholder')}
          />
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
                      `flex items-center justify-between py-4 text-lg transition-colors ${isActive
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
                <span>Pravin Nanhore • {settings.phone}</span>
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
                  <div className="h-12 rounded-xl bg-white px-2.5 py-1 flex items-center justify-center shrink-0 shadow-sm">
                    <img
                      src={advikLogo}
                      alt={settings.shopName}
                      className="h-9 w-auto object-contain select-none"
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
                    <span>{language === 'mr' ? 'महत्त्वाच्या लिंक्स' : language === 'hi' ? 'त्वरित लिंक' : 'Quick Links'}</span>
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
                        {t('navContact')}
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
                    <li className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#D99B35] shrink-0" />
                      <Link to="/shipping-policy" className="hover:text-[#FAE9C6] transition-colors">
                        Shipping & Delivery
                      </Link>
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#D99B35] shrink-0" />
                      <Link to="/refund-policy" className="hover:text-[#FAE9C6] transition-colors">
                        Return & Refund
                      </Link>
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#D99B35] shrink-0" />
                      <Link to="/faq" className="hover:text-[#FAE9C6] transition-colors">
                        FAQ
                      </Link>
                    </li>
                  </ul>
                </div>
              </div>

              {/* Contact Us Glass Card */}
              <div className="lg:col-span-4">
                <h4 className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.14em] text-[#D99B35] mb-3">
                  {t('navContact')}
                </h4>
                <div className="rounded-2xl border border-white/15 bg-white/5 backdrop-blur-sm p-4 space-y-3 text-[13px] text-[#E4EFE8]">
                  <a
                    href="https://www.google.com/maps/search/?api=1&query=20.0797,74.1071"
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-start gap-2.5 leading-snug hover:text-[#FAE9C6] underline-offset-4 hover:underline transition-colors"
                    title="Open location in Google Maps"
                  >
                    <MapPin className="w-4 h-4 text-[#D99B35] shrink-0 mt-0.5" />
                    <span>{settings.address}</span>
                  </a>
                  <a
                    href={`tel:${settings.phone.replace(/\s+/g, '')}`}
                    className="flex items-center gap-2.5 hover:text-[#FAE9C6] transition-colors"
                  >
                    <Phone className="w-4 h-4 text-[#D99B35] shrink-0" />
                    <span>Pravin Nanhore • {settings.phone}</span>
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
                </div>
              </div>
            </div>

            {/* Bottom Copyright */}
            <div className="border-t border-white/10 pt-4 text-center text-[11px] text-[#ABD0B9]">
              © {new Date().getFullYear()} {settings.shopName}. All rights reserved.
            </div>
          </div>
        </footer>
      )}

      {/* Floating Krushi AI Chatbot (WhatsApp icon sits inside above its input bar) */}
      <KrushiChatbot hasMobileStickyAction={hasMobileStickyAction} />

      {/* Sticky Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Mobile Navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-[#F3F7EF]/95 backdrop-blur-md border-t border-[#173F2A]/15 pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_18px_-8px_rgba(23,63,42,0.16)]"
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
