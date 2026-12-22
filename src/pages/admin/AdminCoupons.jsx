import React, { useState } from 'react';
import { Plus, Trash2, TicketPercent } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useLanguage } from '../../context/LanguageContext';
import { Badge } from '../../components/ui/Badge';
import { Modal } from '../../components/ui/Modal';

export function AdminCoupons() {
  const { coupons, addCoupon, toggleCouponStatus, deleteCoupon, confirm } = useApp();
  const { t } = useLanguage();
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    code: '',
    type: 'percentage',
    value: '10',
    maxDiscountCap: '500',
    minOrder: '1000',
    validFrom: '2026-01-01',
    expiryDate: '2027-06-30',
    usageLimit: '250',
    active: true,
  });

  const handleCreate = (e) => {
    e.preventDefault();
    addCoupon({
      code: form.code.trim().toUpperCase(),
      type: form.type,
      value: Number(form.value) || 0,
      maxDiscountCap: Number(form.maxDiscountCap) || 0,
      minOrder: Number(form.minOrder) || 0,
      validFrom: form.validFrom,
      expiryDate: form.expiryDate,
      usageLimit: Number(form.usageLimit) || 0,
      active: form.active,
    });
    setModalOpen(false);
    setForm({
      code: '',
      type: 'percentage',
      value: '10',
      maxDiscountCap: '500',
      minOrder: '1000',
      validFrom: '2026-01-01',
      expiryDate: '2027-06-30',
      usageLimit: '250',
      active: true,
    });
  };

  const handleDelete = async (c) => {
    const ok = await confirm({
      title: 'Delete Coupon?',
      message: `Remove coupon code ${c.code}?`,
      confirmText: 'Delete',
      danger: true,
    });
    if (ok) deleteCoupon(c.id);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#173F2A]">{t('adminCoupons')}</h1>
          <p className="text-xs sm:text-sm text-[#4A5B51]">
            Create seasonal discount codes and manage coupon validity
          </p>
        </div>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#173F2A] text-white text-sm font-bold hover:bg-[#1F5638]"
        >
          <Plus className="w-4 h-4" /> Create Coupon
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {coupons.map((c) => (
          <div
            key={c.id}
            className="bg-white rounded-2xl p-5 border border-[#173F2A]/10 shadow-card flex flex-col justify-between space-y-4"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 font-mono text-base font-extrabold text-[#173F2A]">
                  <TicketPercent className="w-4 h-4 text-[#D99B35]" />
                  {c.code}
                </span>
                <Badge variant={c.active ? 'green' : 'neutral'}>
                  {c.active ? 'Active' : 'Inactive'}
                </Badge>
              </div>
              <p className="text-2xl font-extrabold text-[#25332B] mt-3">
                {c.type === 'percentage' ? `${c.value}% OFF` : `₹${c.value} OFF`}
                {c.type === 'percentage' && c.maxDiscountCap > 0 && (
                  <span className="block text-[11px] font-semibold text-[#6B7D72]">Max cap: ₹{c.maxDiscountCap}</span>
                )}
              </p>
              <p className="text-xs text-[#6B7D72] mt-1">
                Min Order: ₹{c.minOrder.toLocaleString('en-IN')}
              </p>
              <p className="text-[11px] text-[#6B7D72]">
                Window: {c.validFrom || 'Active'} → {c.expiryDate}
              </p>
              <p className="text-xs text-[#4A5B51] mt-1">
                Used {c.usageCount}{c.usageLimit ? ` / ${c.usageLimit}` : ''} times
              </p>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-[#173F2A]/10">
              <button
                type="button"
                onClick={() => toggleCouponStatus(c.id)}
                className="text-xs font-bold text-[#173F2A] hover:underline"
              >
                {c.active ? 'Deactivate' : 'Activate'}
              </button>
              <button
                type="button"
                onClick={() => handleDelete(c)}
                className="p-1.5 rounded-lg text-red-600 hover:bg-red-50"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Create New Coupon" maxWidth="max-w-md">
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="block text-xs font-bold mb-1">Coupon Code *</label>
            <input
              required
              type="text"
              value={form.code}
              onChange={(e) => setForm({ ...form, code: e.target.value })}
              placeholder="e.g. RABI15"
              className="w-full px-3.5 py-2 rounded-xl border border-[#173F2A]/20 text-sm uppercase"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold mb-1">Discount Type</label>
              <select
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-[#173F2A]/20 text-sm"
              >
                <option value="percentage">Percentage (%)</option>
                <option value="fixed">Fixed Amount (₹)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Value *</label>
              <input
                required
                type="number"
                min={1}
                value={form.value}
                onChange={(e) => setForm({ ...form, value: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-[#173F2A]/20 text-sm"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold mb-1">Min Order (₹)</label>
              <input
                type="number"
                min={0}
                value={form.minOrder}
                onChange={(e) => setForm({ ...form, minOrder: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-[#173F2A]/20 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Max Discount Cap (₹)</label>
              <input
                type="number"
                min={0}
                value={form.maxDiscountCap}
                onChange={(e) => setForm({ ...form, maxDiscountCap: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-[#173F2A]/20 text-sm"
              />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold mb-1">Start Date</label>
              <input
                type="date"
                value={form.validFrom}
                onChange={(e) => setForm({ ...form, validFrom: e.target.value })}
                className="w-full px-2.5 py-2 rounded-xl border border-[#173F2A]/20 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Expiry Date</label>
              <input
                type="date"
                value={form.expiryDate}
                onChange={(e) => setForm({ ...form, expiryDate: e.target.value })}
                className="w-full px-2.5 py-2 rounded-xl border border-[#173F2A]/20 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Usage Limit</label>
              <input
                type="number"
                min={0}
                value={form.usageLimit}
                onChange={(e) => setForm({ ...form, usageLimit: e.target.value })}
                className="w-full px-2.5 py-2 rounded-xl border border-[#173F2A]/20 text-xs"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-3 border-t border-[#173F2A]/10">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 rounded-xl text-sm font-semibold text-[#4A5B51]"
            >
              {t('cancel')}
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-[#173F2A] text-white text-sm font-bold"
            >
              Create Coupon
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
