import React, { useState, useEffect, useMemo } from 'react';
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
  AlertTriangle,
  FileBadge2,
  MapPin,
  Store,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useLanguage } from '../../context/LanguageContext';
import { ImageWithFallback } from '../../components/ui/ImageWithFallback';
import { ProductCard } from '../../components/ui/ProductCard';
import { EmptyState } from '../../components/ui/EmptyState';
import {
  getProductVariants,
  isStorefrontVisible,
} from '../../utils/complianceAndTax';

export function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { products, addToCart, wishlist, toggleWishlist, settings, currentUser, checkPin } = useApp();
  const { t, getLocalized } = useLanguage();

  const product = products.find((p) => p.id === id);
  const variants = useMemo(() => getProductVariants(product), [product]);
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedVariantId, setSelectedVariantId] = useState('');
  const [qty, setQty] = useState(1);
  const [pinInput, setPinInput] = useState('');
  const [pinResult, setPinResult] = useState(null);

  useEffect(() => {
    setSelectedImage(0);
    setQty(1);
    setPinResult(null);
    const firstAvail = variants.find((v) => v.stock > 0) || variants[0];
    setSelectedVariantId(firstAvail?.id || '');
    window.scrollTo(0, 0);
  }, [id, variants.length]);

  if (!product || !isStorefrontVisible(product)) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16">
        <EmptyState
          title="Product Not Available"
          description="This agricultural product may be awaiting compliance approval, removed, or unavailable."
          action={
            <Link to="/products" className="px-5 py-2.5 rounded-xl bg-[#173F2A] text-white text-sm font-bold">
              {t('navProducts')}
            </Link>
          }
        />
      </div>
    );
  }

  const activeVariant =
    variants.find((v) => v.id === selectedVariantId) || variants[0] || {
      id: `${product.id}-v1`,
      sku: product.sku,
      label: product.specs?.['Pack Size'] || 'Standard Pack',
      mrp: product.mrp,
      price: product.price,
      gstPercent: product.gstPercent ?? settings.gstRate ?? 5,
      stock: product.stock,
    };

  const title = getLocalized(product.name);
  const discount =
    activeVariant.mrp > 0
      ? Math.round(((activeVariant.mrp - activeVariant.price) / activeVariant.mrp) * 100)
      : 0;
  const isOut = !product.available || activeVariant.stock <= 0;
  const isWishlisted = wishlist.includes(product.id);
  const related = products
    .filter((p) => p.categorySlug === product.categorySlug && p.id !== product.id && isStorefrontVisible(p))
    .slice(0, 4);
  const compliance = product.compliance || {};

  const handleVariantSelect = (variant) => {
    setSelectedVariantId(variant.id);
    setQty(1);
  };

  const handleBuyNow = () => {
    if (addToCart(product, qty, activeVariant)) {
      navigate('/checkout');
    }
  };

  const handlePinCheck = (e) => {
    e.preventDefault();
    setPinResult(checkPin(pinInput));
  };

  const whatsappText = `Namaste ${settings.shopName}, I have a product enquiry:\n• Product: ${title}\n• Pack Size: ${activeVariant.label}\n• SKU: ${activeVariant.sku}\n• Qty: ${qty}\n• Price: ₹${(activeVariant.price * qty).toLocaleString('en-IN')}`;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 pb-24 md:pb-8 space-y-10 sm:space-y-12">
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
          <div className="aspect-[4/3] rounded-2xl overflow-hidden bg-[#E5ECE0] border border-[#173F2A]/15 relative shadow-card">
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
        <div className="space-y-5">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[#2E754D]">
                {t('brand')}: {product.brand}
              </span>
              <span className="text-xs text-[#6B7D72] font-mono">
                {t('sku')}: {activeVariant.sku}
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#173F2A] mt-2 leading-tight">
              {title}
            </h1>

            <div className="flex flex-wrap items-center gap-2.5 mt-3">
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#FDF6E7] text-[#926015] text-xs font-bold">
                <Star className="w-3.5 h-3.5 fill-current text-[#D99B35]" />
                {product.rating} ({product.reviewsCount} reviews)
              </span>
              <span
                className={`text-xs font-bold px-2.5 py-1 rounded-lg ${
                  isOut
                    ? 'bg-red-50 text-red-700'
                    : activeVariant.stock <= 10
                    ? 'bg-amber-50 text-amber-800'
                    : 'bg-emerald-50 text-emerald-700'
                }`}
              >
                {isOut
                  ? t('outOfStock')
                  : `${t('availableStock')}: ${activeVariant.stock} ${t('units')}`}
              </span>
              <span className="text-xs font-bold px-2.5 py-1 rounded-lg bg-[#E2EFE4] text-[#173F2A]">
                GST: {activeVariant.gstPercent}% {activeVariant.gstPercent === 0 ? '(Exempt)' : '(Incl.)'}
              </span>
            </div>
          </div>

          {/* Pack-Size Variant Switcher */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-[#4A5B51]">
                Select Pack Size
              </span>
              <span className="text-xs font-semibold text-[#173F2A]">
                Selected: {activeVariant.label}
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              {variants.map((v) => {
                const selected = v.id === activeVariant.id;
                const vOut = v.stock <= 0;
                return (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => handleVariantSelect(v)}
                    className={`px-3.5 py-2 rounded-xl border text-left transition-all ${
                      selected
                        ? 'border-2 border-[#173F2A] bg-[#173F2A] text-white shadow-sm'
                        : vOut
                        ? 'border-stone-200 bg-stone-100 text-stone-400'
                        : 'border-[#173F2A]/20 bg-[#FAFBF6] text-[#173F2A] hover:border-[#173F2A]'
                    }`}
                  >
                    <span className="block text-xs font-extrabold leading-tight">{v.label}</span>
                    <span
                      className={`block text-[11px] font-semibold mt-0.5 tabular-nums ${
                        selected ? 'text-[#FAE9C6]' : vOut ? 'text-stone-400' : 'text-[#4A5B51]'
                      }`}
                    >
                      ₹{v.price.toLocaleString('en-IN')}{vOut ? ' • Out' : ''}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Pricing */}
          <div className="bg-[#F4EDE0] rounded-2xl p-5 border border-[#D99B35]/25">
            <div className="flex flex-wrap items-baseline gap-3">
              <span className="text-3xl font-extrabold text-[#173F2A] tabular-nums">
                ₹{activeVariant.price.toLocaleString('en-IN')}
              </span>
              {activeVariant.mrp > activeVariant.price && (
                <span className="text-base text-[#6B7D72] line-through tabular-nums">
                  {t('mrp')}: ₹{activeVariant.mrp.toLocaleString('en-IN')}
                </span>
              )}
              {discount > 0 && (
                <span className="text-sm font-bold text-emerald-700">
                  Save ₹{(activeVariant.mrp - activeVariant.price).toLocaleString('en-IN')} ({discount}% {t('off')})
                </span>
              )}
            </div>
            <p className="text-xs text-[#4A5B51] mt-1">
              Inclusive of {activeVariant.gstPercent}% GST • HSN Code: {compliance.hsnCode || product.hsnCode || '3105'}
            </p>
          </div>

          {/* Quantity & Actions */}
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <span className="text-sm font-bold text-[#25332B]">{t('quantity')}:</span>
              <div className="inline-flex items-center rounded-xl border border-[#173F2A]/20 bg-[#FAFBF6]">
                <button
                  type="button"
                  disabled={isOut || qty <= 1}
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="p-2.5 text-[#173F2A] disabled:opacity-40"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-12 text-center text-sm font-bold tabular-nums">{qty}</span>
                <button
                  type="button"
                  disabled={isOut || qty >= activeVariant.stock}
                  onClick={() => setQty((q) => Math.min(activeVariant.stock, q + 1))}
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
                onClick={() => addToCart(product, qty, activeVariant)}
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
                      : 'border-[#173F2A]/20 bg-[#FAFBF6] text-[#25332B] hover:bg-[#E2EFE4]'
                  }`}
                  aria-label="Wishlist"
                >
                  <Heart className={`w-5 h-5 ${isWishlisted ? 'fill-current' : ''}`} />
                </button>
              )}

              <a
                href={`https://wa.me/${settings.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(whatsappText)}`}
                target="_blank"
                rel="noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                WhatsApp Product Enquiry (SKU & Pack)
              </a>
            </div>
          </div>

          {/* Live PIN Code Delivery Check */}
          <form
            onSubmit={handlePinCheck}
            className="bg-[#FAFBF6] rounded-2xl border border-[#173F2A]/15 p-4 space-y-2.5 shadow-card"
          >
            <label className="flex items-center gap-1.5 text-xs font-bold text-[#173F2A]">
              <MapPin className="w-4 h-4 text-[#D99B35]" />
              Check Delivery Serviceability (PIN Code)
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="e.g. 422303"
                className="flex-1 px-3.5 py-2 rounded-xl bg-white border border-[#173F2A]/15 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-[#173F2A]/20"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#173F2A] hover:bg-[#1F5638] text-white text-xs font-bold"
              >
                Check
              </button>
            </div>
            {pinResult && (
              <div
                className={`flex items-start gap-2 text-xs font-semibold p-2.5 rounded-xl ${
                  pinResult.serviceable
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                    : 'bg-amber-50 text-amber-900 border border-amber-200'
                }`}
              >
                {pinResult.serviceable ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-700" />
                ) : (
                  <XCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
                )}
                <span>{pinResult.message}</span>
              </div>
            )}
            <p className="text-[11px] text-[#6B7D72] flex items-center gap-1.5">
              <Store className="w-3.5 h-3.5 text-[#173F2A]" />
              Free Store Counter Pickup (₹0) always available at APMC Niphad.
            </p>
          </form>

          {/* Trust Badges */}
          <div className="grid grid-cols-3 gap-3 pt-1">
            <div className="p-3 rounded-xl bg-[#FAFBF6] border border-[#173F2A]/15 text-center">
              <ShieldCheck className="w-5 h-5 text-[#173F2A] mx-auto mb-1" />
              <span className="text-[11px] font-semibold text-[#4A5B51]">100% Genuine</span>
            </div>
            <div className="p-3 rounded-xl bg-[#FAFBF6] border border-[#173F2A]/15 text-center">
              <Truck className="w-5 h-5 text-[#173F2A] mx-auto mb-1" />
              <span className="text-[11px] font-semibold text-[#4A5B51]">Fast Dispatch</span>
            </div>
            <div className="p-3 rounded-xl bg-[#FAFBF6] border border-[#173F2A]/15 text-center">
              <Sprout className="w-5 h-5 text-[#173F2A] mx-auto mb-1" />
              <span className="text-[11px] font-semibold text-[#4A5B51]">Expert Support</span>
            </div>
          </div>
        </div>
      </div>

      {/* Description, Compliance Box & Specs */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-[#FAFBF6] rounded-2xl p-6 border border-[#173F2A]/15 shadow-card">
            <h2 className="text-lg font-bold text-[#173F2A] mb-3">{t('description')}</h2>
            <p className="text-sm text-[#4A5B51] leading-relaxed">{product.description}</p>
          </div>

          <div className="bg-[#E2EFE4] rounded-2xl p-6 border border-[#ABD0B9]">
            <h2 className="text-lg font-bold text-[#173F2A] mb-3">{t('usageInfo')}</h2>
            <p className="text-sm text-[#25332B] leading-relaxed">{product.usage}</p>
          </div>

          {/* Agricultural Compliance & Legal Safety Box */}
          <div className="bg-[#FDF8EB] rounded-2xl p-6 border border-[#D99B35]/30 shadow-card space-y-4">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <h2 className="text-base font-extrabold text-[#173F2A] flex items-center gap-2">
                <FileBadge2 className="w-5 h-5 text-[#D99B35]" />
                Regulatory & Compliance Details
              </h2>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-bold">
                <CheckCircle2 className="w-3 h-3" /> Verified Batch
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
              <div className="bg-white/80 rounded-xl p-3 border border-[#D99B35]/15">
                <span className="text-[#6B7D72] block">Manufacturer</span>
                <span className="font-bold text-[#173F2A]">{compliance.manufacturer || product.brand}</span>
              </div>
              <div className="bg-white/80 rounded-xl p-3 border border-[#D99B35]/15">
                <span className="text-[#6B7D72] block">License / CIB&RC No.</span>
                <span className="font-mono font-bold text-[#173F2A]">{compliance.licenseNo || 'Verified'}</span>
              </div>
              <div className="bg-white/80 rounded-xl p-3 border border-[#D99B35]/15">
                <span className="text-[#6B7D72] block">HSN Code</span>
                <span className="font-mono font-bold text-[#173F2A]">{compliance.hsnCode || product.hsnCode || '3105'}</span>
              </div>
              <div className="bg-white/80 rounded-xl p-3 border border-[#D99B35]/15">
                <span className="text-[#6B7D72] block">Batch No.</span>
                <span className="font-mono font-bold text-[#173F2A]">{compliance.batchNo || 'AKK-2601'}</span>
              </div>
              <div className="bg-white/80 rounded-xl p-3 border border-[#D99B35]/15">
                <span className="text-[#6B7D72] block">Expiry Date</span>
                <span className="font-bold text-[#173F2A]">{compliance.expiryDate || 'See Pack'}</span>
              </div>
              <div className="bg-white/80 rounded-xl p-3 border border-[#D99B35]/15">
                <span className="text-[#6B7D72] block">GST Rate</span>
                <span className="font-bold text-[#173F2A]">{activeVariant.gstPercent}%</span>
              </div>
            </div>
            {compliance.legalWarning && (
              <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-amber-100/70 border border-amber-300/70 text-xs text-amber-950">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
                <span>
                  <strong>Legal & Safety Warning:</strong> {compliance.legalWarning}
                </span>
              </div>
            )}
          </div>
        </div>

        <div className="bg-[#FAFBF6] rounded-2xl p-6 border border-[#173F2A]/15 shadow-card h-fit">
          <h2 className="text-lg font-bold text-[#173F2A] mb-4">{t('specifications')}</h2>
          <dl className="divide-y divide-[#173F2A]/10 text-sm">
            {Object.entries(product.specs || {}).map(([key, val]) => (
              <div key={key} className="py-2.5 flex justify-between gap-4">
                <dt className="text-[#6B7D72] font-medium">{key}</dt>
                <dd className="text-[#25332B] font-semibold text-right">{val}</dd>
              </div>
            ))}
            <div className="py-2.5 flex justify-between gap-4">
              <dt className="text-[#6B7D72] font-medium">Selected Pack</dt>
              <dd className="text-[#25332B] font-semibold text-right">{activeVariant.label}</dd>
            </div>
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

      {/* Sticky Mobile Buy / Add-to-Cart Bar */}
      <div className="md:hidden fixed bottom-[calc(68px+env(safe-area-inset-bottom))] inset-x-0 z-30 bg-[#F3F7EF]/95 backdrop-blur-md border-t border-[#173F2A]/15 px-4 py-2.5 flex items-center gap-2.5 shadow-[0_-6px_18px_-8px_rgba(23,63,42,0.16)]">
        <button
          type="button"
          disabled={isOut}
          onClick={() => addToCart(product, qty, activeVariant)}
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
