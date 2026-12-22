import React from 'react';
import { useApp } from '../../context/AppContext';
import { useLanguage } from '../../context/LanguageContext';
import { Badge, getStatusVariant } from '../../components/ui/Badge';

export function AdminPayments() {
  const { orders, refundStatuses, updateRefundStatus } = useApp();
  const { t } = useLanguage();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#173F2A]">{t('adminPayments')}</h1>
        <p className="text-xs sm:text-sm text-[#4A5B51]">
          Demo payment transaction log, method tracking, and refund status management
        </p>
      </div>

      <div className="bg-white rounded-2xl border border-[#173F2A]/10 shadow-card overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-[#F5F3E9]/70 text-xs uppercase text-[#6B7D72] border-b border-[#173F2A]/10">
            <tr>
              <th className="px-5 py-3.5">Transaction ID</th>
              <th className="px-5 py-3.5">Order ID</th>
              <th className="px-5 py-3.5">Method</th>
              <th className="px-5 py-3.5">Amount</th>
              <th className="px-5 py-3.5">Status</th>
              <th className="px-5 py-3.5">Refund Interface</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#173F2A]/8">
            {orders.map((order) => {
              const refund = refundStatuses[order.id] || 'None';
              return (
                <tr key={order.id}>
                  <td className="px-5 py-3.5 font-mono text-xs font-bold text-[#173F2A]">
                    {order.transactionId}
                  </td>
                  <td className="px-5 py-3.5 font-mono text-xs">{order.id}</td>
                  <td className="px-5 py-3.5 text-xs font-medium">{order.paymentMethod}</td>
                  <td className="px-5 py-3.5 font-extrabold text-[#173F2A]">
                    ₹{order.total.toLocaleString('en-IN')}
                  </td>
                  <td className="px-5 py-3.5">
                    <Badge variant={getStatusVariant(order.paymentStatus)}>{order.paymentStatus}</Badge>
                  </td>
                  <td className="px-5 py-3.5">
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
