import React, { useState, useMemo } from 'react';
import { Download } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useLanguage } from '../../context/LanguageContext';

export function AdminReports() {
  const { orders, products, showToast } = useApp();
  const { t, getLocalized } = useLanguage();

  const [reportType, setReportType] = useState('sales');
  const [fromDate, setFromDate] = useState('2026-12-01');
  const [toDate, setToDate] = useState('2026-12-31');

  const filteredOrders = useMemo(() => {
    return orders.filter((o) => {
      const d = o.createdAt.slice(0, 10);
      return (!fromDate || d >= fromDate) && (!toDate || d <= toDate);
    });
  }, [orders, fromDate, toDate]);

  const totalRevenue = filteredOrders
    .filter((o) => o.orderStatus !== 'Cancelled')
    .reduce((s, o) => s + o.total, 0);

  const exportCsv = () => {
    let rows = [];
    if (reportType === 'inventory') {
      rows = [
        ['SKU', 'Product', 'Brand', 'MRP', 'Price', 'Stock'],
        ...products.map((p) => [p.sku, getLocalized(p.name), p.brand, p.mrp, p.price, p.stock]),
      ];
    } else {
      rows = [
        ['Order ID', 'Date', 'Customer', 'District', 'Payment', 'Status', 'Total'],
        ...filteredOrders.map((o) => [
          o.id,
          o.createdAt.slice(0, 10),
          o.customerName,
          o.district,
          o.paymentMethod,
          o.orderStatus,
          o.total,
        ]),
      ];
    }
    const csv = rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `advik-krushi-${reportType}-report.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('CSV report downloaded!', 'success');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#173F2A]">{t('adminReports')}</h1>
          <p className="text-xs sm:text-sm text-[#4A5B51]">
            Sales, revenue, product performance, and inventory analytics
          </p>
        </div>

        <button
          type="button"
          onClick={exportCsv}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#173F2A] text-white text-sm font-bold hover:bg-[#1F5638]"
        >
          <Download className="w-4 h-4" />
          {t('exportCsv')}
        </button>
      </div>

      {/* Controls */}
      <div className="bg-white rounded-2xl p-4 border border-[#173F2A]/10 flex flex-wrap items-center justify-between gap-4 shadow-card">
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'sales', label: 'Sales & Revenue' },
            { id: 'orders', label: 'Order Report' },
            { id: 'products', label: 'Product Performance' },
            { id: 'inventory', label: 'Inventory Report' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setReportType(tab.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold ${
                reportType === tab.id
                  ? 'bg-[#173F2A] text-white'
                  : 'bg-[#F5F3E9] text-[#25332B]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 text-xs">
          <input
            type="date"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
            className="px-3 py-1.5 rounded-lg border border-[#173F2A]/20"
          />
          <span>to</span>
          <input
            type="date"
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
            className="px-3 py-1.5 rounded-lg border border-[#173F2A]/20"
          />
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-[#173F2A]/10 shadow-card">
          <p className="text-xs font-semibold text-[#6B7D72]">Filtered Revenue</p>
          <p className="text-2xl font-extrabold text-[#173F2A] mt-1">
            ₹{totalRevenue.toLocaleString('en-IN')}
          </p>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-[#173F2A]/10 shadow-card">
          <p className="text-xs font-semibold text-[#6B7D72]">Orders in Range</p>
          <p className="text-2xl font-extrabold text-[#173F2A] mt-1">{filteredOrders.length}</p>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-[#173F2A]/10 shadow-card">
          <p className="text-xs font-semibold text-[#6B7D72]">Active SKUs</p>
          <p className="text-2xl font-extrabold text-[#173F2A] mt-1">{products.length}</p>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-[#173F2A]/10 shadow-card overflow-x-auto">
        {reportType === 'inventory' || reportType === 'products' ? (
          <table className="w-full text-left text-sm">
            <thead className="bg-[#F5F3E9]/70 text-xs uppercase text-[#6B7D72] border-b border-[#173F2A]/10">
              <tr>
                <th className="px-5 py-3.5">SKU</th>
                <th className="px-5 py-3.5">Product</th>
                <th className="px-5 py-3.5">Price</th>
                <th className="px-5 py-3.5">Stock</th>
                <th className="px-5 py-3.5">Stock Value</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#173F2A]/8">
              {products.map((p) => (
                <tr key={p.id}>
                  <td className="px-5 py-3 font-mono text-xs">{p.sku}</td>
                  <td className="px-5 py-3 font-bold">{getLocalized(p.name)}</td>
                  <td className="px-5 py-3">₹{p.price}</td>
                  <td className="px-5 py-3">{p.stock}</td>
                  <td className="px-5 py-3 font-bold text-[#173F2A]">
                    ₹{(p.price * p.stock).toLocaleString('en-IN')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="bg-[#F5F3E9]/70 text-xs uppercase text-[#6B7D72] border-b border-[#173F2A]/10">
              <tr>
                <th className="px-5 py-3.5">Order ID</th>
                <th className="px-5 py-3.5">Date</th>
                <th className="px-5 py-3.5">Customer</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#173F2A]/8">
              {filteredOrders.map((o) => (
                <tr key={o.id}>
                  <td className="px-5 py-3 font-mono font-bold text-[#173F2A]">{o.id}</td>
                  <td className="px-5 py-3 text-xs">{o.createdAt.slice(0, 10)}</td>
                  <td className="px-5 py-3 font-semibold">{o.customerName}</td>
                  <td className="px-5 py-3 text-xs">{o.orderStatus}</td>
                  <td className="px-5 py-3 font-bold text-[#173F2A]">
                    ₹{o.total.toLocaleString('en-IN')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
