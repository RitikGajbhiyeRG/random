import React, { useState, useMemo, useRef } from 'react';
import { Eye, FileText, Download, Search, MessageCircle, Phone } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useLanguage } from '../../context/LanguageContext';
import { Badge, getStatusVariant } from '../../components/ui/Badge';
import { Modal } from '../../components/ui/Modal';
import { InvoiceModal } from '../../components/ui/InvoiceModal';
import { exportToCsv, useTableDragScroll } from '../../utils/adminTools';

const ORDER_STATUSES = ['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];

export function AdminOrders() {
  const { orders, updateOrderStatus, recordAuditLog, showToast } = useApp();
  const { t } = useLanguage();
  const [statusFilter, setStatusFilter] = useState('All');
  const [deliveryFilter, setDeliveryFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [activeOrder, setActiveOrder] = useState(null);
  const [invoiceOrder, setInvoiceOrder] = useState(null);
  const tableRef = useRef(null);
  useTableDragScroll(tableRef);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((o) => {
      if (statusFilter !== 'All' && o.orderStatus !== statusFilter) return false;
      if (deliveryFilter !== 'All' && o.deliveryType !== deliveryFilter) return false;
      if (!q) return true;
      return [o.id, o.customerName, o.mobile, o.village, o.district, o.paymentMethod]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q));
    });
  }, [orders, statusFilter, deliveryFilter, search]);

  const handleExport = () => {
    exportToCsv(
      'advik-krushi-orders',
      ['Order ID', 'Date', 'Farmer', 'Mobile', 'Village', 'District', 'Delivery Type', 'Payment', 'Payment Status', 'Order Status', 'Total (INR)'],
      filtered.map((o) => [
        o.id,
        o.createdAt?.slice(0, 10),
        o.customerName,
        o.mobile,
        o.village,
        o.district,
        o.deliveryType,
        o.paymentMethod,
        o.paymentStatus,
        o.orderStatus,
        o.total,
      ])
    );
    recordAuditLog('Exports', 'Orders CSV', `Exported ${filtered.length} orders`, 'info');
    showToast('Orders CSV downloaded!', 'success');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#173F2A]">{t('adminOrders')}</h1>
          <p className="text-xs sm:text-sm text-[#4A5B51]">
            Confirm orders, update dispatch stages, send WhatsApp updates, and print GST bills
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

      {/* Filters & Search Bar */}
      <div className="bg-white rounded-2xl p-4 border border-[#173F2A]/10 shadow-card space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-[#6B7D72] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search order ID, farmer, mobile, village..."
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#FCFCF8] border border-[#173F2A]/15 text-xs"
            />
          </div>

          <div className="flex gap-1.5">
            {['All', 'Home Delivery', 'Store Pickup'].map((dt) => (
              <button
                key={dt}
                type="button"
                onClick={() => setDeliveryFilter(dt)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors ${
                  deliveryFilter === dt
                    ? 'bg-[#D99B35] text-[#0B1F15]'
                    : 'bg-[#F5F3E9] text-[#25332B] hover:bg-[#EEF5F0]'
                }`}
              >
                {dt}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {['All', ...ORDER_STATUSES].map((s) => {
            const count =
              s === 'All' ? orders.length : orders.filter((o) => o.orderStatus === s).length;
            return (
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
                {s} ({count})
              </button>
            );
          })}
        </div>
      </div>

      <div
        ref={tableRef}
        className="bg-white rounded-2xl border border-[#173F2A]/10 shadow-card overflow-x-auto"
      >
        <table className="w-full text-left text-sm min-w-[780px]">
          <thead className="bg-[#F5F3E9]/70 text-xs uppercase text-[#6B7D72] border-b border-[#173F2A]/10">
            <tr>
              <th className="px-4 py-3.5">Order ID</th>
              <th className="px-4 py-3.5">Farmer</th>
              <th className="px-4 py-3.5">Delivery</th>
              <th className="px-4 py-3.5">Total</th>
              <th className="px-4 py-3.5">Payment</th>
              <th className="px-4 py-3.5">Order Status</th>
              <th className="px-4 py-3.5 text-right">{t('actions')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#173F2A]/10">
            {filtered.map((order) => {
              const digits = String(order.mobile || '').replace(/\D/g, '').slice(-10);
              return (
                <tr key={order.id} className="hover:bg-[#FCFCF8]">
                  <td className="px-4 py-3.5 font-mono text-xs font-bold text-[#173F2A] whitespace-nowrap">
                    {order.id}
                  </td>
                  <td className="px-4 py-3.5">
                    <p className="font-bold text-[#25332B] text-xs sm:text-sm">{order.customerName}</p>
                    <p className="text-[11px] text-[#6B7D72]">
                      {order.mobile} • {order.village}
                    </p>
                  </td>
                  <td className="px-4 py-3.5 text-xs font-semibold text-[#4A5B51] whitespace-nowrap">
                    {order.deliveryType || 'Home Delivery'}
                  </td>
                  <td className="px-4 py-3.5 font-extrabold text-[#173F2A] whitespace-nowrap">
                    ₹{order.total.toLocaleString('en-IN')}
                  </td>
                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <Badge variant={getStatusVariant(order.paymentStatus)}>{order.paymentStatus}</Badge>
                    <p className="text-[10px] text-[#6B7D72] mt-0.5">{order.paymentMethod}</p>
                  </td>
                  <td className="px-4 py-3.5">
                    <select
                      value={order.orderStatus}
                      onChange={(e) => updateOrderStatus(order.id, e.target.value)}
                      className="px-2.5 py-1.5 rounded-lg border border-[#173F2A]/20 text-xs font-bold bg-[#FCFCF8]"
                    >
                      {ORDER_STATUSES.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </td>
                  <td className="px-4 py-3.5 text-right whitespace-nowrap space-x-1.5">
                    <a
                      href={`https://wa.me/91${digits}?text=${encodeURIComponent(
                        `Namaste ${order.customerName}, your Advik Krushi Kendra order ${order.id} (₹${order.total}) status is: ${order.orderStatus}.`
                      )}`}
                      target="_blank"
                      rel="noreferrer"
                      title="WhatsApp status update"
                      className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 align-middle"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                    </a>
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
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#EEF5F0] text-[#173F2A] text-xs font-bold hover:bg-[#D5E6DB]"
                    >
                      <Eye className="w-3.5 h-3.5" /> View
                    </button>
                  </td>
                </tr>
              );
            })}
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
                <p className="text-xs font-bold text-[#6B7D72] uppercase">Farmer</p>
                <p className="font-bold text-[#173F2A] mt-0.5">{activeOrder.customerName}</p>
                <p className="text-xs text-[#4A5B51]">{activeOrder.mobile} • {activeOrder.email}</p>
                <a
                  href={`tel:${String(activeOrder.mobile || '').replace(/\D/g, '')}`}
                  className="inline-flex items-center gap-1 mt-2 text-xs font-bold text-[#173F2A] underline"
                >
                  <Phone className="w-3 h-3" /> Call Farmer
                </a>
              </div>
              <div>
                <p className="text-xs font-bold text-[#6B7D72] uppercase">Delivery Address</p>
                <p className="text-xs text-[#25332B] mt-0.5">
                  {activeOrder.address}, {activeOrder.village}, {activeOrder.district}, {activeOrder.state} - {activeOrder.pinCode}
                </p>
                <p className="text-[11px] font-semibold text-[#173F2A] mt-1">
                  {activeOrder.deliveryType} • {activeOrder.assignedDriver || 'Unassigned'}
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
