import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  User,
  LogOut,
  Package,
  Heart,
  MapPin,
  Plus,
  Phone,
  ArrowRight,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useLanguage } from '../../context/LanguageContext';

export function AccountPage() {
  const {
    currentUser,
    loginUser,
    logoutUser,
    orders,
    wishlist,
    savedAddresses,
    saveAddress,
    showToast,
  } = useApp();
  const { t } = useLanguage();

  const [form, setForm] = useState({ name: '', mobile: '', email: '' });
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

  const handleLogin = (e) => {
    e.preventDefault();
    const digits = form.mobile.replace(/\D/g, '');
    if (!form.name.trim() || digits.length < 10) {
      showToast('Please enter your name and a valid 10-digit mobile number.', 'error');
      return;
    }
    loginUser({ name: form.name, mobile: digits, email: form.email });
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
    return (
      <div className="max-w-md mx-auto px-4 sm:px-6 py-12 sm:py-16">
        <div className="bg-white rounded-2xl border border-[#173F2A]/10 shadow-card overflow-hidden">
          <div className="bg-[#173F2A] text-white px-6 py-7">
            <div className="w-11 h-11 rounded-xl bg-[#D99B35] text-[#0B1F15] flex items-center justify-center mb-4">
              <User className="w-5 h-5" strokeWidth={2} />
            </div>
            <h1 className="font-serif text-2xl font-semibold">Farmer Account Login</h1>
            <p className="text-xs sm:text-sm text-[#D5E6DB] mt-1.5">
              Sign in with your mobile number to view orders and save your delivery addresses.
            </p>
          </div>

          <form onSubmit={handleLogin} className="p-6 space-y-4">
            <div>
              <label className="block text-xs font-bold text-[#173F2A] mb-1.5">
                Full Name *
              </label>
              <input
                type="text"
                required
                autoComplete="name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. Rameshwar Patil"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FCFCF8] border border-[#173F2A]/15 text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#173F2A]/20"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#173F2A] mb-1.5">
                Mobile Number *
              </label>
              <input
                type="tel"
                required
                inputMode="numeric"
                autoComplete="tel"
                value={form.mobile}
                onChange={(e) => setForm({ ...form, mobile: e.target.value })}
                placeholder="10-digit mobile number"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FCFCF8] border border-[#173F2A]/15 text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#173F2A]/20"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#173F2A] mb-1.5">
                Email (Optional)
              </label>
              <input
                type="email"
                autoComplete="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="name@example.com"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FCFCF8] border border-[#173F2A]/15 text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#173F2A]/20"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-[#173F2A] hover:bg-[#1F5638] text-white font-bold text-sm transition-colors inline-flex items-center justify-center gap-2"
            >
              Continue to Account
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    );
  }

  const userOrders = orders.filter(
    (o) => (o.mobile || '').replace(/\D/g, '').endsWith(currentUser.mobile.slice(-10))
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
            <h1 className="text-xl font-extrabold text-[#173F2A] truncate">
              {currentUser.name}
            </h1>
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
