import React, { useState } from 'react';
import { Save, RotateCcw, ShieldAlert, Megaphone } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useLanguage } from '../../context/LanguageContext';

export function AdminSettings() {
  const { settings, updateSettings, resetDemoData, showToast } = useApp();
  const { t } = useLanguage();
  const [tab, setTab] = useState('store'); // 'store' | 'banner' | 'danger'
  const [form, setForm] = useState({
    ...settings,
    noticeEnabled: Boolean(settings.noticeEnabled),
    noticeBanner: settings.noticeBanner || 'Free farm-gate delivery on orders above ₹2,000 across Nashik belt!',
  });
  const [confirmText, setConfirmText] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    updateSettings({
      ...form,
      freeDeliveryThreshold: Number(form.freeDeliveryThreshold) || 0,
      standardDeliveryCharge: Number(form.standardDeliveryCharge) || 0,
      gstRate: Number(form.gstRate) || 0,
    });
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
          Store identity, tax & delivery thresholds, notice banner, and safe demo reset
        </p>
      </div>

      {/* Sub-tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'store', label: 'Storefront & Tax' },
          { id: 'banner', label: 'Portal Notice Banner' },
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
            <h2 className="text-base font-bold text-[#173F2A]">Delivery & GST Configuration</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Field label="Free Delivery Above (₹)" name="freeDeliveryThreshold" type="number" />
              <Field label="Standard Delivery Charge (₹)" name="standardDeliveryCharge" type="number" />
              <Field label="Default Agri GST (%)" name="gstRate" type="number" />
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

          <button
            type="submit"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#173F2A] hover:bg-[#1F5638] text-white font-bold text-sm"
          >
            <Save className="w-4 h-4" />
            Save All Settings
          </button>
        </form>
      )}

      {tab === 'banner' && (
        <form onSubmit={handleSubmit} className="bg-white rounded-2xl p-6 border border-[#173F2A]/10 shadow-card space-y-4">
          <div className="flex items-center gap-2">
            <Megaphone className="w-5 h-5 text-[#D99B35]" />
            <h2 className="text-base font-bold text-[#173F2A]">Storefront Announcement Notice</h2>
          </div>
          <p className="text-xs text-[#6B7D72]">
            Control seasonal announcements (e.g., Rabi seed stock arrived or holiday dispatch notice).
          </p>

          <label className="flex items-center gap-3 p-3.5 rounded-xl bg-[#F5F3E9]/70 cursor-pointer">
            <input
              type="checkbox"
              checked={Boolean(form.noticeEnabled)}
              onChange={(e) => setForm({ ...form, noticeEnabled: e.target.checked })}
              className="w-4 h-4 accent-[#173F2A]"
            />
            <span className="text-sm font-bold text-[#173F2A]">Enable Notice Banner</span>
          </label>

          <div>
            <label className="block text-xs font-bold text-[#25332B] mb-1.5">Announcement Text</label>
            <input
              type="text"
              value={form.noticeBanner || ''}
              onChange={(e) => setForm({ ...form, noticeBanner: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FCFCF8] border border-[#173F2A]/15 text-sm"
            />
          </div>

          {form.noticeEnabled && (
            <div className="rounded-xl bg-[#173F2A] text-[#FAE9C6] text-xs font-semibold px-4 py-2.5 text-center">
              Preview: {form.noticeBanner}
            </div>
          )}

          <button
            type="submit"
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#173F2A] hover:bg-[#1F5638] text-white font-bold text-sm"
          >
            <Save className="w-4 h-4" /> Save Notice Settings
          </button>
        </form>
      )}

      {tab === 'danger' && (
        <div className="bg-red-50/70 rounded-2xl p-6 border border-red-200 space-y-4">
          <div className="flex items-start gap-3">
            <ShieldAlert className="w-6 h-6 text-red-600 shrink-0 mt-0.5" />
            <div>
              <h2 className="text-base font-extrabold text-red-900">Danger Zone — Reset Demo Store Data</h2>
              <p className="text-xs text-red-800/90 mt-1">
                Restores all products, orders, categories, coupons, Khata ledgers, soil tests, inquiries, and activity logs back to default seed values. Your Admin login stays active.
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
