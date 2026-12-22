import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  User,
  LogOut,
  LogIn,
  Package,
  Heart,
  MapPin,
  Plus,
  Phone,
  ArrowRight,
  UserPlus,
  Sprout,
  Store,
  Eye,
  EyeOff,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useLanguage } from '../../context/LanguageContext';

const USERS_KEY = 'akk_registered_users';

function loadRegisteredUsers() {
  try {
    const raw = localStorage.getItem(USERS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveRegisteredUser(user) {
  try {
    const users = loadRegisteredUsers().filter((u) => u.mobile !== user.mobile);
    localStorage.setItem(USERS_KEY, JSON.stringify([...users, user]));
  } catch {
    // ignore storage errors
  }
}

function GoogleIcon() {
  return (
    <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  );
}

export function AccountPage() {
  const {
    currentUser,
    loginUser,
    logoutUser,
    orders,
    wishlist,
    savedAddresses,
    saveAddress,
    settings,
    showToast,
  } = useApp();
  const { t, language } = useLanguage();

  const [tab, setTab] = useState('login'); // 'login' | 'signup'
  const [accountType, setAccountType] = useState('farmer'); // 'farmer' | 'partner'

  // Login (Mobile/Email + Password) state
  const [pwForm, setPwForm] = useState({ identifier: '', password: '' });
  const [showPw, setShowPw] = useState(false);

  // Sign up state
  const [signupForm, setSignupForm] = useState({
    name: '',
    mobile: '',
    email: '',
    password: '',
  });

  // Saved address form state (logged-in view)
  const [showAddrForm, setShowAddrForm] = useState(false);
  const [addrForm, setAddrForm] = useState({
    label: 'Farm',
    fullName: '',
    mobile: '',
    address: '',
    village: '',
    district: 'Nashik',
    state: 'Maharashtra',
    pinCode: '422303',
  });

  const roleLabel = accountType === 'partner' ? 'Bulk / FPO Partner' : 'Farmer / Buyer';

  const handlePasswordLogin = (e) => {
    e.preventDefault();
    const rawId = pwForm.identifier.trim();
    const digits = rawId.replace(/\D/g, '').slice(-10);
    if (!rawId || pwForm.password.length < 4) {
      showToast('Enter your mobile/email and password (min 4 characters).', 'error');
      return;
    }
    const users = loadRegisteredUsers();
    const match = users.find(
      (u) =>
        (digits.length === 10 && u.mobile === digits) ||
        (u.email && u.email.toLowerCase() === rawId.toLowerCase())
    );
    if (match && match.password && match.password !== pwForm.password) {
      showToast('Incorrect password. Please try again.', 'error');
      return;
    }
    loginUser({
      name: match?.name || (digits.length === 10 ? 'Farmer Member' : rawId.split('@')[0]),
      mobile: match?.mobile || (digits.length === 10 ? digits : '9823074512'),
      email: match?.email || (rawId.includes('@') ? rawId : ''),
      accountType: match?.accountType || accountType,
    });
  };

  const handleGooglePlaceholder = () => {
    showToast('Google Sign-In will be enabled soon once OAuth is connected.', 'info');
  };

  const handleSignup = (e) => {
    e.preventDefault();
    const digits = signupForm.mobile.replace(/\D/g, '').slice(-10);
    if (!signupForm.name.trim() || digits.length !== 10) {
      showToast('Please enter your name and a valid 10-digit mobile number.', 'error');
      return;
    }
    const newUser = {
      name: signupForm.name.trim(),
      mobile: digits,
      email: signupForm.email.trim(),
      password: signupForm.password.trim(),
      accountType,
    };
    saveRegisteredUser(newUser);
    loginUser({
      name: newUser.name,
      mobile: newUser.mobile,
      email: newUser.email,
      accountType: newUser.accountType,
    });
  };

  const handleAddAddress = (e) => {
    e.preventDefault();
    if (!addrForm.address.trim() || !addrForm.village.trim()) {
      showToast('Please enter your address and village.', 'error');
      return;
    }
    saveAddress({
      ...addrForm,
      fullName: addrForm.fullName.trim() || currentUser?.name || '',
      mobile: addrForm.mobile.trim() || currentUser?.mobile || '',
    });
    showToast('Address saved!', 'success');
    setShowAddrForm(false);
    setAddrForm((prev) => ({ ...prev, address: '', village: '' }));
  };

  if (!currentUser) {
    const accountTypePicker = (
      <div>
        <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#5B6B62] mb-2">
          {language === 'mr'
            ? 'मी या नात्याने जोडत आहे'
            : language === 'hi'
            ? 'मैं इस रूप में जुड़ रहा हूँ'
            : 'I am joining as'}
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => setAccountType('farmer')}
            className={`text-left rounded-2xl p-3 flex items-center gap-3 transition-all border ${
              accountType === 'farmer'
                ? 'border-2 border-[#173F2A] bg-[#EEF5F0]/60 shadow-sm'
                : 'border-[#173F2A]/15 bg-white hover:border-[#173F2A]/30'
            }`}
          >
            <div className="w-10 h-10 rounded-xl bg-[#FDF6E7] border border-[#D99B35]/25 text-[#173F2A] flex items-center justify-center shrink-0">
              <Sprout className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="text-[13px] font-extrabold text-[#173F2A] leading-tight">
                {language === 'mr' ? 'शेतकरी / खरेदीदार' : language === 'hi' ? 'किसान / खरीदार' : 'Farmer / Buyer'}
              </div>
              <div className="text-[11px] text-[#6B7D72] leading-snug mt-0.5">
                {language === 'mr' ? 'खते, बियाणे व ऑर्डर्स ट्रॅक करा' : language === 'hi' ? 'बीज, खाद व ऑर्डर ट्रैक करें' : 'Order inputs & track deliveries'}
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setAccountType('partner')}
            className={`text-left rounded-2xl p-3 flex items-center gap-3 transition-all border ${
              accountType === 'partner'
                ? 'border-2 border-[#173F2A] bg-[#EEF5F0]/60 shadow-sm'
                : 'border-[#173F2A]/15 bg-white hover:border-[#173F2A]/30'
            }`}
          >
            <div className="w-10 h-10 rounded-xl bg-[#EEF5F0] border border-[#173F2A]/15 text-[#173F2A] flex items-center justify-center shrink-0">
              <Store className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="text-[13px] font-extrabold text-[#173F2A] leading-tight">
                {language === 'mr' ? 'बल्क / FPO गट' : language === 'hi' ? 'थोक / FPO समूह' : 'Bulk / FPO Partner'}
              </div>
              <div className="text-[11px] text-[#6B7D72] leading-snug mt-0.5">
                {language === 'mr' ? 'घाऊक खरेदी व विशेष दर' : language === 'hi' ? 'थोक खरीद व विशेष दरें' : 'Group orders & wholesale quotes'}
              </div>
            </div>
          </button>
        </div>
      </div>
    );

    const googleButtonBlock = (
      <div className="space-y-3 pt-1">
        <div className="relative flex items-center">
          <div className="flex-grow border-t border-[#173F2A]/10" />
          <span className="shrink-0 mx-3 text-[11px] font-semibold uppercase tracking-wider text-[#6B7D72]">
            {language === 'mr' ? 'किंवा' : language === 'hi' ? 'या' : 'OR'}
          </span>
          <div className="flex-grow border-t border-[#173F2A]/10" />
        </div>
        <button
          type="button"
          onClick={handleGooglePlaceholder}
          className="w-full py-2.5 px-4 rounded-xl bg-white hover:bg-[#F5F3E9] border border-[#173F2A]/15 text-[#173F2A] font-bold text-sm transition-colors inline-flex items-center justify-center gap-2.5 shadow-sm active:scale-[0.99]"
        >
          <GoogleIcon />
          <span>
            {language === 'mr'
              ? 'Google ने सुरू ठेवा'
              : language === 'hi'
              ? 'Google से जारी रखें'
              : 'Continue with Google'}
          </span>
        </button>
      </div>
    );

    return (
      <div className="bg-[#FCFCF8] lg:min-h-[calc(100dvh-75px)] flex items-center py-8 sm:py-10 lg:py-6">
        <div className="max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 lg:gap-8 items-stretch">
            {/* LEFT: Deep Forest Atmospheric Visual Card */}
            <div
              className="md:col-span-5 relative rounded-3xl overflow-hidden text-white p-8 sm:p-10 flex flex-col items-center justify-center text-center shadow-card-hover min-h-[250px] md:min-h-[410px]"
              style={{
                background:
                  'radial-gradient(circle at 82% 16%, rgba(217, 155, 53, 0.22) 0%, rgba(23, 63, 42, 0) 42%), radial-gradient(circle at 18% 85%, rgba(46, 117, 77, 0.45) 0%, rgba(11, 31, 21, 0) 50%), linear-gradient(155deg, #173F2A 0%, #0D2719 52%, #07160E 100%)',
              }}
            >
              {/* Concentric Outline User Medallion */}
              <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-full border border-white/25 bg-white/[0.04] flex items-center justify-center shadow-inner">
                <div className="w-20 h-20 sm:w-[88px] sm:h-[88px] rounded-full border border-white/35 bg-[#173F2A]/60 flex items-center justify-center">
                  <User className="w-9 h-9 sm:w-10 sm:h-10 text-white" strokeWidth={1.6} />
                </div>
              </div>

              <h1 className="text-2xl sm:text-[28px] font-extrabold tracking-tight mt-6">
                {language === 'mr' ? 'लॉगिन / साइन अप' : language === 'hi' ? 'लॉगिन / साइन अप' : 'Login / Sign Up'}
              </h1>
              <p className="text-xs sm:text-sm text-[#D5E6DB] mt-1.5">
                {settings.shopName} Account Access
              </p>
            </div>

            {/* RIGHT: Elevated Clean Tabbed Auth Form Card */}
            <div className="md:col-span-7 bg-white rounded-3xl border border-[#173F2A]/10 shadow-card-hover p-5 sm:p-7 flex flex-col justify-center">
              {/* 2-Tab Segmented Switcher (Login | Sign Up) */}
              <div
                role="tablist"
                aria-label="Account Access Options"
                className="grid grid-cols-2 bg-[#F3F5F4] rounded-2xl p-1 gap-1 mb-5"
              >
                {[
                  { id: 'login', label: language === 'mr' ? 'लॉगिन' : language === 'hi' ? 'लॉगिन' : 'Login', icon: LogIn },
                  { id: 'signup', label: language === 'mr' ? 'साइन अप' : language === 'hi' ? 'साइन अप' : 'Sign Up', icon: UserPlus },
                ].map((item) => {
                  const Icon = item.icon;
                  const active = tab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setTab(item.id)}
                      className={`inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-xs sm:text-[13px] transition-all whitespace-nowrap ${
                        active
                          ? 'bg-white text-[#173F2A] font-bold shadow-sm'
                          : 'text-[#4A5B51] font-semibold hover:text-[#173F2A]'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5 shrink-0" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* TAB 1: LOGIN (Mobile / Email + Password + Google Ready) */}
              {tab === 'login' && (
                <form onSubmit={handlePasswordLogin} className="space-y-3.5">
                  {accountTypePicker}

                  <div>
                    <label className="block text-xs font-bold text-[#173F2A] mb-1">
                      Mobile Number or Email
                    </label>
                    <input
                      type="text"
                      required
                      value={pwForm.identifier}
                      onChange={(e) => setPwForm({ ...pwForm, identifier: e.target.value })}
                      placeholder="10-digit mobile or name@example.com"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#FCFCF8] border border-[#173F2A]/15 text-base sm:text-sm text-[#25332B] placeholder:text-[#8A9A90] focus:outline-none focus:ring-2 focus:ring-[#173F2A]/20"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#173F2A] mb-1">
                      Password
                    </label>
                    <div className="relative">
                      <input
                        type={showPw ? 'text' : 'password'}
                        required
                        value={pwForm.password}
                        onChange={(e) => setPwForm({ ...pwForm, password: e.target.value })}
                        placeholder="Enter your password"
                        className="w-full pl-3.5 pr-10 py-2.5 rounded-xl bg-[#FCFCF8] border border-[#173F2A]/15 text-base sm:text-sm text-[#25332B] placeholder:text-[#8A9A90] focus:outline-none focus:ring-2 focus:ring-[#173F2A]/20"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPw((v) => !v)}
                        aria-label={showPw ? 'Hide password' : 'Show password'}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6B7D72] hover:text-[#173F2A]"
                      >
                        {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 rounded-xl bg-[#173F2A] hover:bg-[#1F5638] text-white font-bold text-sm transition-colors inline-flex items-center justify-center gap-2 shadow-sm active:scale-[0.99]"
                  >
                    <span>Login</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>

                  {googleButtonBlock}
                </form>
              )}

              {/* TAB 2: SIGN UP */}
              {tab === 'signup' && (
                <form onSubmit={handleSignup} className="space-y-3">
                  {accountTypePicker}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-[#173F2A] mb-1">
                        Full Name *
                      </label>
                      <input
                        type="text"
                        required
                        autoComplete="name"
                        value={signupForm.name}
                        onChange={(e) => setSignupForm({ ...signupForm, name: e.target.value })}
                        placeholder="e.g. Rameshwar Patil"
                        className="w-full px-3.5 py-2 rounded-xl bg-[#FCFCF8] border border-[#173F2A]/15 text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#173F2A]/20"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#173F2A] mb-1">
                        Mobile Number *
                      </label>
                      <div className="flex rounded-xl border border-[#173F2A]/15 bg-[#FCFCF8] overflow-hidden focus-within:ring-2 focus-within:ring-[#173F2A]/20">
                        <span className="px-2.5 py-2 bg-[#F5F3E9]/70 border-r border-[#173F2A]/15 text-xs font-semibold text-[#25332B] flex items-center">
                          +91
                        </span>
                        <input
                          type="tel"
                          required
                          inputMode="numeric"
                          maxLength={10}
                          value={signupForm.mobile}
                          onChange={(e) =>
                            setSignupForm({
                              ...signupForm,
                              mobile: e.target.value.replace(/\D/g, '').slice(0, 10),
                            })
                          }
                          placeholder="10-digit mobile"
                          className="flex-1 min-w-0 px-3 py-2 bg-transparent text-base sm:text-sm focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-[#173F2A] mb-1">
                        Email (Optional)
                      </label>
                      <input
                        type="email"
                        autoComplete="email"
                        value={signupForm.email}
                        onChange={(e) => setSignupForm({ ...signupForm, email: e.target.value })}
                        placeholder="name@example.com"
                        className="w-full px-3.5 py-2 rounded-xl bg-[#FCFCF8] border border-[#173F2A]/15 text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#173F2A]/20"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#173F2A] mb-1">
                        Password (Optional)
                      </label>
                      <input
                        type="password"
                        value={signupForm.password}
                        onChange={(e) => setSignupForm({ ...signupForm, password: e.target.value })}
                        placeholder="Min 4 characters"
                        className="w-full px-3.5 py-2 rounded-xl bg-[#FCFCF8] border border-[#173F2A]/15 text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#173F2A]/20"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 rounded-xl bg-[#173F2A] hover:bg-[#1F5638] text-white font-bold text-sm transition-colors inline-flex items-center justify-center gap-2 shadow-sm active:scale-[0.99]"
                  >
                    <span>Create {roleLabel} Account</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>

                  {googleButtonBlock}
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  const userOrders = orders.filter((o) =>
    (o.mobile || '').replace(/\D/g, '').endsWith((currentUser.mobile || '').slice(-10))
  );

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
      {/* Profile Card */}
      <div className="bg-white rounded-2xl border border-[#173F2A]/10 shadow-card p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4 min-w-0">
          <div className="w-12 h-12 rounded-2xl bg-[#173F2A] text-[#FAE9C6] flex items-center justify-center shrink-0">
            <User className="w-6 h-6" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-extrabold text-[#173F2A] truncate">
                {currentUser.name}
              </h1>
              {currentUser.accountType && (
                <span className="px-2.5 py-0.5 rounded-full bg-[#EEF5F0] text-[#173F2A] text-[10px] font-bold">
                  {currentUser.accountType === 'partner' ? 'Bulk / FPO Partner' : 'Farmer / Buyer'}
                </span>
              )}
            </div>
            <p className="text-xs sm:text-sm text-[#4A5B51] flex items-center gap-1.5 mt-0.5">
              <Phone className="w-3.5 h-3.5 text-[#D99B35]" />
              {currentUser.mobile}
              {currentUser.email ? ` • ${currentUser.email}` : ''}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={logoutUser}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#173F2A]/15 text-xs font-bold text-[#4A5B51] hover:text-red-600 hover:border-red-200 transition-colors"
        >
          <LogOut className="w-3.5 h-3.5" />
          Sign Out
        </button>
      </div>

      {/* Quick Shortcuts */}
      <div className="grid grid-cols-2 gap-4">
        <Link
          to="/orders"
          className="bg-white rounded-2xl border border-[#173F2A]/10 shadow-card p-5 hover:border-[#173F2A]/30 transition-colors flex items-center justify-between gap-3"
        >
          <div>
            <Package className="w-5 h-5 text-[#173F2A] mb-2" />
            <div className="text-sm font-bold text-[#173F2A]">{t('navOrders')}</div>
            <div className="text-xs text-[#6B7D72]">{userOrders.length} matching orders</div>
          </div>
          <ArrowRight className="w-4 h-4 text-[#6B7D72] shrink-0" />
        </Link>

        <Link
          to="/products?wishlist=1"
          className="bg-white rounded-2xl border border-[#173F2A]/10 shadow-card p-5 hover:border-[#173F2A]/30 transition-colors flex items-center justify-between gap-3"
        >
          <div>
            <Heart className="w-5 h-5 text-[#D99B35] mb-2" />
            <div className="text-sm font-bold text-[#173F2A]">{t('wishlist')}</div>
            <div className="text-xs text-[#6B7D72]">{wishlist.length} saved items</div>
          </div>
          <ArrowRight className="w-4 h-4 text-[#6B7D72] shrink-0" />
        </Link>
      </div>

      {/* Saved Addresses */}
      <div className="bg-white rounded-2xl border border-[#173F2A]/10 shadow-card p-6">
        <div className="flex items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2">
            <MapPin className="w-5 h-5 text-[#D99B35]" />
            <h2 className="text-lg font-extrabold text-[#173F2A]">Saved Delivery Addresses</h2>
          </div>
          <button
            type="button"
            onClick={() => setShowAddrForm((v) => !v)}
            className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full bg-[#173F2A] text-white text-xs font-bold hover:bg-[#1F5638]"
          >
            <Plus className="w-3.5 h-3.5" />
            Add New
          </button>
        </div>

        {showAddrForm && (
          <form
            onSubmit={handleAddAddress}
            className="mb-5 p-4 rounded-xl bg-[#F5F3E9] border border-[#173F2A]/10 grid grid-cols-1 sm:grid-cols-2 gap-3"
          >
            <input
              type="text"
              placeholder="Label (Home / Farm)"
              value={addrForm.label}
              onChange={(e) => setAddrForm({ ...addrForm, label: e.target.value })}
              className="px-3 py-2 rounded-lg bg-white border border-[#173F2A]/15 text-sm"
            />
            <input
              type="text"
              placeholder="PIN Code"
              value={addrForm.pinCode}
              onChange={(e) => setAddrForm({ ...addrForm, pinCode: e.target.value })}
              className="px-3 py-2 rounded-lg bg-white border border-[#173F2A]/15 text-sm"
            />
            <input
              type="text"
              placeholder="House / Farm / Gat No. *"
              value={addrForm.address}
              onChange={(e) => setAddrForm({ ...addrForm, address: e.target.value })}
              className="sm:col-span-2 px-3 py-2 rounded-lg bg-white border border-[#173F2A]/15 text-sm"
            />
            <input
              type="text"
              placeholder="Village / Taluka *"
              value={addrForm.village}
              onChange={(e) => setAddrForm({ ...addrForm, village: e.target.value })}
              className="px-3 py-2 rounded-lg bg-white border border-[#173F2A]/15 text-sm"
            />
            <input
              type="text"
              placeholder="District"
              value={addrForm.district}
              onChange={(e) => setAddrForm({ ...addrForm, district: e.target.value })}
              className="px-3 py-2 rounded-lg bg-white border border-[#173F2A]/15 text-sm"
            />
            <button
              type="submit"
              className="sm:col-span-2 py-2.5 rounded-lg bg-[#173F2A] text-white text-xs font-bold hover:bg-[#1F5638]"
            >
              Save Address
            </button>
          </form>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {savedAddresses.map((addr) => (
            <div
              key={addr.id}
              className="rounded-xl bg-[#FCFCF8] border border-[#173F2A]/10 p-4 text-sm"
            >
              <span className="inline-block px-2 py-0.5 rounded-full bg-[#EEF5F0] text-[#173F2A] text-[10px] font-bold mb-1.5">
                {addr.label || 'Saved'}
              </span>
              <div className="font-bold text-[#173F2A]">{addr.fullName}</div>
              <p className="text-xs text-[#4A5B51] mt-0.5">
                {addr.address}, {addr.village}, {addr.district} - {addr.pinCode}
              </p>
              <p className="text-xs text-[#6B7D72] mt-1">{addr.mobile}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
