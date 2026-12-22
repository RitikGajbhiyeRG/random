import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ShoppingCart,
  Zap,
  Heart,
  Minus,
  Plus,
  ShieldCheck,
  Truck,
  Sprout,
  Star,
  ChevronRight,
  MessageCircle,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useLanguage } from '../../context/LanguageContext';
import { ImageWithFallback } from '../../components/ui/ImageWithFallback';
import { ProductCard } from '../../components/ui/ProductCard';
import { EmptyState } from '../../components/ui/EmptyState';

export function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { products, addToCart, wishlist, toggleWishlist, settings, currentUser } = useApp();
  const { t, getLocalized } = useLanguage();

  const product = products.find((p) => p.id === id);
  const [selectedImage, setSelectedImage] = useState(0);
  const [qty, setQty] = useState(1);

  useEffect(() => {
    setSelectedImage(0);
    setQty(1);
    window.scrollTo(0, 0);
  }, [id]);

  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16">
        <EmptyState
          title="Product Not Found"
          description="This agricultural product may have been removed or is unavailable."
          action={
            <Link to="/products" className="px-5 py-2.5 rounded-xl bg-[#173F2A] text-white text-sm font-bold">
              {t('navProducts')}
            </Link>
          }
        />
      </div>
    );
  }

  const title = getLocalized(product.name);
  const discount = Math.round(((product.mrp - product.price) / product.mrp) * 100);
  const isOut = !product.available || product.stock <= 0;
  const isWishlisted = wishlist.includes(product.id);
  const related = products
    .filter((p) => p.categorySlug === product.categorySlug && p.id !== product.id)
    .slice(0, 4);

  const handleBuyNow = () => {
    if (addToCart(product, qty)) {
      navigate('/checkout');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 pb-24 md:pb-8 space-y-12 sm:space-y-14">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-xs font-medium text-[#6B7D72]">
        <Link to="/" className="hover:text-[#173F2A]">{t('navHome')}</Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <Link to={`/category/${product.categorySlug}`} className="hover:text-[#173F2A] capitalize">
          {product.categorySlug}
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-[#173F2A] font-semibold truncate">{title}</span>
      </nav>

      {/* Main Product Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-10">
        {/* Image Gallery */}
        <div className="space-y-4">
          <div className="aspect-[4/3] rounded-2xl overflow-hidden bg-[#F5F3E9] border border-[#173F2A]/10 relative">
            <ImageWithFallback
              src={product.images?.[selectedImage] || product.images?.[0]}
              alt={title}
              className="w-full h-full object-cover"
            />
            {discount > 0 && (
              <span className="absolute top-4 left-4 bg-[#D99B35] text-white text-xs font-bold px-3 py-1 rounded-full">
                {discount}% {t('off')}
              </span>
            )}
          </div>

          {product.images?.length > 1 && (
            <div className="flex items-center gap-3 overflow-x-auto pb-1">
              {product.images.map((img, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setSelectedImage(idx)}
                  className={`w-20 h-20 rounded-xl overflow-hidden border-2 shrink-0 transition-all ${
                    selectedImage === idx
                      ? 'border-[#173F2A] ring-2 ring-[#173F2A]/20'
                      : 'border-transparent opacity-70 hover:opacity-100'
                  }`}
                >
                  <ImageWithFallback src={img} alt={`${title} ${idx + 1}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Info */}
        <div className="space-y-6">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[#2E754D]">
                {t('brand')}: {product.brand}
              </span>
              <span className="text-xs text-[#6B7D72] font-mono">
                {t('sku')}: {product.sku}
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#173F2A] mt-2 leading-tight">
              {title}
            </h1>

            <div className="flex items-center gap-4 mt-3">
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#FDF6E7] text-[#926015] text-xs font-bold">
                <Star className="w-3.5 h-3.5 fill-current text-[#D99B35]" />
                {product.rating} ({product.reviewsCount} reviews)
              </span>
              <span
                className={`text-xs font-bold px-2.5 py-1 rounded-lg ${
                  isOut
                    ? 'bg-red-50 text-red-700'
                    : product.stock <= 10
                    ? 'bg-amber-50 text-amber-800'
                    : 'bg-emerald-50 text-emerald-700'
                }`}
              >
                {isOut
                  ? t('outOfStock')
                  : `${t('availableStock')}: ${product.stock} ${t('units')}`}
              </span>
            </div>
          </div>

          {/* Pricing */}
          <div className="bg-[#F5F3E9]/80 rounded-2xl p-5 border border-[#173F2A]/10">
            <div className="flex items-baseline gap-3">
              <span className="text-3xl font-extrabold text-[#173F2A]">
                ₹{product.price.toLocaleString('en-IN')}
              </span>
              {product.mrp > product.price && (
                <span className="text-base text-[#6B7D72] line-through">
                  {t('mrp')}: ₹{product.mrp.toLocaleString('en-IN')}
                </span>
              )}
              {discount > 0 && (
                <span className="text-sm font-bold text-emerald-700">
                  Save ₹{(product.mrp - product.price).toLocaleString('en-IN')} ({discount}% {t('off')})
                </span>
              )}
            </div>
            <p className="text-xs text-[#4A5B51] mt-1">Inclusive of all applicable agricultural taxes</p>
          </div>

          {/* Quantity & Actions */}
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <span className="text-sm font-bold text-[#25332B]">{t('quantity')}:</span>
              <div className="inline-flex items-center rounded-xl border border-[#173F2A]/20 bg-white">
                <button
                  type="button"
                  disabled={isOut || qty <= 1}
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="p-2.5 text-[#173F2A] disabled:opacity-40"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-12 text-center text-sm font-bold">{qty}</span>
                <button
                  type="button"
                  disabled={isOut || qty >= product.stock}
                  onClick={() => setQty((q) => Math.min(product.stock, q + 1))}
                  className="p-2.5 text-[#173F2A] disabled:opacity-40"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                disabled={isOut}
                onClick={() => addToCart(product, qty)}
                className={`flex-1 min-w-[160px] inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl font-bold text-sm transition-all ${
                  isOut
                    ? 'bg-stone-200 text-stone-500 cursor-not-allowed'
                    : 'bg-[#173F2A] hover:bg-[#1F5638] text-white'
                }`}
              >
                <ShoppingCart className="w-4 h-4" />
                {t('addToCart')}
              </button>

              <button
                type="button"
                disabled={isOut}
                onClick={handleBuyNow}
                className={`flex-1 min-w-[160px] inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl font-bold text-sm transition-all ${
                  isOut
                    ? 'bg-stone-200 text-stone-500 cursor-not-allowed'
                    : 'bg-[#D99B35] hover:bg-[#EBB95A] text-[#0B1F15]'
                }`}
              >
                <Zap className="w-4 h-4" />
                {t('buyNow')}
              </button>

              {currentUser && (
                <button
                  type="button"
                  onClick={() => toggleWishlist(product.id)}
                  className={`p-3.5 rounded-xl border transition-colors ${
                    isWishlisted
                      ? 'bg-red-50 border-red-200 text-red-600'
                      : 'border-[#173F2A]/20 text-[#25332B] hover:bg-[#F5F3E9]'
                  }`}
                  aria-label="Wishlist"
                >
                  <Heart className={`w-5 h-5 ${isWishlisted ? 'fill-current' : ''}`} />
                </button>
              )}

              <a
                href={`https://wa.me/${settings.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(
                  `Namaste ${settings.shopName}, I want to order: ${title} (Qty: ${qty}, Price: ₹${product.price * qty})`
                )}`}
                target="_blank"
                rel="noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                Order Directly on WhatsApp
              </a>
            </div>
          </div>

          {/* Trust Badges */}
          <div className="grid grid-cols-3 gap-3 pt-2">
            <div className="p-3 rounded-xl bg-white border border-[#173F2A]/10 text-center">
              <ShieldCheck className="w-5 h-5 text-[#173F2A] mx-auto mb-1" />
              <span className="text-[11px] font-semibold text-[#4A5B51]">100% Genuine</span>
            </div>
            <div className="p-3 rounded-xl bg-white border border-[#173F2A]/10 text-center">
              <Truck className="w-5 h-5 text-[#173F2A] mx-auto mb-1" />
              <span className="text-[11px] font-semibold text-[#4A5B51]">Fast Dispatch</span>
            </div>
            <div className="p-3 rounded-xl bg-white border border-[#173F2A]/10 text-center">
              <Sprout className="w-5 h-5 text-[#173F2A] mx-auto mb-1" />
              <span className="text-[11px] font-semibold text-[#4A5B51]">Expert Support</span>
            </div>
          </div>
        </div>
      </div>

      {/* Description, Usage & Specs */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-2xl p-6 border border-[#173F2A]/10 shadow-card">
            <h2 className="text-lg font-bold text-[#173F2A] mb-3">{t('description')}</h2>
            <p className="text-sm text-[#4A5B51] leading-relaxed">{product.description}</p>
          </div>

          <div className="bg-[#EEF5F0] rounded-2xl p-6 border border-[#ABD0B9]">
            <h2 className="text-lg font-bold text-[#173F2A] mb-3">{t('usageInfo')}</h2>
            <p className="text-sm text-[#25332B] leading-relaxed">{product.usage}</p>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 border border-[#173F2A]/10 shadow-card h-fit">
          <h2 className="text-lg font-bold text-[#173F2A] mb-4">{t('specifications')}</h2>
          <dl className="divide-y divide-[#173F2A]/10 text-sm">
            {Object.entries(product.specs || {}).map(([key, val]) => (
              <div key={key} className="py-2.5 flex justify-between gap-4">
                <dt className="text-[#6B7D72] font-medium">{key}</dt>
                <dd className="text-[#25332B] font-semibold text-right">{val}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      {/* Related Products */}
      {related.length > 0 && (
        <section>
          <h2 className="text-2xl font-extrabold text-[#173F2A] mb-6">{t('relatedProducts')}</h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-5 gap-y-8">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}

      {/* Sticky Mobile Buy / Add-to-Cart Bar (Amazon.in-style) */}
      <div className="md:hidden fixed bottom-[calc(60px+env(safe-area-inset-bottom))] inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t border-[#173F2A]/12 px-4 py-2.5 flex items-center gap-2.5 shadow-[0_-6px_18px_-8px_rgba(23,63,42,0.16)]">
        <button
          type="button"
          disabled={isOut}
          onClick={() => addToCart(product, qty)}
          className={`flex-1 inline-flex items-center justify-center gap-1.5 h-10 px-4 rounded-full text-xs font-bold transition-colors ${
            isOut
              ? 'bg-stone-200 text-stone-500 cursor-not-allowed'
              : 'bg-[#173F2A] text-white active:scale-[0.98]'
          }`}
        >
          <ShoppingCart className="w-4 h-4" />
          {t('addToCart')}
        </button>
        <button
          type="button"
          disabled={isOut}
          onClick={handleBuyNow}
          className={`flex-1 inline-flex items-center justify-center gap-1.5 h-10 px-4 rounded-full text-xs font-extrabold transition-colors ${
            isOut
              ? 'bg-stone-200 text-stone-500 cursor-not-allowed'
              : 'bg-[#D99B35] text-[#0B1F15] active:scale-[0.98]'
          }`}
        >
          <Zap className="w-4 h-4" />
          {t('buyNow')}
        </button>
      </div>
    </div>
  );
}
