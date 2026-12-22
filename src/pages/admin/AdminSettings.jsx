import React, { useState } from 'react';
import { Save } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useLanguage } from '../../context/LanguageContext';

export function AdminSettings() {
  const { settings, updateSettings } = useApp();
  const { t } = useLanguage();
  const [form, setForm] = useState(settings);

  const handleSubmit = (e) => {
    e.preventDefault();
    updateSettings({
      ...form,
      freeDeliveryThreshold: Number(form.freeDeliveryThreshold) || 0,
      standardDeliveryCharge: Number(form.standardDeliveryCharge) || 0,
      gstRate: Number(form.gstRate) || 0,
    });
  };

  const Field = ({ label, name, type = 'text' }) => (
    <div>
      <label className="block text-xs font-bold text-[#25332B] mb-1.5">{label}</label>
      <input
        type={type}
        value={form[name]}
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
          Store identity, delivery thresholds, tax settings, and admin profile
        </p>
      </div>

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
              <Field label="Business Hours" name="businessHours" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 border border-[#173F2A]/10 shadow-card space-y-4">
          <h2 className="text-base font-bold text-[#173F2A]">Delivery & Tax Configuration</h2>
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
    </div>
  );
}
