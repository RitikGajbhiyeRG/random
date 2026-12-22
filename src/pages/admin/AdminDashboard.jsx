import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  IndianRupee,
  ShoppingBag,
  Users,
  Clock,
  AlertTriangle,
  TrendingUp,
  ArrowUpRight,
  FlaskConical,
  MessageSquare,
  FileText,
  History,
  BookOpenCheck,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useLanguage } from '../../context/LanguageContext';
import { Badge, getStatusVariant } from '../../components/ui/Badge';
import { InvoiceModal } from '../../components/ui/InvoiceModal';
import { isUrgentInquiry } from '../../utils/adminTools';

const MONTHLY_REVENUE = [
  { month: 'Jul', amount: 42500 },
  { month: 'Aug', amount: 58200 },
  { month: 'Sep', amount: 64900 },
  { month: 'Oct', amount: 81400 },
  { month: 'Nov', amount: 74200 },
  { month: 'Dec', amount: 96800 },
];

export function AdminDashboard() {
  const { orders, products, customers, soilBookings, khataAccounts, inquiries, auditLogs } = useApp();
  const { t, getLocalized } = useLanguage();
  const [invoiceOrder, setInvoiceOrder] = useState(null);

  const validOrders = orders.filter((o) => o.orderStatus !== 'Cancelled');
  const totalRevenue = validOrders.reduce((s, o) => s + o.total, 0);
  const pendingOrders = orders.filter((o) => o.orderStatus === 'Pending').length;
  const lowStockProducts = products.filter((p) => p.stock > 0 && p.stock <= 10);
  const outOfStockProducts = products.filter((p) => p.stock === 0);
  const totalUnitsSold = validOrders.reduce(
    (s, o) => s + o.items.reduce((acc, i) => acc + i.quantity, 0),
    0
  );
  const totalKhataDue = (khataAccounts || []).reduce((s, k) => s + (k.balance || 0), 0);
  const pendingSoilCount = (soilBookings || []).filter(
    (b) => b.status === 'Scheduled' || b.status === 'Pending'
  ).length;
  const urgentInquiriesCount = (inquiries || []).filter(
    (i) => i.status === 'New' && isUrgentInquiry(`${i.crop} ${i.message}`)
  ).length;
  const newInquiriesCount = (inquiries || []).filter((i) => i.status === 'New').length;

  const maxRev = Math.max(...MONTHLY_REVENUE.map((m) => m.amount));

  // Sales breakdown by Agri Category
  const categoryRevenue = ['fertilizers', 'medicines', 'seeds'].map((slug) => {
    const label =
      slug === 'fertilizers'
        ? 'Fertilizers'
        : slug === 'medicines'
        ? 'Crop Medicines'
        : 'Hybrid Seeds';
    const amount = validOrders.reduce((sum, o) => {
      const catSum = (o.items || []).reduce((acc, item) => {
        const prod = products.find((p) => p.id === item.productId);
        return prod?.categorySlug === slug ? acc + item.price * item.quantity : acc;
      }, 0);
      return sum + catSum;
    }, 0);
    return { slug, label, amount };
  });
  const totalCatRev = categoryRevenue.reduce((s, c) => s + c.amount, 0) || 1;

  const statusCounts = ['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled'].map(
    (status) => ({
      status,
      count: orders.filter((o) => o.orderStatus === status).length,
    })
  );

  const kpis = [
    {
      label: t('totalRevenue'),
      value: `₹${totalRevenue.toLocaleString('en-IN')}`,
      sub: `${validOrders.length} active/completed`,
      icon: IndianRupee,
      color: 'bg-emerald-50 text-emerald-700',
      to: '/admin/payments',
    },
    {
      label: t('totalSales'),
      value: `${totalUnitsSold} Units`,
      sub: `Across ${products.length} SKUs`,
      icon: TrendingUp,
      color: 'bg-[#EEF5F0] text-[#173F2A]',
      to: '/admin/reports',
    },
    {
      label: t('totalOrders'),
      value: orders.length,
      sub: `${pendingOrders} pending approval`,
      icon: ShoppingBag,
      color: 'bg-sky-50 text-sky-700',
      to: '/admin/orders',
    },
    {
      label: t('totalCustomers'),
      value: customers.length,
      sub: 'Registered farmers',
      icon: Users,
      color: 'bg-amber-50 text-amber-700',
      to: '/admin/customers',
    },
    {
      label: 'Khata Pending',
      value: `₹${totalKhataDue.toLocaleString('en-IN')}`,
      sub: `${(khataAccounts || []).length} credit accounts`,
      icon: BookOpenCheck,
      color: 'bg-orange-50 text-orange-700',
      to: '/admin/khata',
    },
    {
      label: t('lowStockProducts'),
      value: lowStockProducts.length + outOfStockProducts.length,
      sub: `${outOfStockProducts.length} out • ${lowStockProducts.length} low`,
      icon: AlertTriangle,
      color: 'bg-red-50 text-red-700',
      to: '/admin/inventory',
    },
  ];

  const alertCards = [
    {
      label: 'Pending Orders',
      count: pendingOrders,
      hint: 'Confirm & pack',
      icon: Clock,
      to: '/admin/orders',
      tone: 'border-amber-200 bg-amber-50/70 text-amber-900',
    },
    {
      label: 'Out of Stock',
      count: outOfStockProducts.length,
      hint: 'Restock immediately',
      icon: AlertTriangle,
      to: '/admin/inventory',
      tone: 'border-red-200 bg-red-50/80 text-red-900',
    },
    {
      label: 'Low Stock SKUs',
      count: lowStockProducts.length,
      hint: 'Stock ≤ 10 units',
      icon: AlertTriangle,
      to: '/admin/inventory',
      tone: 'border-orange-200 bg-orange-50/70 text-orange-900',
    },
    {
      label: 'Soil Tests Due',
      count: pendingSoilCount,
      hint: 'From Krushi Doctor',
      icon: FlaskConical,
      to: '/admin/soil-tests',
      tone: 'border-sky-200 bg-sky-50/70 text-sky-900',
    },
    {
      label: urgentInquiriesCount > 0 ? 'Urgent Inquiries' : 'New Inquiries',
      count: newInquiriesCount,
      hint: urgentInquiriesCount > 0 ? `${urgentInquiriesCount} urgent blight/bulk` : 'From Contact Us',
      icon: MessageSquare,
      to: '/admin/inquiries',
      tone:
        urgentInquiriesCount > 0
          ? 'border-red-300 bg-red-50 text-red-900'
          : 'border-emerald-200 bg-[#EEF5F0] text-[#173F2A]',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#173F2A]">{t('adminDashboard')}</h1>
          <p className="text-xs sm:text-sm text-[#4A5B51]">
            Advik Krushi Kendra live command center • Click any metric card to drill in
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            to="/admin/orders"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-[#173F2A]/15 text-[#173F2A] text-xs font-bold hover:bg-[#EEF5F0]"
          >
            Manage Orders
          </Link>
          <Link
            to="/admin/reports"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#173F2A] text-white text-xs font-bold hover:bg-[#1F5638]"
          >
            Full Reports <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      {/* 6 Clickable KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3.5">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <Link
              key={kpi.label}
              to={kpi.to}
              className="group bg-white rounded-2xl p-4 border border-[#173F2A]/10 hover:border-[#173F2A]/35 shadow-card hover:shadow-card-hover transition-all"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#6B7D72]">{kpi.label}</span>
                <div className={`p-2 rounded-xl ${kpi.color}`}>
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              <p className="text-xl font-extrabold text-[#173F2A] mt-2">{kpi.value}</p>
              <p className="text-[11px] text-[#6B7D72] mt-0.5 flex items-center justify-between">
                <span>{kpi.sub}</span>
                <ArrowUpRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 text-[#173F2A] transition-opacity" />
              </p>
            </Link>
          );
        })}
      </div>

      {/* 5 Urgent Action Alerts Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {alertCards.map((a) => {
          const Icon = a.icon;
          return (
            <Link
              key={a.label}
              to={a.to}
              className={`rounded-2xl p-3.5 border flex items-center justify-between gap-2 transition-transform hover:-translate-y-0.5 ${a.tone}`}
            >
              <div className="min-w-0">
                <p className="text-[11px] font-bold truncate">{a.label}</p>
                <p className="text-[10px] opacity-80 truncate">{a.hint}</p>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <span className="text-xl font-extrabold leading-none">{a.count}</span>
                <Icon className="w-4 h-4 opacity-70 hidden sm:block" />
              </div>
            </Link>
          );
        })}
      </div>

      {/* Analytics Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-2xl p-6 border border-[#173F2A]/10 shadow-card">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-base font-bold text-[#173F2A]">Seasonal Revenue Trend (6 Months)</h2>
              <p className="text-xs text-[#6B7D72]">Fertilizers, crop protection & certified seeds</p>
            </div>
            <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full">
              +18.4% vs last season
            </span>
          </div>
          <div className="h-52 flex items-end gap-3 sm:gap-5 pt-4">
            {MONTHLY_REVENUE.map((item) => {
              const heightPct = Math.round((item.amount / maxRev) * 100);
              return (
                <div key={item.month} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                  <span className="text-[11px] font-bold text-[#173F2A]">
                    ₹{(item.amount / 1000).toFixed(0)}k
                  </span>
                  <div className="w-full bg-[#F5F3E9] rounded-t-xl h-36 flex items-end overflow-hidden">
                    <div
                      style={{ height: `${heightPct}%` }}
                      className="w-full bg-gradient-to-t from-[#173F2A] to-[#2E754D] rounded-t-xl transition-all duration-500"
                    />
                  </div>
                  <span className="text-xs font-semibold text-[#6B7D72]">{item.month}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Category Sales Mix + Order Distribution */}
        <div className="space-y-6">
          <div className="bg-white rounded-2xl p-5 border border-[#173F2A]/10 shadow-card">
            <h2 className="text-base font-bold text-[#173F2A] mb-3.5">Sales by Agri Category</h2>
            <div className="space-y-3">
              {categoryRevenue.map((c) => {
                const pct = Math.round((c.amount / totalCatRev) * 100);
                return (
                  <div key={c.slug}>
                    <div className="flex justify-between text-xs font-semibold mb-1">
                      <span className="text-[#25332B]">{c.label}</span>
                      <span className="text-[#173F2A] font-bold">
                        ₹{c.amount.toLocaleString('en-IN')} ({pct}%)
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-[#F5F3E9] overflow-hidden">
                      <div
                        style={{ width: `${pct}%` }}
                        className="h-full bg-[#173F2A] rounded-full"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="bg-white rounded-2xl p-5 border border-[#173F2A]/10 shadow-card">
            <h2 className="text-base font-bold text-[#173F2A] mb-3">Order Status Breakdown</h2>
            <div className="space-y-2.5">
              {statusCounts.map((s) => {
                const pct = orders.length ? Math.round((s.count / orders.length) * 100) : 0;
                return (
                  <div key={s.status}>
                    <div className="flex justify-between text-xs font-semibold mb-1">
                      <span className="text-[#25332B]">{s.status}</span>
                      <span className="text-[#6B7D72]">
                        {s.count} ({pct}%)
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-[#F5F3E9] overflow-hidden">
                      <div style={{ width: `${pct}%` }} className="h-full bg-[#D99B35] rounded-full" />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Row: Recent Orders + Inventory Alerts & Live Audit Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-2xl p-5 sm:p-6 border border-[#173F2A]/10 shadow-card overflow-x-auto">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-[#173F2A]">Recent Farmer Orders</h2>
            <Link to="/admin/orders" className="text-xs font-bold text-[#D99B35] hover:underline">
              View All Orders
            </Link>
          </div>
          <table className="w-full text-left text-xs sm:text-sm min-w-[520px]">
            <thead className="text-[#6B7D72] border-b border-[#173F2A]/10">
              <tr>
                <th className="py-2.5 font-semibold">Order ID</th>
                <th className="py-2.5 font-semibold">Farmer</th>
                <th className="py-2.5 font-semibold">Amount</th>
                <th className="py-2.5 font-semibold">Status</th>
                <th className="py-2.5 font-semibold text-right">Invoice</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#173F2A]/10">
              {orders.slice(0, 6).map((order) => (
                <tr key={order.id} className="hover:bg-[#FCFCF8]">
                  <td className="py-3 font-mono font-bold text-[#173F2A]">{order.id}</td>
                  <td className="py-3">
                    <p className="font-semibold text-[#25332B]">{order.customerName}</p>
                    <p className="text-[11px] text-[#6B7D72]">
                      {order.village} • {order.district}
                    </p>
                  </td>
                  <td className="py-3 font-bold">₹{order.total.toLocaleString('en-IN')}</td>
                  <td className="py-3">
                    <Badge variant={getStatusVariant(order.orderStatus)}>{order.orderStatus}</Badge>
                  </td>
                  <td className="py-3 text-right">
                    <button
                      type="button"
                      onClick={() => setInvoiceOrder(order)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#F5F3E9] text-[#173F2A] text-xs font-bold hover:bg-[#EAE5D3]"
                    >
                      <FileText className="w-3.5 h-3.5" /> Bill
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="space-y-6">
          {/* Inventory Alerts */}
          <div className="bg-white rounded-2xl p-5 border border-[#173F2A]/10 shadow-card">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-base font-bold text-[#173F2A]">Inventory Alerts</h2>
              <Link to="/admin/inventory" className="text-xs font-bold text-[#D99B35] hover:underline">
                Restock
              </Link>
            </div>
            {[...outOfStockProducts, ...lowStockProducts].length === 0 ? (
              <p className="text-xs text-[#6B7D72]">All products have healthy stock levels.</p>
            ) : (
              <div className="space-y-2">
                {[...outOfStockProducts, ...lowStockProducts].slice(0, 4).map((p) => (
                  <div
                    key={p.id}
                    className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-red-50/70 border border-red-100 text-xs"
                  >
                    <span className="font-semibold text-[#25332B] truncate">
                      {getLocalized(p.name)}
                    </span>
                    <Badge variant={p.stock === 0 ? 'red' : 'gold'}>
                      {p.stock === 0 ? 'Out' : `${p.stock} left`}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Live Audit Activity Feed */}
          <div className="bg-white rounded-2xl p-5 border border-[#173F2A]/10 shadow-card">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-base font-bold text-[#173F2A] flex items-center gap-1.5">
                <History className="w-4 h-4 text-[#D99B35]" /> Recent Activity
              </h2>
              <Link to="/admin/audit-logs" className="text-xs font-bold text-[#D99B35] hover:underline">
                All Logs
              </Link>
            </div>
            <div className="space-y-2.5">
              {(auditLogs || []).slice(0, 4).map((log) => (
                <div key={log.id} className="text-xs pb-2.5 border-b border-[#173F2A]/10 last:border-b-0 last:pb-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-[#173F2A] truncate">{log.action}</span>
                    <span className="text-[10px] font-mono text-[#6B7D72] shrink-0">
                      {log.timestamp.slice(5)}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#4A5B51] mt-0.5 line-clamp-1">{log.details}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <InvoiceModal order={invoiceOrder} onClose={() => setInvoiceOrder(null)} />
    </div>
  );
}
