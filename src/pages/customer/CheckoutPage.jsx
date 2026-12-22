import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, CreditCard, Banknote, ShieldAlert, ArrowRight, ShoppingBag } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useLanguage } from '../../context/LanguageContext';
import { EmptyState } from '../../components/ui/EmptyState';

export function CheckoutPage() {
  const { cartDetails, placeOrder, savedAddresses, saveAddress, currentUser } = useApp();
  const { t, getLocalized } = useLanguage();
  const [saveForFuture, setSaveForFuture] = useState(true);

  const [form, setForm] = useState({
    fullName: currentUser?.name || '',
    mobile: currentUser?.mobile || '',
    email: currentUser?.email || '',
    address: '',
    village: '',
    district: '',
    state: 'Maharashtra',
    pinCode: '',
    deliveryType: 'Home Delivery',
    paymentMethod: 'Cash on Delivery',
  });
  const [errors, setErrors] = useState({});
  const [confirmedOrder, setConfirmedOrder] = useState(null);

  const validate = () => {
    const e = {};
    if (!form.fullName.trim()) e.fullName = 'Full name is required';
    if (!/^[6-9]\d{9}$/.test(form.mobile.trim())) e.mobile = 'Enter a valid 10-digit Indian mobile number';
    if (!form.email.trim() || !form.email.includes('@')) e.email = 'Valid email is required';
    if (!form.address.trim()) e.address = 'Full address is required';
    if (!form.village.trim()) e.village = 'Village / City is required';
    if (!form.district.trim()) e.district = 'District is required';
    if (!form.state.trim()) e.state = 'State is required';
    if (!/^\d{6}$/.test(form.pinCode.trim())) e.pinCode = 'Enter a valid 6-digit PIN code';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    if (saveForFuture) {
      saveAddress({
        label: `${form.village} (${form.fullName.split(' ')[0]})`,
        fullName: form.fullName,
        mobile: form.mobile,
        email: form.email,
        address: form.address,
        village: form.village,
        district: form.district,
        state: form.state,
        pinCode: form.pinCode,
      });
    }
    const order = placeOrder(form);
    setConfirmedOrder(order);
  };

  if (confirmedOrder) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-14">
        <div className="bg-white rounded-3xl border border-[#173F2A]/15 p-8 sm:p-10 text-center shadow-card space-y-5">
          <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-9 h-9" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#173F2A]">
            {t('orderConfirmedTitle')}
          </h1>
          <p className="text-sm text-[#4A5B51] max-w-md mx-auto">{t('orderConfirmedDesc')}</p>

          <div className="bg-[#F5F3E9] rounded-2xl p-5 text-left text-sm space-y-2 border border-[#173F2A]/10">
            <div className="flex justify-between">
              <span className="text-[#6B7D72]">{t('orderId')}</span>
              <span className="font-mono font-bold text-[#173F2A]">{confirmedOrder.id}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#6B7D72]">{t('paymentMethod')}</span>
              <span className="font-semibold">{confirmedOrder.paymentMethod}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#6B7D72]">{t('grandTotal')}</span>
              <span className="font-extrabold text-[#173F2A]">
                ₹{confirmedOrder.total.toLocaleString('en-IN')}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link
              to={currentUser ? '/orders' : '/account'}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#173F2A] text-white font-bold text-sm hover:bg-[#1F5638]"
            >
              {currentUser ? t('trackOrder') : 'Sign In to Track Order'} <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/products"
              className="px-6 py-3 rounded-xl bg-[#F5F3E9] text-[#173F2A] font-bold text-sm hover:bg-[#EAE5D3]"
            >
              {t('continueShopping')}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (cartDetails.items.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16">
        <EmptyState
          icon={ShoppingBag}
          title={t('emptyCartTitle')}
          description={t('emptyCartDesc')}
          action={
            <Link to="/products" className="px-6 py-3 rounded-xl bg-[#173F2A] text-white font-bold text-sm">
              {t('continueShopping')}
            </Link>
          }
        />
      </div>
    );
  }

  const InputField = ({ label, name, type = 'text', placeholder, inputMode, autoComplete }) => (
    <div>
      <label className="block text-xs font-bold text-[#25332B] mb-1.5">{label} *</label>
      <input
        type={type}
        inputMode={inputMode}
        autoComplete={autoComplete}
        value={form[name]}
        onChange={(e) => {
          setForm((prev) => ({ ...prev, [name]: e.target.value }));
          if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
        }}
        placeholder={placeholder}
        className={`w-full px-3.5 py-2.5 rounded-xl bg-[#FCFCF8] border text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#173F2A]/20 ${
          errors[name] ? 'border-red-400' : 'border-[#173F2A]/15'
        }`}
      />
      {errors[name] && <p className="text-xs text-red-600 mt-1">{errors[name]}</p>}
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
      <h1 className="text-2xl sm:text-3xl font-extrabold text-[#173F2A] mb-8">
        {t('checkoutTitle')}
      </h1>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          {/* Customer Details */}
          <div className="bg-white rounded-2xl border border-[#173F2A]/10 p-6 shadow-card space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-bold text-[#173F2A]">{t('shippingDetails')}</h2>
              {savedAddresses.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {savedAddresses.map((addr) => (
                    <button
                      key={addr.id}
                      type="button"
                      onClick={() =>
                        setForm((prev) => ({
                          ...prev,
                          fullName: addr.fullName,
                          mobile: addr.mobile,
                          email: addr.email,
                          address: addr.address,
                          village: addr.village,
                          district: addr.district,
                          state: addr.state,
                          pinCode: addr.pinCode,
                        }))
                      }
                      className="px-3 py-1 rounded-lg bg-[#EEF5F0] hover:bg-[#D5E6DB] text-[#173F2A] text-xs font-bold transition-colors"
                    >
                      Use: {addr.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <InputField label={t('fullName')} name="fullName" placeholder="e.g. Rameshwar Patil" autoComplete="name" />
              <InputField label={t('mobileNumber')} name="mobile" type="tel" inputMode="numeric" autoComplete="tel" placeholder="10-digit mobile number" />
              <InputField label={t('emailAddress')} name="email" type="email" autoComplete="email" placeholder="farmer@example.com" />
              <InputField label={t('pinCode')} name="pinCode" inputMode="numeric" autoComplete="postal-code" placeholder="e.g. 422303" />
              <div className="sm:col-span-2">
                <InputField label={t('fullAddress')} name="address" autoComplete="street-address" placeholder="Gat No., House/Plot, Landmark" />
              </div>
              <InputField label={t('villageCity')} name="village" placeholder="e.g. Niphad" />
              <InputField label={t('district')} name="district" placeholder="e.g. Nashik" />
              <InputField label={t('state')} name="state" placeholder="Maharashtra" />
              <div>
                <label className="block text-xs font-bold text-[#25332B] mb-1.5">Delivery Option</label>
                <select
                  value={form.deliveryType}
                  onChange={(e) => setForm((p) => ({ ...p, deliveryType: e.target.value }))}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FCFCF8] border border-[#173F2A]/15 text-sm"
                >
                  <option value="Home Delivery">Home / Farm Delivery</option>
                  <option value="Store Pickup">Store Counter Pickup (Niphad)</option>
                </select>
              </div>
              <div className="sm:col-span-2 pt-1">
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#4A5B51] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={saveForFuture}
                    onChange={(e) => setSaveForFuture(e.target.checked)}
                    className="accent-[#173F2A]"
                  />
                  Save this farm address for faster checkout next time
                </label>
              </div>
            </div>
          </div>

          {/* Payment Options */}
          <div className="bg-white rounded-2xl border border-[#173F2A]/10 p-6 shadow-card space-y-4">
            <h2 className="text-lg font-bold text-[#173F2A]">{t('paymentMethod')}</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label
                className={`flex items-start gap-3 p-4 rounded-xl border-2 cursor-pointer transition-all ${
                  form.paymentMethod === 'Cash on Delivery'
                    ? 'border-[#173F2A] bg-[#EEF5F0]/60'
                    : 'border-[#173F2A]/10 hover:border-[#173F2A]/30'
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  value="Cash on Delivery"
                  checked={form.paymentMethod === 'Cash on Delivery'}
                  onChange={(e) => setForm((p) => ({ ...p, paymentMethod: e.target.value }))}
                  className="mt-1 accent-[#173F2A]"
                />
                <div>
                  <div className="flex items-center gap-2 font-bold text-sm text-[#173F2A]">
                    <Banknote className="w-4 h-4 text-[#D99B35]" />
                    Cash on Delivery
                  </div>
                  <p className="text-xs text-[#4A5B51] mt-1">{t('codLabel')}</p>
                </div>
              </label>

              <label
                className={`flex items-start gap-3 p-4 rounded-xl border-2 cursor-pointer transition-all ${
                  form.paymentMethod === 'Online Payment (Demo)'
                    ? 'border-[#173F2A] bg-[#EEF5F0]/60'
                    : 'border-[#173F2A]/10 hover:border-[#173F2A]/30'
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  value="Online Payment (Demo)"
                  checked={form.paymentMethod === 'Online Payment (Demo)'}
                  onChange={(e) => setForm((p) => ({ ...p, paymentMethod: e.target.value }))}
                  className="mt-1 accent-[#173F2A]"
                />
                <div>
                  <div className="flex items-center gap-2 font-bold text-sm text-[#173F2A]">
                    <CreditCard className="w-4 h-4 text-[#D99B35]" />
                    Online Payment (Demo)
                  </div>
                  <p className="text-xs text-[#4A5B51] mt-1">{t('onlineLabel')}</p>
                </div>
              </label>
            </div>

            <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
              <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
              <span>
                Frontend Demonstration Only: No real payment gateway or bank charge occurs. Demo orders are saved locally and visible immediately in My Orders and the Admin Dashboard.
              </span>
            </div>
          </div>
        </div>

        {/* Order Summary */}
        <div className="bg-white rounded-2xl border border-[#173F2A]/10 p-6 shadow-card h-fit space-y-5">
          <h2 className="text-lg font-extrabold text-[#173F2A]">{t('orderSummary')}</h2>
          <div className="divide-y divide-[#173F2A]/10 max-h-64 overflow-y-auto scrollbar-thin">
            {cartDetails.items.map(({ product, quantity, lineTotal }) => (
              <div key={product.id} className="py-3 flex justify-between gap-3 text-sm">
                <div>
                  <p className="font-semibold text-[#25332B]">{getLocalized(product.name)}</p>
                  <p className="text-xs text-[#6B7D72]">Qty: {quantity}</p>
                </div>
                <span className="font-bold text-[#173F2A] shrink-0">
                  ₹{lineTotal.toLocaleString('en-IN')}
                </span>
              </div>
            ))}
          </div>

          <div className="space-y-2 text-sm border-t border-[#173F2A]/10 pt-4">
            <div className="flex justify-between">
              <span className="text-[#4A5B51]">{t('subtotal')}</span>
              <span className="font-semibold">₹{cartDetails.subtotal.toLocaleString('en-IN')}</span>
            </div>
            {cartDetails.couponDiscount > 0 && (
              <div className="flex justify-between text-emerald-700">
                <span>{t('couponDiscount')}</span>
                <span className="font-semibold">-₹{cartDetails.couponDiscount.toLocaleString('en-IN')}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-[#4A5B51]">{t('deliveryCharges')}</span>
              <span className="font-semibold">
                {cartDetails.deliveryCharge === 0 ? t('free') : `₹${cartDetails.deliveryCharge}`}
              </span>
            </div>
          </div>

          <div className="border-t border-[#173F2A]/15 pt-4 flex items-center justify-between">
            <span className="text-base font-extrabold text-[#173F2A]">{t('grandTotal')}</span>
            <span className="text-2xl font-extrabold text-[#173F2A]">
              ₹{cartDetails.grandTotal.toLocaleString('en-IN')}
            </span>
          </div>

          <button
            type="submit"
            className="w-full py-3.5 rounded-xl bg-[#173F2A] hover:bg-[#1F5638] text-white font-extrabold text-sm transition-colors"
          >
            {t('placeOrder')}
          </button>
        </div>
      </form>
    </div>
  );
}
