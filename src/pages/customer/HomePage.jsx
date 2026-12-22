import React, { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ShieldCheck,
  Truck,
  Award,
  Sprout,
  MapPin,
  Phone,
  Star,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useLanguage } from '../../context/LanguageContext';
import { ProductCard } from '../../components/ui/ProductCard';
import { ImageWithFallback } from '../../components/ui/ImageWithFallback';
import { isStorefrontVisible } from '../../utils/complianceAndTax';
import heroBannerImg from '../../assets/hero-banner.jpg';
import catFertilizersImg from '../../assets/cat-fertilizers.jpg';
import catMedicinesImg from '../../assets/cat-medicines.jpg';
import catSeedsImg from '../../assets/cat-seeds.jpg';
import { gsap, useGsapReveal, prefersReducedMotion } from '../../utils/gsap';

const CATEGORY_IMAGES = {
  fertilizers: catFertilizersImg,
  medicines: catMedicinesImg,
  seeds: catSeedsImg,
};

const TESTIMONIALS = [
  {
    name: 'Balasaheb More',
    location: 'Niphad, Nashik',
    crop: 'Onion & Grapes (14 Acres)',
    quote:
      'I have been buying Mahadhan NPK and Bayer medicines from Advik Krushi Kendra for 7 years. Always genuine batch numbers and honest agronomy advice.',
  },
  {
    name: 'Kalyani Jadhav',
    location: 'Baramati, Pune',
    crop: 'Tomato & Sugarcane (8 Acres)',
    quote:
      'Syngenta Abhinav seeds gave 95%+ germination in my plot. Doorstep delivery saved me an entire day during peak transplanting season.',
  },
  {
    name: 'Sanjay Deshmukh',
    location: 'Rahata, Ahilyanagar',
    crop: 'Cotton & Soybean (18 Acres)',
    quote:
      'Transparent pricing below MRP and clear dosage instructions in Marathi make ordering effortless for our entire farmer producer group.',
  },
];

export function HomePage() {
  const { products, categories, settings } = useApp();
  const { t, language, getLocalized } = useLanguage();
  const [activeShelf, setActiveShelf] = useState('featured');
  const pageRef = useRef(null);
  const heroRef = useRef(null);
  const heroImgRef = useRef(null);
  const shelfGridRef = useRef(null);
  const isFirstShelfRender = useRef(true);

  useGsapReveal(pageRef);

  // Hero entrance choreography + subtle scroll parallax
  useEffect(() => {
    if (!heroRef.current || prefersReducedMotion()) return undefined;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
      tl.fromTo(
        '[data-hero="eyebrow"]',
        { x: -16, opacity: 0 },
        { x: 0, opacity: 1, duration: 0.45, clearProps: 'transform,opacity' }
      )
        .fromTo(
          '[data-hero="title"]',
          { y: 24, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.6, clearProps: 'transform,opacity' },
          '-=0.25'
        )
        .fromTo(
          '[data-hero="subtitle"]',
          { y: 18, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.5, clearProps: 'transform,opacity' },
          '-=0.35'
        )
        .fromTo(
          '[data-hero="cta"]',
          { y: 16, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.45, stagger: 0.08, clearProps: 'transform,opacity' },
          '-=0.3'
        )
        .fromTo(
          '[data-hero="trust"]',
          { y: 12, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.45, clearProps: 'transform,opacity' },
          '-=0.25'
        );

      if (heroImgRef.current) {
        gsap.fromTo(
          heroImgRef.current,
          { scale: 1.06 },
          { scale: 1.0, duration: 1.0, ease: 'power2.out' }
        );
        gsap.fromTo(
          heroImgRef.current,
          { yPercent: -2 },
          {
            yPercent: 5,
            ease: 'none',
            scrollTrigger: {
              trigger: heroRef.current,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.6,
            },
          }
        );
      }
    }, heroRef);
    return () => ctx.revert();
  }, []);

  // Interactive product shelf tab switch animation
  useEffect(() => {
    if (isFirstShelfRender.current) {
      isFirstShelfRender.current = false;
      return;
    }
    if (!shelfGridRef.current || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '[data-shelf-card]',
        { y: 14, opacity: 0, scale: 0.97 },
        {
          y: 0,
          opacity: 1,
          scale: 1,
          duration: 0.36,
          stagger: 0.05,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        }
      );
    }, shelfGridRef);
    return () => ctx.revert();
  }, [activeShelf]);

  const visibleProducts = products.filter(isStorefrontVisible);
  const featuredOnly = visibleProducts.filter((p) => p.featured);
  const featuredProducts = [
    ...featuredOnly,
    ...visibleProducts.filter((p) => !p.featured),
  ].slice(0, 12);
  const bestOnly = visibleProducts.filter((p) => p.bestSeller);
  const bestSellers = [
    ...bestOnly,
    ...visibleProducts.filter((p) => !p.bestSeller),
  ].slice(0, 12);
  const newArrivals = [...visibleProducts]
    .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
    .slice(0, 12);
  const activePromo = (settings.promoBanners || []).find((b) => b.active);
  const shelfProducts =
    activeShelf === 'featured'
      ? featuredProducts
      : activeShelf === 'bestSellers'
      ? bestSellers
      : newArrivals;

  return (
    <div ref={pageRef} className="pb-10">
      {/* Hero Section — Contained Full-Background Banner Aligned with Page Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 sm:pt-6 pb-10 sm:pb-12">
        <div
          ref={heroRef}
          className="relative w-full min-h-[360px] sm:min-h-[420px] lg:min-h-[460px] flex items-center rounded-2xl sm:rounded-3xl bg-[#091D13] overflow-hidden shadow-card"
        >
          {/* Full-Width Background Photograph */}
          <img
            ref={heroImgRef}
            src={heroBannerImg}
            alt="Farmer hands cradling rich dark soil and a glistening three-leaf sprout over sunlit Maharashtra vineyards and Sahyadri hills"
            className="absolute inset-x-0 -top-[6%] w-full h-[112%] object-cover object-[72%_center] will-change-transform"
          />
          {/* Lighter, cleaner gradient scrims so the background photo stays vivid on mobile & desktop */}
          <div
            className="hidden sm:block absolute inset-0 pointer-events-none"
            style={{
              background:
                'linear-gradient(90deg, rgba(6,22,13,0.74) 0%, rgba(10,30,19,0.44) 44%, rgba(10,30,19,0.08) 72%, rgba(10,30,19,0) 100%)',
            }}
          />
          <div
            className="sm:hidden absolute inset-0 pointer-events-none"
            style={{
              background:
                'linear-gradient(105deg, rgba(6,22,13,0.62) 0%, rgba(6,22,13,0.28) 50%, rgba(6,22,13,0.04) 100%)',
            }}
          />
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                'linear-gradient(0deg, rgba(6,22,13,0.28) 0%, rgba(6,22,13,0) 34%)',
            }}
          />

          {/* Hero Foreground Content */}
          <div className="relative z-10 w-full px-6 sm:px-10 lg:px-14 py-9 sm:py-14">
            <div className="max-w-[600px]">
              <div
                data-hero="eyebrow"
                className="text-[#FAE9C6] text-[11px] sm:text-xs font-semibold uppercase tracking-[0.2em] mb-3.5 drop-shadow-sm"
              >
                {t('heroBadge')}
              </div>

              <h1
                data-hero="title"
                className="font-serif text-[40px] sm:text-5xl lg:text-[52px] font-semibold tracking-[-0.02em] leading-[1.06] sm:leading-[1.12] text-white drop-shadow-md"
              >
                {t('heroTitle')
                  .split(' ')
                  .map((word, idx, arr) => (
                    <span
                      key={`${word}-${idx}`}
                      className={`block sm:inline ${idx < arr.length - 1 ? 'sm:mr-3' : ''}`}
                    >
                      {word}
                    </span>
                  ))}
              </h1>

              <p
                data-hero="subtitle"
                className="mt-4 text-sm sm:text-base lg:text-[17px] text-[#F2F7F4] leading-relaxed max-w-[440px] drop-shadow-sm"
              >
                {t('heroSubtitle')}
              </p>

              <div className="mt-6 sm:mt-7">
                <Link
                  data-hero="cta"
                  to="/products"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#D99B35] hover:bg-[#EBB95A] text-[#0B1F15] font-bold text-sm transition-all shadow-lg hover:-translate-y-0.5 active:scale-[0.97]"
                >
                  {t('heroCtaPrimary')}
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>

              <div
                data-hero="trust"
                className="mt-6 flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-[11px] sm:text-xs font-medium text-[#F5F3E9] drop-shadow-sm"
              >
                <span className="inline-flex items-center gap-1 whitespace-nowrap">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#F4D490] shrink-0" />
                  {language === 'mr' ? 'अस्सल पॅक' : language === 'hi' ? 'असली पैक' : 'Genuine Packs'}
                </span>
                <span className="text-white/50">•</span>
                <span className="whitespace-nowrap">
                  {language === 'mr' ? '१८+ वर्षे' : language === 'hi' ? '18+ वर्ष' : '18+ Yrs'}
                </span>
                <span className="text-white/50">•</span>
                <span className="whitespace-nowrap">
                  {language === 'mr' ? '२४–४८ तास डिस्पॅच' : language === 'hi' ? '24–48 घंटे डिस्पैच' : '24–48h Dispatch'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Product Categories — Compact infinite slider */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12 sm:pb-14 overflow-x-clip">
        {activePromo && (
          <div className="mb-8 rounded-2xl bg-gradient-to-r from-[#173F2A] via-[#1E5136] to-[#173F2A] text-white px-5 py-4 sm:px-7 sm:py-5 flex flex-wrap items-center justify-between gap-4 shadow-card border border-[#D99B35]/30">
            <div>
              <span className="inline-block text-[10px] font-extrabold uppercase tracking-[0.16em] text-[#EBB95A]">
                Seasonal Offer
              </span>
              <h3 className="text-base sm:text-lg font-extrabold text-white mt-0.5">{activePromo.title}</h3>
              <p className="text-xs sm:text-sm text-[#D5E6DB] mt-0.5">{activePromo.subtitle}</p>
            </div>
            <Link
              to={activePromo.ctaTo || '/products'}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#D99B35] hover:bg-[#EBB95A] text-[#0B1F15] text-xs font-extrabold shrink-0 transition-colors"
            >
              {activePromo.ctaLabel || 'Explore'}
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        )}
        <div data-reveal="" className="mb-5 sm:mb-7">
          <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-semibold tracking-tight text-[#173F2A]">
            {t('shopByCategory')}
          </h2>
        </div>

        {(() => {
          const activeCats = categories.filter((c) => c.status === 'Active');
          if (!activeCats.length) return null;

          const renderCard = (cat, key, extraClass = '', isClone = false) => {
            const imgSrc = CATEGORY_IMAGES[cat.slug] || cat.image;

            return (
              <Link
                key={key}
                to={`/category/${cat.slug}`}
                aria-hidden={isClone ? 'true' : undefined}
                tabIndex={isClone ? -1 : undefined}
                className={`group flex flex-col rounded-xl sm:rounded-2xl bg-[#FAFBF6] p-2 sm:p-2.5 border border-[#173F2A]/15 shadow-card hover:shadow-card-hover transition-all duration-300 active:scale-[0.98] ${extraClass}`}
              >
                <div className="relative rounded-lg sm:rounded-xl overflow-hidden aspect-[16/10] bg-[#E5ECE0]">
                  <ImageWithFallback
                    src={imgSrc}
                    alt={getLocalized(cat.name)}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
                  />
                </div>
                <div className="pt-2.5 pb-0.5 px-1 flex items-center justify-between gap-2">
                  <h3 className="font-serif text-[13px] sm:text-[15px] font-semibold text-[#173F2A] group-hover:text-[#2E754D] transition-colors leading-snug truncate">
                    {getLocalized(cat.name)}
                  </h3>
                  <span className="hidden sm:flex w-7 h-7 rounded-full bg-[#EEF5F0] group-hover:bg-[#173F2A] text-[#173F2A] group-hover:text-white items-center justify-center shrink-0 transition-colors">
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                  </span>
                </div>
              </Link>
            );
          };

          // Always render smooth infinite marquee slider (repeated enough per half-track for wide screens)
          const repeatPerHalf = Math.max(2, Math.ceil(6 / activeCats.length));
          const halfTrack = Array.from({ length: repeatPerHalf }, () => activeCats).flat();
          const fullTrack = [...halfTrack, ...halfTrack];

          return (
            <div className="category-marquee-wrap relative w-full overflow-hidden py-2">
              <div
                className="pointer-events-none absolute inset-y-0 left-0 z-10 w-6 sm:w-12"
                style={{
                  background: 'linear-gradient(90deg, #EAF1E6 0%, rgba(234,241,230,0) 100%)',
                }}
              />
              <div
                className="pointer-events-none absolute inset-y-0 right-0 z-10 w-6 sm:w-12"
                style={{
                  background: 'linear-gradient(270deg, #EAF1E6 0%, rgba(234,241,230,0) 100%)',
                }}
              />
              <div className="category-marquee-track">
                {fullTrack.map((cat, idx) =>
                  renderCard(
                    cat,
                    `${cat.id}-${idx}`,
                    'mr-3 sm:mr-5 w-[168px] sm:w-[218px] lg:w-[250px] shrink-0',
                    idx >= activeCats.length
                  )
                )}
              </div>
            </div>
          );
        })()}
      </section>

      {/* Unified Product Showcase — Featured & Best Sellers tabs (Warm Harvest-Cream Band) */}
      <section ref={shelfGridRef} className="bg-[#F4EDE0] border-y border-[#D99B35]/20 py-12 sm:py-14 lg:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div data-reveal="" className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6 sm:mb-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-[#D99B35]">
              {activeShelf === 'featured'
                ? language === 'mr'
                  ? 'कृषी तज्ज्ञांनी सुचवलेले'
                  : language === 'hi'
                  ? 'कृषि विशेषज्ञों द्वारा सुझाए गए'
                  : 'Agronomist Recommended'
                : activeShelf === 'bestSellers'
                ? language === 'mr'
                  ? 'या महिन्यात सर्वाधिक मागणी'
                  : language === 'hi'
                  ? 'इस महीने सर्वाधिक ऑर्डर'
                  : 'Most Ordered This Month'
                : language === 'mr'
                ? 'नवीन दाखल झालेले'
                : language === 'hi'
                ? 'नए कृषि उत्पाद'
                : 'Freshly Added Stock'}
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#173F2A] mt-1">
              {activeShelf === 'featured'
                ? t('featuredProducts')
                : activeShelf === 'bestSellers'
                ? t('bestSellers')
                : language === 'mr'
                ? 'नवीन उत्पादने'
                : language === 'hi'
                ? 'नए उत्पाद'
                : 'New Arrivals'}
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Product showcase"
            className="inline-flex self-start sm:self-auto items-center bg-[#E7DCC6] border border-[#D99B35]/25 rounded-full p-1 gap-0.5 overflow-x-auto max-w-full"
          >
            {[
              {
                id: 'featured',
                label: language === 'mr' ? 'खास उत्पादने' : language === 'hi' ? 'खास उत्पाद' : 'Featured',
              },
              {
                id: 'bestSellers',
                label: language === 'mr' ? 'बेस्ट सेलर' : language === 'hi' ? 'बेस्ट सेलर' : 'Best Sellers',
              },
              {
                id: 'newArrivals',
                label: language === 'mr' ? 'नवीन' : language === 'hi' ? 'नए उत्पाद' : 'New Arrivals',
              },
            ].map((tab) => {
              const active = activeShelf === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveShelf(tab.id)}
                  className={`px-4 py-1.5 rounded-full text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-all ${
                    active
                      ? 'bg-[#173F2A] text-white shadow-sm'
                      : 'text-[#4A5B51] hover:text-[#173F2A]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-4 sm:gap-x-5 gap-y-7 sm:gap-y-8">
          {shelfProducts.map((product, idx) => (
            <div
              key={`${activeShelf}-${product.id}`}
              data-shelf-card=""
              className={idx >= 4 ? 'hidden lg:flex lg:flex-col h-full' : 'flex flex-col h-full'}
            >
              <ProductCard product={product} showBuyNow />
            </div>
          ))}
        </div>

        <div className="mt-8 text-center">
          <Link
            to="/products"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-[#173F2A]/20 bg-[#FCFDF9] hover:bg-[#173F2A] text-[#173F2A] hover:text-white text-sm font-semibold shadow-card transition-colors"
          >
            {t('viewAll')} {t('navProducts')}
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        </div>
      </section>

      {/* Why Choose Our Krushi Kendra — Soft Sage-Mint Band + Pastel Cards */}
      <section className="bg-[#DAE8D4]/75 border-b border-[#173F2A]/10 py-12 sm:py-14 lg:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div data-reveal="" className="text-center max-w-2xl mx-auto mb-5 sm:mb-8">
          <h2 className="text-xl sm:text-3xl font-extrabold text-[#173F2A] leading-snug">
            {t('whyChooseTitle')}
          </h2>
        </div>
        <div data-stagger="" className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-5">
          {[
            {
              icon: ShieldCheck,
              cardCls: 'bg-[#F3F9F2] border-[#173F2A]/15',
              iconCls: 'bg-[#D6EBD8] text-[#173F2A]',
              title: language === 'mr' ? '१००% अस्सल उत्पादने' : language === 'hi' ? '100% असली उत्पाद' : '100% Authentic',
              desc:
                language === 'mr'
                  ? 'बॅच व एक्सपायरी खात्री असलेला अधिकृत माल.'
                  : language === 'hi'
                  ? 'बैच और एक्सपायरी जांच वाला अधिकृत माल।'
                  : 'Authorized depots with verified batch & expiry dates.',
            },
            {
              icon: Sprout,
              cardCls: 'bg-[#FDF6E6] border-[#D99B35]/25',
              iconCls: 'bg-[#F7E6BC] text-[#926015]',
              title: language === 'mr' ? 'तज्ज्ञ कृषी सल्ला' : language === 'hi' ? 'विशेषज्ञ कृषि सलाह' : 'Expert Advice',
              desc:
                language === 'mr'
                  ? 'B.Sc. Agri टीमकडून अचूक डोस मार्गदर्शन.'
                  : language === 'hi'
                  ? 'B.Sc. Agri टीम से सटीक खुराक मार्गदर्शन।'
                  : 'Dosage & crop stage guidance from B.Sc. Agri team.',
            },
            {
              icon: Truck,
              cardCls: 'bg-[#EDF7F6] border-[#2E754D]/20',
              iconCls: 'bg-[#D2EAE6] text-[#1B5E54]',
              title: language === 'mr' ? 'जलद घरपोच डिलिव्हरी' : language === 'hi' ? 'तेज़ डिलीवरी' : 'Fast Delivery',
              desc:
                language === 'mr'
                  ? 'शेताच्या बांधावर किंवा दुकानातून त्वरित पिकअप.'
                  : language === 'hi'
                  ? 'खेत तक डिलीवरी और दुकान से तुरंत पिकअप।'
                  : 'Village & farm-gate dispatch plus counter pickup.',
            },
            {
              icon: Award,
              cardCls: 'bg-[#F4F9EA] border-[#4F966D]/20',
              iconCls: 'bg-[#E1EECB] text-[#3B6221]',
              title: language === 'mr' ? 'योग्य व पारदर्शक दर' : language === 'hi' ? 'उचित व पारदर्शी दरें' : 'Fair Pricing',
              desc:
                language === 'mr'
                  ? 'MRP पेक्षा कमी दर व पक्के GST बिल.'
                  : language === 'hi'
                  ? 'MRP से कम कीमत और पक्का GST बिल।'
                  : 'Below-MRP discounts with proper GST billing.',
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                data-stagger-item=""
                className={`rounded-2xl p-3.5 sm:p-5 border shadow-card hover:shadow-card-hover transition-all duration-300 md:hover:-translate-y-1 ${item.cardCls}`}
              >
                <div className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center mb-2.5 sm:mb-3.5 ${item.iconCls}`}>
                  <Icon className="w-4 h-4 sm:w-5 sm:h-5" />
                </div>
                <h3 className="text-[13px] sm:text-base font-bold text-[#173F2A] leading-snug">
                  {item.title}
                </h3>
                <p className="text-[11px] sm:text-[13px] text-[#4A5B51] mt-1 leading-snug sm:leading-relaxed line-clamp-2 sm:line-clamp-none">
                  {item.desc}
                </p>
              </div>
            );
          })}
        </div>
        </div>
      </section>

      {/* Customer Testimonials — Split Editorial on Desktop + Staggered Speech Bubbles */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
          {/* Left Editorial Summary (Desktop anchor eliminates empty whitespace) */}
          <div data-reveal="" className="lg:col-span-4 space-y-3 lg:space-y-4 text-center lg:text-left">
            <span className="hidden lg:inline-block text-xs font-bold uppercase tracking-[0.16em] text-[#D99B35]">
              Farmer Stories
            </span>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#173F2A] leading-tight">
              {t('testimonialsTitle')}
            </h2>
            <p className="hidden lg:block text-sm text-[#4A5B51] leading-relaxed max-w-sm">
              Real feedback from onion, grape, cotton, and tomato growers across Nashik, Pune & Ahilyanagar.
            </p>
            <div className="hidden lg:inline-flex items-center gap-3 rounded-2xl bg-[#FCF7EB] border border-[#D99B35]/25 shadow-card px-4 py-3 mt-2">
              <div className="flex text-[#D99B35]">
                {[...Array(5)].map((_, idx) => (
                  <Star key={idx} className="w-4 h-4 fill-current" />
                ))}
              </div>
              <div className="text-left leading-tight">
                <div className="text-sm font-extrabold text-[#173F2A]">4.9 / 5 Rating</div>
                <div className="text-[11px] text-[#6B7D72]">1,200+ Happy Farmers</div>
              </div>
            </div>
          </div>

          {/* Right Conversation Frame (Exact beloved mobile bubbles, tighter width on desktop) */}
          <div
            data-stagger=""
            className="lg:col-span-8 rounded-3xl bg-[#F4EDE0] border border-[#D99B35]/20 shadow-card p-5 sm:p-7 flex flex-col gap-4 sm:gap-5"
          >
            {TESTIMONIALS.map((item, index) => {
              const isRight = index % 2 === 1;
              const initials = item.name
                .split(' ')
                .map((w) => w[0])
                .join('')
                .slice(0, 2)
                .toUpperCase();

              return (
                <div
                  key={item.name}
                  data-stagger-item=""
                  className={`relative max-w-[92%] sm:max-w-[82%] lg:max-w-[78%] p-4 sm:p-5 shadow-card transition-transform duration-300 md:hover:-translate-y-0.5 ${
                    isRight
                      ? 'self-end bg-[#173F2A] text-[#F5F3E9] rounded-tl-[22px] rounded-tr-none rounded-b-[22px]'
                      : 'self-start bg-white text-[#25332B] border border-[#173F2A]/10 rounded-tl-none rounded-tr-[22px] rounded-b-[22px]'
                  }`}
                >
                  {/* Speech Bubble Corner Tail */}
                  <span
                    aria-hidden="true"
                    className={`absolute top-0 w-0 h-0 border-solid ${
                      isRight
                        ? '-right-2.5 border-t-[14px] border-r-[12px] border-t-[#173F2A] border-r-transparent'
                        : '-left-2.5 border-t-[14px] border-l-[12px] border-t-white border-l-transparent'
                    }`}
                  />

                  <div className="flex items-center justify-between gap-3 mb-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className={`w-8 h-8 rounded-full text-[11px] font-extrabold flex items-center justify-center shrink-0 ${
                          isRight
                            ? 'bg-[#D99B35] text-[#0B1F15]'
                            : 'bg-[#EEF5F0] text-[#173F2A]'
                        }`}
                      >
                        {initials}
                      </span>
                      <div className="min-w-0">
                        <p
                          className={`text-xs sm:text-sm font-bold truncate ${
                            isRight ? 'text-white' : 'text-[#173F2A]'
                          }`}
                        >
                          {item.name}
                        </p>
                        <p
                          className={`text-[10px] sm:text-[11px] truncate ${
                            isRight ? 'text-[#D5E6DB]' : 'text-[#6B7D72]'
                          }`}
                        >
                          {item.location} • {item.crop}
                        </p>
                      </div>
                    </div>
                    <div className="flex text-[#D99B35] shrink-0">
                      {[...Array(5)].map((_, idx) => (
                        <Star key={idx} className="w-3.5 h-3.5 fill-current" />
                      ))}
                    </div>
                  </div>

                  <p
                    className={`text-[13px] sm:text-sm leading-relaxed ${
                      isRight ? 'text-[#F5F3E9]' : 'text-[#25332B]'
                    }`}
                  >
                    “{item.quote}”
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Contact & Location Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div data-reveal="" className="rounded-2xl bg-[#173F2A] text-white p-7 sm:p-10 grid grid-cols-1 lg:grid-cols-2 gap-8 items-center shadow-card">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold">{t('visitStoreTitle')}</h2>
            <p className="text-sm text-[#D5E6DB] mt-2">
              Need soil-test based fertilizer recommendations or urgent pest diagnosis? Visit our counter or reach us on WhatsApp.
            </p>
            <div className="mt-6 space-y-3 text-sm text-[#F5F3E9]">
              <p className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[#D99B35] shrink-0 mt-1" />
                <span>{settings.address}</span>
              </p>
              <p className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-[#D99B35] shrink-0" />
                <span>Pravin Nanhore • {settings.phone}</span>
              </p>
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                to="/contact"
                className="px-5 py-2.5 rounded-xl bg-[#D99B35] text-[#0B1F15] font-bold text-sm hover:bg-[#EBB95A] transition-colors"
              >
                {t('navContact')}
              </Link>
              <Link
                to="/about"
                className="px-5 py-2.5 rounded-xl bg-white/10 text-white font-semibold text-sm hover:bg-white/15 transition-colors"
              >
                {t('navAbout')}
              </Link>
            </div>
          </div>

          <div className="rounded-2xl overflow-hidden border border-white/15 bg-[#0F2B1D] shadow-2xl">
            {/* Slim header bar — keeps Google Map controls completely unobstructed */}
            <div className="flex items-center justify-between gap-3 px-4 py-2.5 border-b border-white/10">
              <div className="flex items-center gap-2 min-w-0">
                <span className="w-2 h-2 rounded-full bg-[#D99B35] shrink-0" />
                <span className="text-xs font-semibold text-[#F5F3E9] truncate">
                  APMC Market Yard • Niphad, Nashik 422303
                </span>
              </div>
              <a
                href="https://www.google.com/maps/dir/?api=1&destination=20.0797,74.1071"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#D99B35] hover:bg-[#EBB95A] text-[#0B1F15] text-[11px] font-bold shrink-0 transition-colors"
              >
                <MapPin className="w-3 h-3" />
                {language === 'mr' ? 'दिशा पहा' : language === 'hi' ? 'रास्ता देखें' : 'Directions'}
              </a>
            </div>
            <div className="relative h-56 sm:h-64 lg:h-[268px] bg-[#143524]">
              <iframe
                title={`${settings.shopName} Location Map`}
                src="https://maps.google.com/maps?q=20.0797,74.1071+(Advik+Krushi+Kendra,+Niphad,+Nashik)&t=&z=14&ie=UTF8&iwloc=B&output=embed"
                className="w-full h-full border-0"
                style={{ filter: 'saturate(0.8) contrast(1.05) brightness(0.96)' }}
                loading="lazy"
                allowFullScreen
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
