import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  CreditCard,
  Banknote,
  ShieldAlert,
  ArrowRight,
  ShoppingBag,
  Truck,
  Store,
  AlertTriangle,
  Loader2,
  RefreshCcw,
  FileText,
  KeyRound,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useLanguage } from '../../context/LanguageContext';
import { EmptyState } from '../../components/ui/EmptyState';
import { InvoiceModal } from '../../components/ui/InvoiceModal';

export function CheckoutPage() {
  const {
    cartDetails,
    placeOrder,
    savedAddresses,
    saveAddress,
    currentUser,
    settings,
    checkPin,
    getDeliveryCharge,
    customerOverrides,
  } = useApp();
  const { t, getLocalized } = useLanguage();
  const [saveForFuture, setSaveForFuture] = useState(true);
  const [step, setStep] = useState(1); // 1: Address & Delivery, 2: Payment, 3: Done
  const [paymentState, setPaymentState] = useState('idle'); // idle | verifying | failed
  const [simulateFailure, setSimulateFailure] = useState(false);
  const [invoiceOrder, setInvoiceOrder] = useState(null);
  const [idempotencyKey] = useState(() => `idem-${Date.now()}-${Math.floor(Math.random() * 10000)}`);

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

  const pinStatus = useMemo(() => {
    if (form.pinCode.replace(/\D/g, '').length !== 6) return null;
    return checkPin(form.pinCode);
  }, [form.pinCode, checkPin]);

  const mobileKey = form.mobile.replace(/\D/g, '').slice(-10);
  const customerPolicy = mobileKey.length === 10 ? customerOverrides?.[mobileKey] : null;
  const isSuspended = customerPolicy?.status === 'suspended';
  const codMax = Number(settings.codMaxOrder || 15000);
  const deliveryCharge = getDeliveryCharge(form.deliveryType);
  const finalTotal = Math.max(0, cartDetails.subtotal - cartDetails.couponDiscount + deliveryCharge);
  const isCodAllowed =
    !isSuspended &&
    (customerPolicy?.codEligible !== false) &&
    finalTotal <= codMax;

  const validateAddress = () => {
    const e = {};
    if (!form.fullName.trim()) e.fullName = 'Full name is required';
    if (!/^[6-9]\d{9}$/.test(form.mobile.trim())) e.mobile = 'Enter a valid 10-digit Indian mobile number';
    if (form.email.trim() && !form.email.includes('@')) e.email = 'Enter a valid email address';
    if (!form.address.trim()) e.address = 'Full address is required';
    if (!form.village.trim()) e.village = 'Village / City is required';
    if (!form.district.trim()) e.district = 'District is required';
    if (!form.state.trim()) e.state = 'State is required';
    if (!/^\d{6}$/.test(form.pinCode.trim())) e.pinCode = 'Enter a valid 6-digit PIN code';
    else if (form.deliveryType === 'Home Delivery' && pinStatus && !pinStatus.serviceable) {
      e.pinCode = 'PIN code not serviceable for Home Delivery — switch to Store Pickup (₹0).';
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleProceedToPayment = () => {
    if (!validateAddress()) return;
    if (isSuspended) {
      setErrors({ mobile: 'This account is suspended. Contact store support.' });
      return;
    }
    if (!isCodAllowed && form.paymentMethod === 'Cash on Delivery') {
      setForm((p) => ({ ...p, paymentMethod: 'Online Payment (Demo)' }));
    }
    setStep(2);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const finalizeOrder = () => {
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
    const order = placeOrder(form, { idempotencyKey });
    setConfirmedOrder(order);
    setPaymentState('idle');
    setStep(3);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePlaceOrder = (e) => {
    e.preventDefault();
    if (step === 1) {
      handleProceedToPayment();
      return;
    }
    if (!validateAddress()) {
      setStep(1);
      return;
    }
    if (form.paymentMethod === 'Online Payment (Demo)') {
      setPaymentState('verifying');
      setTimeout(() => {
        if (simulateFailure) {
          setPaymentState('failed');
        } else {
          finalizeOrder();
        }
      }, 1200);
    } else {
      finalizeOrder();
    }
  };

  const StepIndicator = () => (
    <div className="flex items-center justify-center gap-2 sm:gap-4 mb-6 sm:mb-8">
      {[
        { num: 1, label: 'Address & Delivery' },
        { num: 2, label: 'Payment' },
        { num: 3, label: 'Confirmed' },
      ].map((s, idx) => {
        const active = step === s.num;
        const done = step > s.num;
        return (
          <React.Fragment key={s.num}>
            <div className="flex items-center gap-2">
              <span
                className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full text-xs font-extrabold flex items-center justify-center border-2 transition-colors ${
                  done || active
                    ? 'bg-[#173F2A] border-[#173F2A] text-[#FAE9C6]'
                    : 'bg-[#FAFBF6] border-[#173F2A]/25 text-[#6B7D72]'
                }`}
              >
                {done ? <CheckCircle2 className="w-4 h-4" /> : s.num}
              </span>
              <span
                className={`text-xs sm:text-sm font-bold hidden sm:inline ${
                  done || active ? 'text-[#173F2A]' : 'text-[#6B7D72]'
                }`}
              >
                {s.label}
              </span>
            </div>
            {idx < 2 && (
              <div
                className={`h-0.5 w-8 sm:w-14 rounded-full ${step > s.num ? 'bg-[#173F2A]' : 'bg-[#173F2A]/15'}`}
              />
            )}
          </React.Fragment>
        );
      })}
    </div>
  );

  if (confirmedOrder) {
    const isPickup = confirmedOrder.deliveryType === 'Store Pickup';
    const isCodHold = confirmedOrder.orderStatus === 'COD Pending Confirmation';
    return (
      <div className="max-w-2xl mx-auto px-4 py-10 sm:py-14">
        <StepIndicator />
        <div className="bg-[#FAFBF6] rounded-3xl border border-[#173F2A]/15 p-7 sm:p-10 text-center shadow-card space-y-5">
          <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-9 h-9" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#173F2A]">
            {t('orderConfirmedTitle')}
          </h1>
          <p className="text-sm text-[#4A5B51] max-w-md mx-auto">
            {isCodHold
              ? 'Your COD order is placed and held as "COD Pending Confirmation". Our team will confirm shortly before packing.'
              : t('orderConfirmedDesc')}
          </p>

          {isPickup && confirmedOrder.pickupRef && (
            <div className="rounded-2xl bg-[#FDF6E7] border-2 border-[#D99B35]/50 p-4 space-y-1.5 text-center">
              <p className="text-xs font-extrabold uppercase tracking-wider text-[#926015] flex items-center justify-center gap-1.5">
                <KeyRound className="w-4 h-4" /> Store Counter Pickup Credentials
              </p>
              <div className="flex items-center justify-center gap-6 pt-1">
                <div>
                  <span className="block text-[11px] text-[#6B7D72]">Pickup Ref</span>
                  <span className="text-lg font-mono font-extrabold text-[#173F2A]">
                    {confirmedOrder.pickupRef}
                  </span>
                </div>
                <div className="h-8 w-px bg-[#D99B35]/40" />
                <div>
                  <span className="block text-[11px] text-[#6B7D72]">Counter OTP</span>
                  <span className="text-2xl font-mono font-extrabold text-[#173F2A] tracking-widest">
                    {confirmedOrder.pickupOtp}
                  </span>
                </div>
              </div>
              <p className="text-[11px] text-[#4A5B51] pt-1">{settings.pickupInstructions}</p>
            </div>
          )}

          <div className="bg-[#F4EDE0] rounded-2xl p-5 text-left text-sm space-y-2 border border-[#D99B35]/20">
            <div className="flex justify-between">
              <span className="text-[#6B7D72]">{t('orderId')}</span>
              <span className="font-mono font-bold text-[#173F2A]">{confirmedOrder.id}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#6B7D72]">Invoice No.</span>
              <span className="font-mono font-semibold text-[#173F2A]">{confirmedOrder.invoiceNo}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#6B7D72]">Delivery</span>
              <span className="font-semibold">{confirmedOrder.deliveryType}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#6B7D72]">{t('paymentMethod')}</span>
              <span className="font-semibold">{confirmedOrder.paymentMethod}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#6B7D72]">Status</span>
              <span className="font-bold text-[#173F2A]">{confirmedOrder.orderStatus}</span>
            </div>
            <div className="flex justify-between pt-2 border-t border-[#173F2A]/10">
              <span className="text-[#6B7D72] font-bold">{t('grandTotal')}</span>
              <span className="font-extrabold text-[#173F2A]">
                ₹{confirmedOrder.total.toLocaleString('en-IN')}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => setInvoiceOrder(confirmedOrder)}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-[#173F2A]/20 bg-white text-[#173F2A] font-bold text-sm hover:bg-[#E2EFE4]"
            >
              <FileText className="w-4 h-4" /> View GST Invoice
            </button>
            <Link
              to={currentUser ? '/orders' : '/account'}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#173F2A] text-white font-bold text-sm hover:bg-[#1F5638]"
            >
              {currentUser ? t('trackOrder') : 'Sign In to Track Order'} <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/products"
              className="px-6 py-3 rounded-xl bg-[#E2EFE4] text-[#173F2A] font-bold text-sm hover:bg-[#D1E5D5]"
            >
              {t('continueShopping')}
            </Link>
          </div>
        </div>
        <InvoiceModal order={invoiceOrder} onClose={() => setInvoiceOrder(null)} />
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

  const InputField = ({ label, name, type = 'text', placeholder, inputMode, autoComplete, required = true }) => (
    <div>
      <label className="block text-xs font-bold text-[#25332B] mb-1.5">
        {label} {required ? '*' : '(Optional)'}
      </label>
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
        className={`w-full px-3.5 py-2.5 rounded-xl bg-white border text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#173F2A]/20 ${
          errors[name] ? 'border-red-400' : 'border-[#173F2A]/15'
        }`}
      />
      {errors[name] && <p className="text-xs text-red-600 mt-1">{errors[name]}</p>}
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
      <h1 className="text-2xl sm:text-3xl font-extrabold text-[#173F2A] text-center mb-4">
        {t('checkoutTitle')}
      </h1>
      <StepIndicator />

      <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          {/* STEP 1: Address & Delivery Routing */}
          {step === 1 && (
            <>
              <div className="bg-[#FAFBF6] rounded-2xl border border-[#173F2A]/15 p-6 shadow-card space-y-5">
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
                              email: addr.email || '',
                              address: addr.address,
                              village: addr.village,
                              district: addr.district,
                              state: addr.state,
                              pinCode: addr.pinCode,
                            }))
                          }
                          className="px-3 py-1 rounded-lg bg-[#E2EFE4] hover:bg-[#CEE3D2] text-[#173F2A] text-xs font-bold transition-colors"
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
                  <InputField label={t('emailAddress')} name="email" type="email" autoComplete="email" placeholder="farmer@example.com" required={false} />
                  <InputField label={t('pinCode')} name="pinCode" inputMode="numeric" autoComplete="postal-code" placeholder="e.g. 422303" />
                  <div className="sm:col-span-2">
                    <InputField label={t('fullAddress')} name="address" autoComplete="street-address" placeholder="Gat No., House/Plot, Landmark" />
                  </div>
                  <InputField label={t('villageCity')} name="village" placeholder="e.g. Niphad" />
                  <InputField label={t('district')} name="district" placeholder="e.g. Nashik" />
                  <InputField label={t('state')} name="state" placeholder="Maharashtra" />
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

              {/* Dual Delivery Selection Cards + Live PIN Routing */}
              <div className="bg-[#FAFBF6] rounded-2xl border border-[#173F2A]/15 p-6 shadow-card space-y-4">
                <h2 className="text-lg font-bold text-[#173F2A]">Choose Delivery Option</h2>

                {pinStatus && !pinStatus.serviceable && (
                  <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl bg-amber-50 border border-amber-300 text-xs text-amber-950">
                    <span className="flex items-start gap-2 font-semibold">
                      <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                      {pinStatus.message}
                    </span>
                    <button
                      type="button"
                      onClick={() => setForm((p) => ({ ...p, deliveryType: 'Store Pickup' }))}
                      className="px-3 py-1.5 rounded-lg bg-[#173F2A] text-white font-bold shrink-0"
                    >
                      Switch to Store Pickup
                    </button>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <button
                    type="button"
                    disabled={pinStatus && !pinStatus.serviceable}
                    onClick={() => setForm((p) => ({ ...p, deliveryType: 'Home Delivery' }))}
                    className={`text-left p-4 rounded-2xl border-2 transition-all ${
                      form.deliveryType === 'Home Delivery'
                        ? 'border-[#173F2A] bg-[#E2EFE4]/70'
                        : 'border-[#173F2A]/15 bg-white hover:border-[#173F2A]/40'
                    } ${pinStatus && !pinStatus.serviceable ? 'opacity-50 cursor-not-allowed' : ''}`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-2 font-extrabold text-sm text-[#173F2A]">
                        <Truck className="w-4 h-4 text-[#D99B35]" />
                        Home / Farm Delivery
                      </span>
                      <span className="text-xs font-extrabold text-[#173F2A]">
                        {cartDetails.deliveryCharge === 0 ? 'FREE' : `₹${cartDetails.deliveryCharge}`}
                      </span>
                    </div>
                    <p className="text-xs text-[#4A5B51] mt-1.5">
                      {pinStatus?.serviceable
                        ? `Serviceable for PIN ${pinStatus.pin} (24–48 hrs dispatch).`
                        : `Local dispatch within 24–48 hrs. Free above ₹${settings.freeDeliveryThreshold.toLocaleString('en-IN')}.`}
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setForm((p) => ({ ...p, deliveryType: 'Store Pickup' }));
                      setErrors((e) => ({ ...e, pinCode: '' }));
                    }}
                    className={`text-left p-4 rounded-2xl border-2 transition-all ${
                      form.deliveryType === 'Store Pickup'
                        ? 'border-[#173F2A] bg-[#E2EFE4]/70'
                        : 'border-[#173F2A]/15 bg-white hover:border-[#173F2A]/40'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-2 font-extrabold text-sm text-[#173F2A]">
                        <Store className="w-4 h-4 text-[#D99B35]" />
                        Store Counter Pickup
                      </span>
                      <span className="text-xs font-extrabold text-emerald-700">₹0 FREE</span>
                    </div>
                    <p className="text-xs text-[#4A5B51] mt-1.5">
                      Instant Pickup Reference + 4-digit OTP. Collect at APMC Market Yard, Niphad.
                    </p>
                  </button>
                </div>

                {form.deliveryType === 'Store Pickup' && (
                  <p className="text-xs text-[#173F2A] bg-[#FDF6E7] border border-[#D99B35]/30 rounded-xl p-3 font-medium">
                    <strong>Pickup Instructions:</strong> {settings.pickupInstructions}
                  </p>
                )}

                <button
                  type="button"
                  onClick={handleProceedToPayment}
                  className="w-full py-3.5 rounded-xl bg-[#173F2A] hover:bg-[#1F5638] text-white font-extrabold text-sm inline-flex items-center justify-center gap-2 transition-colors"
                >
                  Continue to Payment <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </>
          )}

          {/* STEP 2: Payment & Verification/Retry */}
          {step === 2 && (
            <div className="bg-[#FAFBF6] rounded-2xl border border-[#173F2A]/15 p-6 shadow-card space-y-5">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-lg font-bold text-[#173F2A]">{t('paymentMethod')}</h2>
                <button
                  type="button"
                  onClick={() => {
                    setStep(1);
                    setPaymentState('idle');
                  }}
                  className="text-xs font-bold text-[#173F2A] underline"
                >
                  ← Edit Address / Delivery
                </button>
              </div>

              {paymentState === 'verifying' ? (
                <div className="py-10 text-center space-y-3 bg-[#E2EFE4]/50 rounded-2xl border border-[#173F2A]/15">
                  <Loader2 className="w-10 h-10 text-[#173F2A] animate-spin mx-auto" />
                  <h3 className="text-base font-extrabold text-[#173F2A]">Verifying Payment…</h3>
                  <p className="text-xs text-[#4A5B51]">
                    Simulating secure server-side payment signature check. Please wait.
                  </p>
                </div>
              ) : paymentState === 'failed' ? (
                <div className="p-6 rounded-2xl bg-red-50 border border-red-200 text-center space-y-4">
                  <AlertTriangle className="w-10 h-10 text-red-600 mx-auto" />
                  <div>
                    <h3 className="text-base font-extrabold text-red-900">Payment Verification Failed</h3>
                    <p className="text-xs text-red-800 mt-1">
                      No duplicate order was created. Retry cleanly or switch to Cash on Delivery.
                    </p>
                  </div>
                  <div className="flex flex-wrap justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setSimulateFailure(false);
                        setPaymentState('verifying');
                        setTimeout(finalizeOrder, 900);
                      }}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#173F2A] text-white text-xs font-bold hover:bg-[#1F5638]"
                    >
                      <RefreshCcw className="w-3.5 h-3.5" /> Retry Payment
                    </button>
                    {isCodAllowed && (
                      <button
                        type="button"
                        onClick={() => {
                          setForm((p) => ({ ...p, paymentMethod: 'Cash on Delivery' }));
                          setPaymentState('idle');
                        }}
                        className="px-5 py-2.5 rounded-xl bg-white border border-[#173F2A]/20 text-[#173F2A] text-xs font-bold"
                      >
                        Switch to COD
                      </button>
                    )}
                  </div>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <label
                      className={`flex items-start gap-3 p-4 rounded-xl border-2 transition-all ${
                        !isCodAllowed
                          ? 'opacity-50 cursor-not-allowed border-stone-200 bg-stone-50'
                          : form.paymentMethod === 'Cash on Delivery'
                          ? 'border-[#173F2A] bg-[#E2EFE4]/70 cursor-pointer'
                          : 'border-[#173F2A]/15 bg-white hover:border-[#173F2A]/35 cursor-pointer'
                      }`}
                    >
                      <input
                        type="radio"
                        name="paymentMethod"
                        value="Cash on Delivery"
                        disabled={!isCodAllowed}
                        checked={form.paymentMethod === 'Cash on Delivery'}
                        onChange={(e) => setForm((p) => ({ ...p, paymentMethod: e.target.value }))}
                        className="mt-1 accent-[#173F2A]"
                      />
                      <div>
                        <div className="flex items-center gap-2 font-bold text-sm text-[#173F2A]">
                          <Banknote className="w-4 h-4 text-[#D99B35]" />
                          Cash on Delivery
                        </div>
                        <p className="text-xs text-[#4A5B51] mt-1">
                          {isCodAllowed
                            ? 'Held as "COD Pending Confirmation" until admin phone verification.'
                            : finalTotal > codMax
                            ? `Unavailable above ₹${codMax.toLocaleString('en-IN')}.`
                            : 'COD is disabled for this account.'}
                        </p>
                      </div>
                    </label>

                    <label
                      className={`flex items-start gap-3 p-4 rounded-xl border-2 cursor-pointer transition-all ${
                        form.paymentMethod === 'Online Payment (Demo)'
                          ? 'border-[#173F2A] bg-[#E2EFE4]/70'
                          : 'border-[#173F2A]/15 bg-white hover:border-[#173F2A]/35'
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
                          Online Payment / UPI (Demo)
                        </div>
                        <p className="text-xs text-[#4A5B51] mt-1">{t('onlineLabel')}</p>
                      </div>
                    </label>
                  </div>

                  {form.paymentMethod === 'Online Payment (Demo)' && (
                    <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#4A5B51] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={simulateFailure}
                        onChange={(e) => setSimulateFailure(e.target.checked)}
                        className="accent-red-600"
                      />
                      Simulate payment failure once (test Retry Payment flow)
                    </label>
                  )}

                  <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
                    <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
                    <span>
                      Frontend Demonstration Only: Simulates idempotent checkout, COD verification hold, Pickup Ref/OTP, and payment failure/retry. Real Razorpay charges require backend keys.
                    </span>
                  </div>
                </>
              )}
            </div>
          )}
        </div>

        {/* Order Summary Sidebar */}
        <div className="bg-[#FAFBF6] rounded-2xl border border-[#173F2A]/15 p-6 shadow-card h-fit space-y-5">
          <h2 className="text-lg font-extrabold text-[#173F2A]">{t('orderSummary')}</h2>
          <div className="divide-y divide-[#173F2A]/10 max-h-64 overflow-y-auto scrollbar-thin">
            {cartDetails.items.map(({ product, variant, variantId, quantity, lineTotal }) => (
              <div key={`${product.id}-${variantId}`} className="py-3 flex justify-between gap-3 text-sm">
                <div>
                  <p className="font-semibold text-[#25332B]">{getLocalized(product.name)}</p>
                  <p className="text-xs text-[#6B7D72]">
                    {variant?.label ? `${variant.label} • ` : ''}Qty: {quantity}
                  </p>
                </div>
                <span className="font-bold text-[#173F2A] shrink-0 tabular-nums">
                  ₹{lineTotal.toLocaleString('en-IN')}
                </span>
              </div>
            ))}
          </div>

          <div className="space-y-2 text-sm border-t border-[#173F2A]/10 pt-4">
            <div className="flex justify-between">
              <span className="text-[#4A5B51]">{t('subtotal')}</span>
              <span className="font-semibold tabular-nums">₹{cartDetails.subtotal.toLocaleString('en-IN')}</span>
            </div>
            <div className="flex justify-between text-xs text-[#6B7D72]">
              <span>Incl. Estimated GST</span>
              <span className="font-semibold tabular-nums">₹{cartDetails.inclusiveGst.toLocaleString('en-IN')}</span>
            </div>
            {cartDetails.couponDiscount > 0 && (
              <div className="flex justify-between text-emerald-700">
                <span>{t('couponDiscount')}</span>
                <span className="font-semibold tabular-nums">-₹{cartDetails.couponDiscount.toLocaleString('en-IN')}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-[#4A5B51]">
                {form.deliveryType === 'Store Pickup' ? 'Store Pickup' : t('deliveryCharges')}
              </span>
              <span className="font-semibold">
                {deliveryCharge === 0 ? <span className="text-emerald-700 font-bold">₹0 FREE</span> : `₹${deliveryCharge}`}
              </span>
            </div>
          </div>

          <div className="border-t border-[#173F2A]/15 pt-4 flex items-center justify-between">
            <span className="text-base font-extrabold text-[#173F2A]">{t('grandTotal')}</span>
            <span className="text-2xl font-extrabold text-[#173F2A] tabular-nums">
              ₹{finalTotal.toLocaleString('en-IN')}
            </span>
          </div>

          {step === 2 && paymentState === 'idle' && (
            <button
              type="submit"
              className="w-full py-3.5 rounded-xl bg-[#D99B35] hover:bg-[#EBB95A] text-[#0B1F15] font-extrabold text-sm transition-colors shadow-sm"
            >
              {form.paymentMethod === 'Online Payment (Demo)'
                ? `Pay ₹${finalTotal.toLocaleString('en-IN')} & Confirm`
                : t('placeOrder')}
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
