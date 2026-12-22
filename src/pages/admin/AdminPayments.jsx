import React, { useState, useMemo, useRef } from 'react';
import { Download, Search } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useLanguage } from '../../context/LanguageContext';
import { Badge, getStatusVariant } from '../../components/ui/Badge';
import { exportToCsv, useTableDragScroll } from '../../utils/adminTools';

export function AdminPayments() {
  const { orders, refundStatuses, updateRefundStatus, recordAuditLog, showToast } = useApp();
  const { t } = useLanguage();
  const [statusFilter, setStatusFilter] = useState('All');
  const [search, setSearch] = useState('');
  const tableRef = useRef(null);
  useTableDragScroll(tableRef);

  const paidTotal = orders
    .filter((o) => o.paymentStatus === 'Paid')
    .reduce((s, o) => s + o.total, 0);
  const pendingTotal = orders
    .filter((o) => o.paymentStatus === 'Pending' && o.orderStatus !== 'Cancelled')
    .reduce((s, o) => s + o.total, 0);
  const refundsActive = Object.values(refundStatuses).filter((s) => s === 'Requested').length;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((o) => {
      if (statusFilter !== 'All' && o.paymentStatus !== statusFilter) return false;
      if (!q) return true;
      return [o.id, o.transactionId, o.customerName, o.paymentMethod, o.mobile]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q));
    });
  }, [orders, statusFilter, search]);

  const handleExport = () => {
    exportToCsv(
      'advik-krushi-payments',
      ['Transaction ID', 'Order ID', 'Date', 'Farmer', 'Method', 'Amount (INR)', 'Payment Status', 'Refund Status'],
      filtered.map((o) => [
        o.transactionId,
        o.id,
        o.createdAt?.slice(0, 10),
        o.customerName,
        o.paymentMethod,
        o.total,
        o.paymentStatus,
        refundStatuses[o.id] || 'None',
      ])
    );
    recordAuditLog('Exports', 'Payments CSV', `Exported ${filtered.length} payment records`, 'info');
    showToast('Payments ledger CSV downloaded!', 'success');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#173F2A]">{t('adminPayments')}</h1>
          <p className="text-xs sm:text-sm text-[#4A5B51]">
            Payment reconciliation ledger for UPI / online payments, COD, and refunds
          </p>
        </div>

        <button
          type="button"
          onClick={handleExport}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#173F2A] hover:bg-[#1F5638] text-white text-xs font-bold"
        >
          <Download className="w-4 h-4" /> Export CSV
        </button>
      </div>

      {/* Summary KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Collected (Paid)', val: `₹${paidTotal.toLocaleString('en-IN')}`, tone: 'text-emerald-700' },
          { label: 'COD / Pending', val: `₹${pendingTotal.toLocaleString('en-IN')}`, tone: 'text-amber-700' },
          { label: 'Refunds Requested', val: refundsActive, tone: refundsActive > 0 ? 'text-red-600' : 'text-[#173F2A]' },
          { label: 'Total Transactions', val: orders.length, tone: 'text-[#173F2A]' },
        ].map((k) => (
          <div key={k.label} className="bg-white rounded-2xl p-4 border border-[#173F2A]/10 shadow-card">
            <p className="text-xs font-semibold text-[#6B7D72]">{k.label}</p>
            <p className={`text-xl font-extrabold mt-1 ${k.tone}`}>{k.val}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl p-4 border border-[#173F2A]/10 shadow-card flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {['All', 'Paid', 'Pending', 'Refund Initiated'].map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setStatusFilter(s)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors ${
                statusFilter === s
                  ? 'bg-[#173F2A] text-white'
                  : 'bg-[#F5F3E9] text-[#25332B] hover:bg-[#EEF5F0]'
              }`}
            >
              {s}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-[#6B7D72] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search TXN ID, order, farmer..."
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#FCFCF8] border border-[#173F2A]/15 text-xs"
          />
        </div>
      </div>

      <div
        ref={tableRef}
        className="bg-white rounded-2xl border border-[#173F2A]/10 shadow-card overflow-x-auto"
      >
        <table className="w-full text-left text-sm min-w-[700px]">
          <thead className="bg-[#F5F3E9]/70 text-xs uppercase text-[#6B7D72] border-b border-[#173F2A]/10">
            <tr>
              <th className="px-4 py-3.5">Transaction ID</th>
              <th className="px-4 py-3.5">Order / Farmer</th>
              <th className="px-4 py-3.5">Method</th>
              <th className="px-4 py-3.5">Amount</th>
              <th className="px-4 py-3.5">Status</th>
              <th className="px-4 py-3.5">Refund Control</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#173F2A]/10">
            {filtered.map((order) => {
              const refund = refundStatuses[order.id] || 'None';
              return (
                <tr key={order.id} className="hover:bg-[#FCFCF8]">
                  <td className="px-4 py-3.5 font-mono text-xs font-bold text-[#173F2A]">
                    {order.transactionId}
                  </td>
                  <td className="px-4 py-3.5">
                    <p className="font-mono text-xs font-bold text-[#25332B]">{order.id}</p>
                    <p className="text-[11px] text-[#6B7D72]">{order.customerName}</p>
                  </td>
                  <td className="px-4 py-3.5 text-xs font-medium">{order.paymentMethod}</td>
                  <td className="px-4 py-3.5 font-extrabold text-[#173F2A]">
                    ₹{order.total.toLocaleString('en-IN')}
                  </td>
                  <td className="px-4 py-3.5">
                    <Badge variant={getStatusVariant(order.paymentStatus)}>{order.paymentStatus}</Badge>
                  </td>
                  <td className="px-4 py-3.5">
                    <select
                      value={refund}
                      onChange={(e) => updateRefundStatus(order.id, e.target.value)}
                      className="px-2.5 py-1 rounded-lg border border-[#173F2A]/20 text-xs font-semibold bg-[#FCFCF8]"
                    >
                      <option value="None">No Refund</option>
                      <option value="Requested">Refund Requested</option>
                      <option value="Processed">Refund Processed</option>
                    </select>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
