import React, { useState } from 'react';
import { Eye, FileText } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useLanguage } from '../../context/LanguageContext';
import { Badge, getStatusVariant } from '../../components/ui/Badge';
import { Modal } from '../../components/ui/Modal';
import { InvoiceModal } from '../../components/ui/InvoiceModal';

const ORDER_STATUSES = ['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];

export function AdminOrders() {
  const { orders, updateOrderStatus } = useApp();
  const { t } = useLanguage();
  const [statusFilter, setStatusFilter] = useState('All');
  const [activeOrder, setActiveOrder] = useState(null);
  const [invoiceOrder, setInvoiceOrder] = useState(null);

  const filtered = orders.filter((o) => statusFilter === 'All' || o.orderStatus === statusFilter);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#173F2A]">{t('adminOrders')}</h1>
          <p className="text-xs sm:text-sm text-[#4A5B51]">
            Confirm orders, update fulfillment stages, and view customer details
          </p>
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3.5 py-2 rounded-xl border border-[#173F2A]/15 bg-white text-sm font-semibold"
        >
          <option value="All">All Statuses ({orders.length})</option>
          {ORDER_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      <div className="bg-white rounded-2xl border border-[#173F2A]/10 shadow-card overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-[#F5F3E9]/70 text-xs uppercase text-[#6B7D72] border-b border-[#173F2A]/10">
            <tr>
              <th className="px-5 py-3.5">Order ID</th>
              <th className="px-5 py-3.5">Customer</th>
              <th className="px-5 py-3.5">Total</th>
              <th className="px-5 py-3.5">Payment</th>
              <th className="px-5 py-3.5">Order Status</th>
              <th className="px-5 py-3.5 text-right">{t('actions')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#173F2A]/8">
            {filtered.map((order) => (
              <tr key={order.id} className="hover:bg-[#FCFCF8]">
                <td className="px-5 py-3.5 font-mono font-bold text-[#173F2A]">{order.id}</td>
                <td className="px-5 py-3.5">
                  <p className="font-bold text-[#25332B]">{order.customerName}</p>
                  <p className="text-xs text-[#6B7D72]">
                    {order.mobile} • {order.village}
                  </p>
                </td>
                <td className="px-5 py-3.5 font-extrabold text-[#173F2A]">
                  ₹{order.total.toLocaleString('en-IN')}
                </td>
                <td className="px-5 py-3.5">
                  <Badge variant={getStatusVariant(order.paymentStatus)}>{order.paymentStatus}</Badge>
                  <p className="text-[11px] text-[#6B7D72] mt-0.5">{order.paymentMethod}</p>
                </td>
                <td className="px-5 py-3.5">
                  <select
                    value={order.orderStatus}
                    onChange={(e) => updateOrderStatus(order.id, e.target.value)}
                    className="px-2.5 py-1.5 rounded-lg border border-[#173F2A]/20 text-xs font-bold bg-[#FCFCF8]"
                  >
                    {ORDER_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </td>
                <td className="px-5 py-3.5 text-right space-x-2">
                  <button
                    type="button"
                    onClick={() => setInvoiceOrder(order)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#F5F3E9] text-[#173F2A] text-xs font-bold hover:bg-[#EAE5D3]"
                  >
                    <FileText className="w-3.5 h-3.5" /> Bill
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveOrder(order)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#EEF5F0] text-[#173F2A] text-xs font-bold hover:bg-[#D5E6DB]"
                  >
                    <Eye className="w-3.5 h-3.5" /> Details
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal
        isOpen={Boolean(activeOrder)}
        onClose={() => setActiveOrder(null)}
        title={`Order Details — ${activeOrder?.id || ''}`}
      >
        {activeOrder && (
          <div className="space-y-5 text-sm">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-[#F5F3E9]/70 p-4 rounded-xl">
              <div>
                <p className="text-xs font-bold text-[#6B7D72] uppercase">Customer</p>
                <p className="font-bold text-[#173F2A] mt-0.5">{activeOrder.customerName}</p>
                <p className="text-xs text-[#4A5B51]">{activeOrder.mobile} • {activeOrder.email}</p>
              </div>
              <div>
                <p className="text-xs font-bold text-[#6B7D72] uppercase">Delivery Address</p>
                <p className="text-xs text-[#25332B] mt-0.5">
                  {activeOrder.address}, {activeOrder.village}, {activeOrder.district}, {activeOrder.state} - {activeOrder.pinCode}
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-bold text-[#6B7D72] uppercase">Items Ordered</p>
              {activeOrder.items.map((item, idx) => (
                <div key={idx} className="flex justify-between p-3 rounded-xl border border-[#173F2A]/10">
                  <span>
                    {item.name} <strong>× {item.quantity}</strong>
                  </span>
                  <span className="font-bold">₹{(item.price * item.quantity).toLocaleString('en-IN')}</span>
                </div>
              ))}
            </div>

            <div className="flex justify-between items-center pt-3 border-t border-[#173F2A]/10">
              <span className="font-bold text-[#25332B]">Grand Total</span>
              <span className="text-xl font-extrabold text-[#173F2A]">
                ₹{activeOrder.total.toLocaleString('en-IN')}
              </span>
            </div>
          </div>
        )}
      </Modal>

      <InvoiceModal order={invoiceOrder} onClose={() => setInvoiceOrder(null)} />
    </div>
  );
}
