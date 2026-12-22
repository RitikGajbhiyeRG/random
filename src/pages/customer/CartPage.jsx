import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Trash2, Minus, Plus, ShoppingBag, ArrowRight, TicketPercent, X, MessageCircle } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useLanguage } from '../../context/LanguageContext';
import { ImageWithFallback } from '../../components/ui/ImageWithFallback';
import { EmptyState } from '../../components/ui/EmptyState';

export function CartPage() {
  const {
    cartDetails,
    updateCartQty,
    removeFromCart,
    appliedCoupon,
    setAppliedCoupon,
    validateCoupon,
    settings,
  } = useApp();
  const { t, getLocalized } = useLanguage();
  const [couponInput, setCouponInput] = useState('');

  const handleApplyCoupon = (e) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    if (validateCoupon(couponInput)) {
      setCouponInput('');
    }
  };

  if (cartDetails.items.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16">
        <EmptyState
          icon={ShoppingBag}
          title={t('emptyCartTitle')}
          description={t('emptyCartDesc')}
          action={
            <Link
              to="/products"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#173F2A] text-white font-bold text-sm hover:bg-[#1F5638]"
            >
              {t('continueShopping')}
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 pb-24 lg:pb-10">
      <h1 className="text-2xl sm:text-3xl font-extrabold text-[#173F2A] mb-5 sm:mb-8">
        {t('shoppingCart')} ({cartDetails.itemCount})
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
        {/* Cart Items */}
        <div className="lg:col-span-2 space-y-3 sm:space-y-4">
          {cartDetails.items.map(({ product, quantity, lineTotal, lineMrp }) => {
            const title = getLocalized(product.name);
            return (
              <div
                key={product.id}
                className="bg-white rounded-2xl border border-[#173F2A]/10 p-3.5 sm:p-5 flex items-start sm:items-center gap-3.5 sm:gap-4 shadow-card"
              >
                <Link
                  to={`/product/${product.id}`}
                  className="w-20 h-20 sm:w-24 sm:h-24 rounded-xl overflow-hidden bg-[#F5F3E9] shrink-0"
                >
                  <ImageWithFallback
                    src={product.images?.[0]}
                    alt={title}
                    className="w-full h-full object-cover"
                  />
                </Link>

                <div className="flex-1 min-w-0 flex flex-col sm:flex-row sm:items-center gap-2.5 sm:gap-4">
                  <div className="flex-1 min-w-0">
                    <span className="text-[11px] font-semibold uppercase tracking-wide text-[#6B7D72]">
                      {product.brand}
                    </span>
                    <Link to={`/product/${product.id}`}>
                      <h3 className="text-sm sm:text-base font-bold text-[#173F2A] hover:text-[#2E754D] line-clamp-2 sm:truncate leading-snug">
                        {title}
                      </h3>
                    </Link>
                    <div className="flex items-baseline gap-2 mt-0.5">
                      <span className="text-sm font-bold text-[#173F2A] tabular-nums">
                        ₹{product.price.toLocaleString('en-IN')}
                      </span>
                      {product.mrp > product.price && (
                        <span className="text-xs text-[#6B7D72] line-through tabular-nums">
                          ₹{product.mrp.toLocaleString('en-IN')}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-3 sm:gap-4 justify-between sm:justify-end">
                    <div className="inline-flex items-center rounded-full border border-[#173F2A]/20 bg-[#FCFCF8]">
                      <button
                        type="button"
                        onClick={() => updateCartQty(product.id, quantity - 1)}
                        className="p-1.5 sm:p-2 text-[#173F2A] hover:bg-[#F5F3E9] rounded-l-full"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-8 sm:w-10 text-center text-sm font-bold tabular-nums">
                        {quantity}
                      </span>
                      <button
                        type="button"
                        disabled={quantity >= product.stock}
                        onClick={() => updateCartQty(product.id, quantity + 1)}
                        className="p-1.5 sm:p-2 text-[#173F2A] hover:bg-[#F5F3E9] rounded-r-full disabled:opacity-40"
                        aria-label="Increase quantity"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="flex items-center gap-2 sm:gap-3">
                      <div className="text-right min-w-[68px] sm:min-w-[80px]">
                        <p className="text-sm sm:text-base font-extrabold text-[#173F2A] tabular-nums">
                          ₹{lineTotal.toLocaleString('en-IN')}
                        </p>
                        {lineMrp > lineTotal && (
                          <p className="text-[10px] sm:text-[11px] text-emerald-700 font-semibold tabular-nums">
                            Saved ₹{(lineMrp - lineTotal).toLocaleString('en-IN')}
                          </p>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => removeFromCart(product.id)}
                        className="p-1.5 sm:p-2 rounded-full text-red-600 hover:bg-red-50 transition-colors"
                        aria-label={t('remove')}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}

          <div className="pt-2">
            <Link
              to="/products"
              className="text-sm font-bold text-[#173F2A] hover:text-[#D99B35] inline-flex items-center gap-1.5"
            >
              ← {t('continueShopping')}
            </Link>
          </div>
        </div>

        {/* Summary Card */}
        <div className="bg-white rounded-2xl border border-[#173F2A]/10 p-6 shadow-card h-fit space-y-5">
          <h2 className="text-lg font-extrabold text-[#173F2A]">{t('orderSummary')}</h2>

          {/* Coupon Form */}
          <form onSubmit={handleApplyCoupon} className="space-y-2">
            <label className="text-xs font-bold text-[#4A5B51] flex items-center gap-1.5">
              <TicketPercent className="w-4 h-4 text-[#D99B35]" />
              {t('applyCoupon')}
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value)}
                placeholder={t('couponPlaceholder')}
                className="flex-1 px-3 py-2 rounded-xl bg-[#F5F3E9]/80 border border-[#173F2A]/15 text-base sm:text-sm uppercase focus:outline-none"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#173F2A] text-white text-xs font-bold hover:bg-[#1F5638]"
              >
                {t('apply')}
              </button>
            </div>
            {appliedCoupon && (
              <div className="flex items-center justify-between bg-emerald-50 border border-emerald-200 px-3 py-2 rounded-xl text-xs font-semibold text-emerald-800">
                <span>Applied: {appliedCoupon.code}</span>
                <button type="button" onClick={() => setAppliedCoupon(null)}>
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </form>

          <div className="space-y-2.5 text-sm border-t border-[#173F2A]/10 pt-4">
            <div className="flex justify-between">
              <span className="text-[#4A5B51]">{t('subtotal')}</span>
              <span className="font-semibold">₹{cartDetails.subtotal.toLocaleString('en-IN')}</span>
            </div>
            {cartDetails.productSavings > 0 && (
              <div className="flex justify-between text-emerald-700">
                <span>MRP {t('discount')}</span>
                <span className="font-semibold">
                  -₹{cartDetails.productSavings.toLocaleString('en-IN')}
                </span>
              </div>
            )}
            {cartDetails.couponDiscount > 0 && (
              <div className="flex justify-between text-emerald-700">
                <span>{t('couponDiscount')}</span>
                <span className="font-semibold">
                  -₹{cartDetails.couponDiscount.toLocaleString('en-IN')}
                </span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-[#4A5B51]">{t('deliveryCharges')}</span>
              <span className="font-semibold">
                {cartDetails.deliveryCharge === 0 ? (
                  <span className="text-emerald-700 font-bold">{t('free')}</span>
                ) : (
                  `₹${cartDetails.deliveryCharge}`
                )}
              </span>
            </div>
            {cartDetails.deliveryCharge > 0 && (
              <p className="text-[11px] text-[#6B7D72]">
                Add ₹{(settings.freeDeliveryThreshold - cartDetails.subtotal).toLocaleString('en-IN')} more for free delivery.
              </p>
            )}
          </div>

          <div className="border-t border-[#173F2A]/15 pt-4 flex items-center justify-between">
            <span className="text-base font-extrabold text-[#173F2A]">{t('grandTotal')}</span>
            <span className="text-2xl font-extrabold text-[#173F2A]">
              ₹{cartDetails.grandTotal.toLocaleString('en-IN')}
            </span>
          </div>

          <Link
            to="/checkout"
            className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#D99B35] hover:bg-[#EBB95A] text-[#0B1F15] font-extrabold text-sm transition-colors shadow-sm"
          >
            {t('proceedToCheckout')}
            <ArrowRight className="w-4 h-4" />
          </Link>

          <a
            href={`https://wa.me/${settings.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(
              `Namaste ${settings.shopName}, my cart order:\n` +
              cartDetails.items
                .map((i) => `• ${getLocalized(i.product.name)} × ${i.quantity} = ₹${i.lineTotal}`)
                .join('\n') +
              `\nTotal: ₹${cartDetails.grandTotal}`
            )}`}
            target="_blank"
            rel="noreferrer"
            className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm transition-colors"
          >
            <MessageCircle className="w-4 h-4" />
            Order Cart on WhatsApp
          </a>
        </div>
      </div>

      {/* Sticky Mobile Checkout Bar (Amazon.in-style) */}
      <div className="md:hidden fixed bottom-[calc(60px+env(safe-area-inset-bottom))] inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t border-[#173F2A]/12 px-4 py-2.5 flex items-center justify-between gap-3 shadow-[0_-6px_18px_-8px_rgba(23,63,42,0.16)]">
        <div>
          <span className="block text-[10px] font-semibold uppercase tracking-wider text-[#6B7D72]">
            {t('grandTotal')} ({cartDetails.itemCount})
          </span>
          <span className="block text-lg font-extrabold text-[#173F2A] tabular-nums leading-tight">
            ₹{cartDetails.grandTotal.toLocaleString('en-IN')}
          </span>
        </div>
        <Link
          to="/checkout"
          className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#D99B35] text-[#0B1F15] font-extrabold text-sm shadow-sm shrink-0"
        >
          {t('proceedToCheckout')}
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}
