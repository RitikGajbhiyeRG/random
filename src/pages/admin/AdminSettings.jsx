import React, { useState } from 'react';
import { Save, RotateCcw, ShieldAlert, Megaphone, Plus, Trash2, MapPin } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useLanguage } from '../../context/LanguageContext';

export function AdminSettings() {
  const { settings, updateSettings, resetDemoData, showToast } = useApp();
  const { t } = useLanguage();
  const [tab, setTab] = useState('store'); // 'store' | 'delivery' | 'banner' | 'danger'
  const [form, setForm] = useState({
    ...settings,
    noticeEnabled: Boolean(settings.noticeEnabled),
    noticeBanner: settings.noticeBanner || 'Free farm-gate delivery on orders above ₹1,499 across Nashik belt!',
    gstin: settings.gstin || '27AABCA1234F1Z5',
    storeState: settings.storeState || 'Maharashtra',
    codMaxOrder: settings.codMaxOrder || 15000,
    pickupInstructions: settings.pickupInstructions || 'Show Pickup Ref & 4-digit OTP at Counter #2 (APMC Market Yard, Niphad).',
    serviceablePinCodes: Array.isArray(settings.serviceablePinCodes) ? settings.serviceablePinCodes : [],
    promoBanners: Array.isArray(settings.promoBanners) ? settings.promoBanners : [],
  });
  const [pinText, setPinText] = useState((settings.serviceablePinCodes || []).join(', '));
  const [newBanner, setNewBanner] = useState({ title: '', subtitle: '', ctaLabel: 'Shop Now', ctaTo: '/products' });
  const [confirmText, setConfirmText] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    const parsedPins = pinText
      .split(/[\s,;]+/)
      .map((p) => p.replace(/\D/g, ''))
      .filter((p) => p.length === 6);
    const uniquePins = Array.from(new Set(parsedPins));
    updateSettings({
      ...form,
      freeDeliveryThreshold: Number(form.freeDeliveryThreshold) || 0,
      standardDeliveryCharge: Number(form.standardDeliveryCharge) || 0,
      gstRate: Number(form.gstRate) || 0,
      codMaxOrder: Number(form.codMaxOrder) || 0,
      serviceablePinCodes: uniquePins,
    });
  };

  const handleAddBanner = (e) => {
    e.preventDefault();
    if (!newBanner.title.trim()) return;
    const next = [
      ...(form.promoBanners || []),
      {
        id: `bnr-${Date.now()}`,
        title: newBanner.title.trim(),
        subtitle: newBanner.subtitle.trim(),
        ctaLabel: newBanner.ctaLabel.trim() || 'Shop Now',
        ctaTo: newBanner.ctaTo.trim() || '/products',
        active: true,
      },
    ];
    setForm((p) => ({ ...p, promoBanners: next }));
    updateSettings({ promoBanners: next });
    setNewBanner({ title: '', subtitle: '', ctaLabel: 'Shop Now', ctaTo: '/products' });
  };

  const toggleBanner = (id) => {
    const next = form.promoBanners.map((b) => (b.id === id ? { ...b, active: !b.active } : b));
    setForm((p) => ({ ...p, promoBanners: next }));
    updateSettings({ promoBanners: next });
  };

  const deleteBanner = (id) => {
    const next = form.promoBanners.filter((b) => b.id !== id);
    setForm((p) => ({ ...p, promoBanners: next }));
    updateSettings({ promoBanners: next });
  };

  const handleReset = () => {
    if (confirmText.trim() !== 'DELETE') {
      showToast('Please type DELETE in capital letters to confirm reset.', 'error');
      return;
    }
    resetDemoData();
    setConfirmText('');
  };

  const Field = ({ label, name, type = 'text' }) => (
    <div>
      <label className="block text-xs font-bold text-[#25332B] mb-1.5">{label}</label>
      <input
        type={type}
        value={form[name] ?? ''}
        onChange={(e) => setForm({ ...form, [name]: e.target.value })}
        className="w-full px-3.5 py-2.5 rounded-xl bg-[#FCFCF8] border border-[#173F2A]/15 text-sm"
      />
    </div>
  );

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#173F2A]">{t('adminSettings')}</h1>
        <p className="text-xs sm:text-sm text-[#4A5B51]">
          Store identity, GSTIN, serviceable PIN codes, COD limit, promo banners & safe demo reset
        </p>
      </div>

      {/* Sub-tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'store', label: 'Storefront & GSTIN' },
          { id: 'delivery', label: 'Delivery PINs & COD Rules' },
          { id: 'banner', label: 'Banners & Notice Strip' },
          { id: 'danger', label: 'Data Reset' },
        ].map((tItem) => (
          <button
            key={tItem.id}
            type="button"
            onClick={() => setTab(tItem.id)}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
              tab === tItem.id
                ? tItem.id === 'danger'
                  ? 'bg-red-600 text-white'
                  : 'bg-[#173F2A] text-white'
                : 'bg-white border border-[#173F2A]/15 text-[#25332B] hover:bg-[#EEF5F0]'
            }`}
          >
            {tItem.label}
          </button>
        ))}
      </div>

      {tab === 'store' && (
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="bg-white rounded-2xl p-6 border border-[#173F2A]/10 shadow-card space-y-4">
            <h2 className="text-base font-bold text-[#173F2A]">Storefront Information</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="Shop Name" name="shopName" />
              <Field label="Local Name (Marathi/Hindi)" name="shopNameLocal" />
              <Field label="Contact Number" name="phone" />
              <Field label="Support Email" name="email" type="email" />
              <div className="sm:col-span-2">
                <Field label="Shop Address" name="address" />
              </div>
              <div className="sm:col-span-2">
                <Field label="Business Hours (Internal Reference)" name="businessHours" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-[#173F2A]/10 shadow-card space-y-4">
            <h2 className="text-base font-bold text-[#173F2A]">GST Tax Invoice Header</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Field label="GSTIN" name="gstin" />
              <Field label="Store State (CGST/SGST vs IGST)" name="storeState" />
              <Field label="Fallback GST (%)" name="gstRate" type="number" />
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-[#173F2A]/10 shadow-card space-y-4">
            <h2 className="text-base font-bold text-[#173F2A]">Admin Profile</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Field label="Admin Name" name="adminName" />
              <Field label="Role" name="adminRole" />
              <Field label="Admin Email" name="adminEmail" type="email" />
            </div>
          </div>

          <button type="submit" className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#173F2A] hover:bg-[#1F5638] text-white font-bold text-sm">
            <Save className="w-4 h-4" /> Save Store Settings
          </button>
        </form>
      )}

      {tab === 'delivery' && (
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="bg-white rounded-2xl p-6 border border-[#173F2A]/10 shadow-card space-y-4">
            <h2 className="text-base font-bold text-[#173F2A]">Delivery Fees & COD Limit</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Field label="Free Delivery Above (₹)" name="freeDeliveryThreshold" type="number" />
              <Field label="Standard Delivery Charge (₹)" name="standardDeliveryCharge" type="number" />
              <Field label="COD Max Order Limit (₹)" name="codMaxOrder" type="number" />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#25332B] mb-1.5">Store Counter Pickup Instructions</label>
              <textarea
                rows={2}
                value={form.pickupInstructions}
                onChange={(e) => setForm({ ...form, pickupInstructions: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FCFCF8] border border-[#173F2A]/15 text-sm"
              />
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-[#173F2A]/10 shadow-card space-y-3">
            <h2 className="text-base font-bold text-[#173F2A] flex items-center gap-2">
              <MapPin className="w-4 h-4 text-[#D99B35]" /> Serviceable PIN Codes
            </h2>
            <p className="text-xs text-[#6B7D72]">
              Enter 6-digit PIN codes separated by commas or spaces. Any PIN not listed blocks Home Delivery and suggests Store Pickup (₹0).
            </p>
            <textarea
              rows={4}
              value={pinText}
              onChange={(e) => setPinText(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FCFCF8] border border-[#173F2A]/15 text-sm font-mono"
            />
            <p className="text-xs font-semibold text-[#173F2A]">
              Active 6-digit PINs: {pinText.split(/[\s,;]+/).filter((p) => p.replace(/\D/g, '').length === 6).length}
            </p>
          </div>

          <button type="submit" className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#173F2A] hover:bg-[#1F5638] text-white font-bold text-sm">
            <Save className="w-4 h-4" /> Save Delivery & PIN Rules
          </button>
        </form>
      )}

      {tab === 'banner' && (
        <div className="space-y-6">
          <form onSubmit={handleSubmit} className="bg-white rounded-2xl p-6 border border-[#173F2A]/10 shadow-card space-y-4">
            <div className="flex items-center gap-2">
              <Megaphone className="w-5 h-5 text-[#D99B35]" />
              <h2 className="text-base font-bold text-[#173F2A]">Top Header Notice Strip</h2>
            </div>
            <label className="flex items-center gap-3 p-3.5 rounded-xl bg-[#F5F3E9]/70 cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(form.noticeEnabled)}
                onChange={(e) => setForm({ ...form, noticeEnabled: e.target.checked })}
                className="w-4 h-4 accent-[#173F2A]"
              />
              <span className="text-sm font-bold text-[#173F2A]">Enable Notice Banner</span>
            </label>
            <input
              type="text"
              value={form.noticeBanner || ''}
              onChange={(e) => setForm({ ...form, noticeBanner: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FCFCF8] border border-[#173F2A]/15 text-sm"
            />
            <button type="submit" className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-[#173F2A] text-white font-bold text-xs">
              <Save className="w-3.5 h-3.5" /> Save Notice Strip
            </button>
          </form>

          {/* Homepage Promo Banner Manager */}
          <div className="bg-white rounded-2xl p-6 border border-[#173F2A]/10 shadow-card space-y-4">
            <h2 className="text-base font-bold text-[#173F2A]">Homepage Promotional Banners</h2>
            <div className="space-y-3">
              {form.promoBanners.map((b) => (
                <div key={b.id} className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-xl bg-[#FCFCF8] border border-[#173F2A]/10">
                  <div>
                    <p className="font-bold text-sm text-[#173F2A]">{b.title}</p>
                    <p className="text-xs text-[#4A5B51]">{b.subtitle}</p>
                    <p className="text-[11px] font-mono text-[#6B7D72] mt-0.5">CTA: {b.ctaLabel} → {b.ctaTo}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => toggleBanner(b.id)}
                      className={`px-3 py-1 rounded-full text-xs font-bold ${
                        b.active ? 'bg-emerald-600 text-white' : 'bg-stone-200 text-stone-700'
                      }`}
                    >
                      {b.active ? 'Active' : 'Inactive'}
                    </button>
                    <button type="button" onClick={() => deleteBanner(b.id)} className="p-1.5 rounded-lg text-red-600 hover:bg-red-50">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <form onSubmit={handleAddBanner} className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t border-[#173F2A]/10">
              <input required type="text" placeholder="Banner Title" value={newBanner.title} onChange={(e) => setNewBanner({ ...newBanner, title: e.target.value })} className="px-3 py-2 rounded-xl border text-xs" />
              <input type="text" placeholder="Subtitle / Offer text" value={newBanner.subtitle} onChange={(e) => setNewBanner({ ...newBanner, subtitle: e.target.value })} className="px-3 py-2 rounded-xl border text-xs" />
              <input type="text" placeholder="Button Label (e.g. Shop Now)" value={newBanner.ctaLabel} onChange={(e) => setNewBanner({ ...newBanner, ctaLabel: e.target.value })} className="px-3 py-2 rounded-xl border text-xs" />
              <div className="flex gap-2">
                <input type="text" placeholder="Target URL (e.g. /products)" value={newBanner.ctaTo} onChange={(e) => setNewBanner({ ...newBanner, ctaTo: e.target.value })} className="flex-1 px-3 py-2 rounded-xl border text-xs font-mono" />
                <button type="submit" className="inline-flex items-center gap-1 px-4 py-2 rounded-xl bg-[#173F2A] text-white text-xs font-bold">
                  <Plus className="w-3.5 h-3.5" /> Add
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {tab === 'danger' && (
        <div className="bg-red-50/70 rounded-2xl p-6 border border-red-200 space-y-4">
          <div className="flex items-start gap-3">
            <ShieldAlert className="w-6 h-6 text-red-600 shrink-0 mt-0.5" />
            <div>
              <h2 className="text-base font-extrabold text-red-900">Danger Zone — Reset Demo Store Data</h2>
              <p className="text-xs text-red-800/90 mt-1">
                Restores all products, variants, 8 categories, orders, coupons, Khata ledgers, soil tests, inquiries, and activity logs back to default seed values. Your Admin login stays active.
              </p>
            </div>
          </div>

          <div className="space-y-2 max-w-sm">
            <label className="block text-xs font-bold text-red-900">
              Type <code className="px-1.5 py-0.5 rounded bg-red-100 font-mono">DELETE</code> to confirm
            </label>
            <input
              type="text"
              value={confirmText}
              onChange={(e) => setConfirmText(e.target.value)}
              placeholder="DELETE"
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-red-300 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-red-300"
            />
          </div>

          <button
            type="button"
            onClick={handleReset}
            disabled={confirmText.trim() !== 'DELETE'}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-sm disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            <RotateCcw className="w-4 h-4" /> Reset All Demo Data
          </button>
        </div>
      )}
    </div>
  );
}
