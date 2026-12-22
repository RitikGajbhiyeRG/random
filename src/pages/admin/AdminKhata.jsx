import React, { useState } from 'react';
import { Plus, IndianRupee, ArrowDownLeft, ArrowUpRight, FlaskConical } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useLanguage } from '../../context/LanguageContext';
import { Modal } from '../../components/ui/Modal';
import { Badge } from '../../components/ui/Badge';

export function AdminKhata() {
  const {
    khataAccounts,
    addKhataAccount,
    addKhataEntry,
    soilBookings,
    updateSoilBookingStatus,
  } = useApp();
  const { t } = useLanguage();

  const [newAccModal, setNewAccModal] = useState(false);
  const [entryModal, setEntryModal] = useState(null);
  const [accForm, setAccForm] = useState({
    farmerName: '',
    mobile: '',
    village: '',
    creditLimit: '25000',
    openingBalance: '0',
  });
  const [entryForm, setEntryForm] = useState({
    type: 'payment',
    amount: '',
    note: '',
  });

  const totalReceivable = khataAccounts.reduce((s, a) => s + a.balance, 0);

  const handleCreateAccount = (e) => {
    e.preventDefault();
    addKhataAccount({
      ...accForm,
      creditLimit: Number(accForm.creditLimit) || 25000,
      openingBalance: Number(accForm.openingBalance) || 0,
    });
    setNewAccModal(false);
    setAccForm({ farmerName: '', mobile: '', village: '', creditLimit: '25000', openingBalance: '0' });
  };

  const handleEntrySubmit = (e) => {
    e.preventDefault();
    if (!entryModal) return;
    addKhataEntry(entryModal.id, entryForm.type, entryForm.amount, entryForm.note);
    setEntryModal(null);
    setEntryForm({ type: 'payment', amount: '', note: '' });
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#173F2A]">{t('adminKhata')}</h1>
          <p className="text-xs sm:text-sm text-[#4A5B51]">
            Manage regular farmer credit limits (Udhaar), payments (Jama), and soil test requests
          </p>
        </div>

        <button
          type="button"
          onClick={() => setNewAccModal(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#173F2A] text-white text-sm font-bold hover:bg-[#1F5638]"
        >
          <Plus className="w-4 h-4" /> New Farmer Khata
        </button>
      </div>

      {/* Summary Banner */}
      <div className="bg-white rounded-2xl p-5 border border-[#173F2A]/10 shadow-card flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center">
            <IndianRupee className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-semibold text-[#6B7D72]">Total Pending Udhaar Receivable</p>
            <p className="text-2xl font-extrabold text-[#173F2A]">
              ₹{totalReceivable.toLocaleString('en-IN')}
            </p>
          </div>
        </div>
        <span className="text-xs font-semibold text-[#4A5B51]">
          {khataAccounts.length} Active Farmer Credit Accounts
        </span>
      </div>

      {/* Khata Accounts Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {khataAccounts.map((acc) => {
          const pct = Math.min(100, Math.round((acc.balance / acc.creditLimit) * 100));
          return (
            <div
              key={acc.id}
              className="bg-white rounded-2xl p-5 border border-[#173F2A]/10 shadow-card space-y-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="font-mono text-xs font-bold text-[#6B7D72]">{acc.id}</span>
                  <h3 className="text-lg font-extrabold text-[#173F2A]">{acc.farmerName}</h3>
                  <p className="text-xs text-[#6B7D72]">
                    {acc.mobile} • {acc.village}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-[#6B7D72]">Pending Balance</p>
                  <p className="text-xl font-extrabold text-red-700">
                    ₹{acc.balance.toLocaleString('en-IN')}
                  </p>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-[11px] font-semibold text-[#6B7D72] mb-1">
                  <span>Credit Used: {pct}%</span>
                  <span>Limit: ₹{acc.creditLimit.toLocaleString('en-IN')}</span>
                </div>
                <div className="h-2 rounded-full bg-[#F5F3E9] overflow-hidden">
                  <div
                    style={{ width: `${pct}%` }}
                    className={`h-full rounded-full ${pct > 80 ? 'bg-red-500' : 'bg-[#D99B35]'}`}
                  />
                </div>
              </div>

              <div className="space-y-1.5 max-h-28 overflow-y-auto scrollbar-thin">
                {acc.transactions.slice(0, 3).map((tx) => (
                  <div key={tx.id} className="flex items-center justify-between text-xs py-1 border-b border-[#173F2A]/5">
                    <span className="flex items-center gap-1.5 text-[#4A5B51]">
                      {tx.type === 'credit' ? (
                        <ArrowUpRight className="w-3.5 h-3.5 text-red-500" />
                      ) : (
                        <ArrowDownLeft className="w-3.5 h-3.5 text-emerald-600" />
                      )}
                      {tx.note} ({tx.date})
                    </span>
                    <span className={`font-bold ${tx.type === 'credit' ? 'text-red-700' : 'text-emerald-700'}`}>
                      {tx.type === 'credit' ? '+' : '-'}₹{tx.amount.toLocaleString('en-IN')}
                    </span>
                  </div>
                ))}
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setEntryModal(acc);
                    setEntryForm({ type: 'credit', amount: '', note: '' });
                  }}
                  className="flex-1 py-2 rounded-xl bg-red-50 text-red-700 text-xs font-bold hover:bg-red-100"
                >
                  + Give Udhaar
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEntryModal(acc);
                    setEntryForm({ type: 'payment', amount: '', note: '' });
                  }}
                  className="flex-1 py-2 rounded-xl bg-emerald-50 text-emerald-800 text-xs font-bold hover:bg-emerald-100"
                >
                  + Record Jama (Paid)
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Soil Test Bookings Management */}
      <div className="bg-white rounded-2xl p-6 border border-[#173F2A]/10 shadow-card space-y-4">
        <h2 className="text-base font-extrabold text-[#173F2A] flex items-center gap-2">
          <FlaskConical className="w-5 h-5 text-[#D99B35]" />
          Soil Testing Bookings
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-xs uppercase text-[#6B7D72] border-b border-[#173F2A]/10">
              <tr>
                <th className="py-2.5">Booking ID</th>
                <th className="py-2.5">Farmer</th>
                <th className="py-2.5">Crop & Mode</th>
                <th className="py-2.5">Preferred Date</th>
                <th className="py-2.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#173F2A]/8">
              {soilBookings.map((b) => (
                <tr key={b.id}>
                  <td className="py-3 font-mono text-xs font-bold text-[#173F2A]">{b.id}</td>
                  <td className="py-3">
                    <p className="font-bold">{b.farmerName}</p>
                    <p className="text-xs text-[#6B7D72]">{b.mobile} • {b.village}</p>
                  </td>
                  <td className="py-3 text-xs">{b.crop} ({b.sampleMode})</td>
                  <td className="py-3 text-xs">{b.preferredDate}</td>
                  <td className="py-3">
                    <select
                      value={b.status}
                      onChange={(e) => updateSoilBookingStatus(b.id, e.target.value)}
                      className="px-2.5 py-1 rounded-lg border border-[#173F2A]/20 text-xs font-bold bg-[#FCFCF8]"
                    >
                      <option value="Scheduled">Scheduled</option>
                      <option value="Sample Collected">Sample Collected</option>
                      <option value="Lab Testing">Lab Testing</option>
                      <option value="Report Ready">Report Ready</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modals */}
      <Modal isOpen={newAccModal} onClose={() => setNewAccModal(false)} title="New Farmer Khata" maxWidth="max-w-md">
        <form onSubmit={handleCreateAccount} className="space-y-3">
          <input
            required
            type="text"
            placeholder="Farmer Full Name *"
            value={accForm.farmerName}
            onChange={(e) => setAccForm({ ...accForm, farmerName: e.target.value })}
            className="w-full px-3.5 py-2 rounded-xl border border-[#173F2A]/20 text-sm"
          />
          <input
            required
            type="text"
            placeholder="Mobile Number *"
            value={accForm.mobile}
            onChange={(e) => setAccForm({ ...accForm, mobile: e.target.value })}
            className="w-full px-3.5 py-2 rounded-xl border border-[#173F2A]/20 text-sm"
          />
          <input
            required
            type="text"
            placeholder="Village / District *"
            value={accForm.village}
            onChange={(e) => setAccForm({ ...accForm, village: e.target.value })}
            className="w-full px-3.5 py-2 rounded-xl border border-[#173F2A]/20 text-sm"
          />
          <div className="grid grid-cols-2 gap-3">
            <input
              type="number"
              placeholder="Credit Limit (₹)"
              value={accForm.creditLimit}
              onChange={(e) => setAccForm({ ...accForm, creditLimit: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-[#173F2A]/20 text-sm"
            />
            <input
              type="number"
              placeholder="Opening Udhaar (₹)"
              value={accForm.openingBalance}
              onChange={(e) => setAccForm({ ...accForm, openingBalance: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-[#173F2A]/20 text-sm"
            />
          </div>
          <div className="flex justify-end gap-2 pt-3">
            <button type="button" onClick={() => setNewAccModal(false)} className="px-4 py-2 text-sm">
              {t('cancel')}
            </button>
            <button type="submit" className="px-5 py-2 rounded-xl bg-[#173F2A] text-white text-sm font-bold">
              Create Account
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={Boolean(entryModal)}
        onClose={() => setEntryModal(null)}
        title={`${entryForm.type === 'credit' ? 'Add Udhaar' : 'Record Payment'} — ${entryModal?.farmerName || ''}`}
        maxWidth="max-w-md"
      >
        <form onSubmit={handleEntrySubmit} className="space-y-4">
          <input
            required
            type="number"
            min={1}
            placeholder="Amount (₹) *"
            value={entryForm.amount}
            onChange={(e) => setEntryForm({ ...entryForm, amount: e.target.value })}
            className="w-full px-3.5 py-2 rounded-xl border border-[#173F2A]/20 text-sm"
          />
          <input
            type="text"
            placeholder="Note (e.g. 2 Bags DAP / Cash Paid)"
            value={entryForm.note}
            onChange={(e) => setEntryForm({ ...entryForm, note: e.target.value })}
            className="w-full px-3.5 py-2 rounded-xl border border-[#173F2A]/20 text-sm"
          />
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setEntryModal(null)} className="px-4 py-2 text-sm">
              {t('cancel')}
            </button>
            <button type="submit" className="px-5 py-2 rounded-xl bg-[#173F2A] text-white text-sm font-bold">
              Save Entry
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
