import React, { useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Heart, ShoppingCart, Star, Check, Zap } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useLanguage } from '../../context/LanguageContext';
import { ImageWithFallback } from './ImageWithFallback';
import { gsap, prefersReducedMotion } from '../../utils/gsap';

export function ProductCard({ product, view = 'grid', showBuyNow = false }) {
  const { addToCart, wishlist, toggleWishlist, cart, currentUser } = useApp();
  const { t, getLocalized } = useLanguage();
  const navigate = useNavigate();
  const heartRef = useRef(null);
  const addBtnRef = useRef(null);

  const handleToggleWishlist = () => {
    toggleWishlist(product.id);
    if (heartRef.current && !prefersReducedMotion()) {
      gsap.fromTo(
        heartRef.current,
        { scale: 0.65 },
        { scale: 1, duration: 0.42, ease: 'back.out(3)', clearProps: 'transform' }
      );
    }
  };

  const handleAddToCart = () => {
    const ok = addToCart(product, 1);
    if (ok && addBtnRef.current && !prefersReducedMotion()) {
      gsap.fromTo(
        addBtnRef.current,
        { scale: 0.88 },
        { scale: 1, duration: 0.35, ease: 'back.out(2.5)', clearProps: 'transform' }
      );
    }
  };

  const handleBuyNow = () => {
    if (addToCart(product, 1)) {
      navigate('/checkout');
    }
  };

  const isWishlisted = wishlist.includes(product.id);
  const inCart = cart.some((c) => c.productId === product.id);
  const discount = Math.round(((product.mrp - product.price) / product.mrp) * 100);
  const isOut = !product.available || product.stock <= 0;
  const isLow = !isOut && product.stock <= 10;
  const title = getLocalized(product.name);

  if (view === 'list') {
    return (
      <div className="group flex flex-col sm:flex-row gap-4 py-4 border-b border-[#173F2A]/10 last:border-b-0">
        <Link
          to={`/product/${product.id}`}
          className="w-full sm:w-40 h-32 rounded-xl overflow-hidden bg-[#F3F5F4] shrink-0 relative shadow-card group-hover:shadow-card-hover transition-shadow duration-300"
        >
          <ImageWithFallback
            src={product.images?.[0]}
            alt={title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
          {discount > 0 && (
            <span className="absolute top-2 left-2 bg-[#173F2A]/90 text-[#FAE9C6] text-[10px] font-bold px-2 py-0.5 rounded-full">
              -{discount}%
            </span>
          )}
        </Link>
        <div className="flex-1 flex flex-col justify-between min-w-0">
          <div>
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2 text-[11px]">
                  <span className="font-semibold uppercase tracking-wider text-[#6B7D72] truncate">
                    {product.brand}
                  </span>
                  <span className="inline-flex items-center gap-0.5 text-[#D99B35] font-semibold shrink-0">
                    <Star className="w-3 h-3 fill-current" />
                    {product.rating}
                  </span>
                </div>
                <Link to={`/product/${product.id}`}>
                  <h3 className="text-base font-semibold text-[#173F2A] group-hover:text-[#2E754D] transition-colors mt-0.5">
                    {title}
                  </h3>
                </Link>
              </div>
              {currentUser && (
                <button
                  ref={heartRef}
                  type="button"
                  onClick={handleToggleWishlist}
                  className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-colors active:scale-90 ${
                    isWishlisted
                      ? 'bg-red-50 text-red-600'
                      : 'bg-[#F3F5F4] text-[#4A5B51] hover:text-red-500'
                  }`}
                  aria-label="Toggle wishlist"
                >
                  <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`} />
                </button>
              )}
            </div>
            <p className="text-xs sm:text-sm text-[#4A5B51] mt-1.5 line-clamp-2">{product.description}</p>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 mt-3">
            <div className="flex items-baseline gap-2">
              <span className="text-lg font-bold text-[#173F2A] tabular-nums">
                ₹{product.price.toLocaleString('en-IN')}
              </span>
              {product.mrp > product.price && (
                <span className="text-xs text-[#7A8B81] line-through tabular-nums">
                  ₹{product.mrp.toLocaleString('en-IN')}
                </span>
              )}
              {(isOut || isLow) && (
                <span
                  className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                    isOut ? 'bg-red-50 text-red-700' : 'bg-amber-50 text-amber-800'
                  }`}
                >
                  {isOut ? t('outOfStock') : `${t('lowStock')} (${product.stock})`}
                </span>
              )}
            </div>
            <button
              ref={addBtnRef}
              type="button"
              disabled={isOut}
              onClick={handleAddToCart}
              className={`inline-flex items-center gap-1.5 h-8 px-4 rounded-full text-xs font-semibold transition-all ${
                isOut
                  ? 'bg-stone-200 text-stone-500 cursor-not-allowed'
                  : inCart
                  ? 'bg-[#173F2A] text-white hover:bg-[#1F5638]'
                  : 'bg-[#EEF5F0] text-[#173F2A] hover:bg-[#173F2A] hover:text-white active:scale-[0.97]'
              }`}
            >
              {inCart ? <Check className="w-3.5 h-3.5" /> : <ShoppingCart className="w-3.5 h-3.5" />}
              {isOut ? t('outOfStock') : t('addToCart')}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="group h-full flex flex-col bg-[#FCFDF9] rounded-2xl border border-[#173F2A]/15 shadow-card hover:shadow-card-hover overflow-hidden transition-all duration-300 md:hover:-translate-y-1 active:scale-[0.99]">
      <div className="relative aspect-[16/10] overflow-hidden bg-[#E5ECE0]">
        <Link to={`/product/${product.id}`} className="block w-full h-full">
          <ImageWithFallback
            src={product.images?.[0]}
            alt={title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
          />
        </Link>
        {discount > 0 && (
          <span className="absolute top-2.5 left-2.5 bg-[#173F2A]/90 backdrop-blur-sm text-[#FAE9C6] text-[10px] font-bold px-2 py-0.5 rounded-full">
            -{discount}%
          </span>
        )}
        {currentUser && (
          <button
            ref={heartRef}
            type="button"
            onClick={handleToggleWishlist}
            className={`absolute top-2.5 right-2.5 w-8 h-8 rounded-full flex items-center justify-center backdrop-blur-sm transition-colors active:scale-90 ${
              isWishlisted
                ? 'bg-red-500 text-white'
                : 'bg-white/90 text-[#25332B] hover:bg-white hover:text-red-500'
            }`}
            aria-label="Toggle wishlist"
          >
            <Heart className={`w-3.5 h-3.5 ${isWishlisted ? 'fill-current' : ''}`} />
          </button>
        )}
        {isOut && (
          <div className="absolute inset-0 bg-[#0B1F15]/45 flex items-center justify-center">
            <span className="bg-white text-red-700 text-[11px] font-bold px-2.5 py-1 rounded-full">
              {t('outOfStock')}
            </span>
          </div>
        )}
      </div>

      <div className="p-3 sm:p-3.5 flex-1 flex flex-col">
        <div className="flex items-center justify-between gap-2 text-[11px]">
          <span className="font-medium uppercase tracking-wide text-[#6B7D72] truncate">
            {product.brand}
          </span>
          <span className="inline-flex items-center gap-0.5 bg-[#FCF3DC] text-[#926015] px-1.5 py-0.5 rounded-full font-semibold shrink-0">
            <Star className="w-3 h-3 fill-current text-[#D99B35]" />
            {product.rating}
          </span>
        </div>

        <Link to={`/product/${product.id}`} className="mt-1 flex-1">
          <h3 className="text-[14px] font-semibold text-[#173F2A] group-hover:text-[#2E754D] transition-colors line-clamp-2 leading-snug">
            {title}
          </h3>
        </Link>

        {showBuyNow ? (
          <div className="mt-auto pt-2.5 space-y-2">
            <div className="flex items-baseline justify-between gap-2">
              <div className="flex items-baseline gap-1.5 min-w-0">
                <span className="text-[15px] sm:text-base font-bold text-[#173F2A] tabular-nums">
                  ₹{product.price.toLocaleString('en-IN')}
                </span>
                {product.mrp > product.price && (
                  <span className="text-[11px] text-[#7A8B81] line-through tabular-nums">
                    ₹{product.mrp.toLocaleString('en-IN')}
                  </span>
                )}
              </div>
              {(isOut || isLow) && (
                <span
                  className={`text-[10px] font-semibold leading-tight shrink-0 ${
                    isOut ? 'text-red-600' : 'text-amber-700'
                  }`}
                >
                  {isOut ? t('outOfStock') : `${t('lowStock')} (${product.stock})`}
                </span>
              )}
            </div>

            <div className="grid grid-cols-[1fr_auto] gap-1.5">
              <button
                type="button"
                disabled={isOut}
                onClick={handleBuyNow}
                className={`h-8 sm:h-9 px-3 rounded-full text-xs font-bold inline-flex items-center justify-center gap-1 transition-all ${
                  isOut
                    ? 'bg-stone-200 text-stone-500 cursor-not-allowed'
                    : 'bg-[#173F2A] hover:bg-[#1F5638] text-white active:scale-[0.97]'
                }`}
              >
                <Zap className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{isOut ? t('outOfStock') : t('buyNow')}</span>
              </button>

              <button
                ref={addBtnRef}
                type="button"
                disabled={isOut}
                onClick={handleAddToCart}
                aria-label={t('addToCart')}
                title={t('addToCart')}
                className={`w-8 sm:w-9 h-8 sm:h-9 rounded-full inline-flex items-center justify-center shrink-0 transition-all ${
                  isOut
                    ? 'bg-stone-200 text-stone-500 cursor-not-allowed'
                    : inCart
                    ? 'bg-[#D99B35] text-[#0B1F15] hover:bg-[#EBB95A]'
                    : 'bg-[#E2EFE4] text-[#173F2A] hover:bg-[#CBE2CE] active:scale-[0.94]'
                }`}
              >
                {inCart ? <Check className="w-3.5 h-3.5" /> : <ShoppingCart className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-between gap-2 mt-auto pt-2.5">
            <div className="min-w-0">
              <div className="flex items-baseline gap-1.5">
                <span className="text-[15px] sm:text-base font-bold text-[#173F2A] tabular-nums">
                  ₹{product.price.toLocaleString('en-IN')}
                </span>
                {product.mrp > product.price && (
                  <span className="text-[11px] text-[#7A8B81] line-through tabular-nums">
                    ₹{product.mrp.toLocaleString('en-IN')}
                  </span>
                )}
              </div>
              {(isOut || isLow) && (
                <span
                  className={`block text-[10px] font-semibold leading-tight mt-0.5 ${
                    isOut ? 'text-red-600' : 'text-amber-700'
                  }`}
                >
                  {isOut ? t('outOfStock') : `${t('lowStock')} (${product.stock})`}
                </span>
              )}
            </div>

            <button
              ref={addBtnRef}
              type="button"
              disabled={isOut}
              onClick={handleAddToCart}
              aria-label={t('addToCart')}
              title={t('addToCart')}
              className={`inline-flex items-center justify-center gap-1 h-8 px-2.5 sm:px-3 rounded-full text-xs font-semibold shrink-0 transition-all ${
                isOut
                  ? 'bg-stone-200 text-stone-500 cursor-not-allowed'
                  : inCart
                  ? 'bg-[#173F2A] text-white hover:bg-[#1F5638]'
                  : 'bg-[#E2EFE4] text-[#173F2A] hover:bg-[#173F2A] hover:text-white active:scale-[0.96]'
              }`}
            >
              {inCart ? <Check className="w-3.5 h-3.5" /> : <ShoppingCart className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">{inCart ? 'Added' : 'Add'}</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
