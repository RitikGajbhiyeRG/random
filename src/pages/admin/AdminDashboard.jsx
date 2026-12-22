import React from 'react';
import { Link } from 'react-router-dom';
import {
  IndianRupee,
  ShoppingBag,
  Users,
  Clock,
  AlertTriangle,
  TrendingUp,
  ArrowUpRight,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useLanguage } from '../../context/LanguageContext';
import { Badge, getStatusVariant } from '../../components/ui/Badge';

const MONTHLY_REVENUE = [
  { month: 'Jul', amount: 42500 },
  { month: 'Aug', amount: 58200 },
  { month: 'Sep', amount: 64900 },
  { month: 'Oct', amount: 81400 },
  { month: 'Nov', amount: 74200 },
  { month: 'Dec', amount: 96800 },
];

export function AdminDashboard() {
  const { orders, products, customers } = useApp();
  const { t, getLocalized } = useLanguage();

  const validOrders = orders.filter((o) => o.orderStatus !== 'Cancelled');
  const totalRevenue = validOrders.reduce((s, o) => s + o.total, 0);
  const pendingOrders = orders.filter((o) => o.orderStatus === 'Pending').length;
  const lowStockProducts = products.filter((p) => p.stock <= 10);
  const totalUnitsSold = validOrders.reduce(
    (s, o) => s + o.items.reduce((acc, i) => acc + i.quantity, 0),
    0
  );

  const maxRev = Math.max(...MONTHLY_REVENUE.map((m) => m.amount));

  const statusCounts = ['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled'].map(
    (status) => ({
      status,
      count: orders.filter((o) => o.orderStatus === status).length,
    })
  );

  const bestSelling = [...products].sort((a, b) => (b.reviewsCount || 0) - (a.reviewsCount || 0)).slice(0, 4);

  const kpis = [
    {
      label: t('totalRevenue'),
      value: `₹${totalRevenue.toLocaleString('en-IN')}`,
      sub: 'Live demo orders total',
      icon: IndianRupee,
      color: 'bg-emerald-50 text-emerald-700',
    },
    {
      label: t('totalSales'),
      value: `${totalUnitsSold} Units`,
      sub: 'Across all active SKUs',
      icon: TrendingUp,
      color: 'bg-[#EEF5F0] text-[#173F2A]',
    },
    {
      label: t('totalOrders'),
      value: orders.length,
      sub: `${validOrders.length} active / completed`,
      icon: ShoppingBag,
      color: 'bg-sky-50 text-sky-700',
    },
    {
      label: t('totalCustomers'),
      value: customers.length,
      sub: 'Registered farmers',
      icon: Users,
      color: 'bg-amber-50 text-amber-700',
    },
    {
      label: t('pendingOrders'),
      value: pendingOrders,
      sub: 'Awaiting confirmation',
      icon: Clock,
      color: 'bg-orange-50 text-orange-700',
    },
    {
      label: t('lowStockProducts'),
      value: lowStockProducts.length,
      sub: 'Stock ≤ 10 units',
      icon: AlertTriangle,
      color: 'bg-red-50 text-red-700',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#173F2A]">{t('adminDashboard')}</h1>
          <p className="text-xs sm:text-sm text-[#4A5B51]">
            Store performance overview • Demo data synced with storefront LocalStorage
          </p>
        </div>
        <Link
          to="/admin/reports"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#173F2A] text-white text-xs font-bold hover:bg-[#1F5638]"
        >
          View Full Reports <ArrowUpRight className="w-4 h-4" />
        </Link>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className="bg-white rounded-2xl p-4 border border-[#173F2A]/10 shadow-card"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#6B7D72]">{kpi.label}</span>
                <div className={`p-2 rounded-xl ${kpi.color}`}>
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              <p className="text-xl font-extrabold text-[#173F2A] mt-2">{kpi.value}</p>
              <p className="text-[11px] text-[#6B7D72] mt-0.5">{kpi.sub}</p>
            </div>
          );
        })}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Revenue Analytics Chart */}
        <div className="lg:col-span-2 bg-white rounded-2xl p-6 border border-[#173F2A]/10 shadow-card">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-base font-bold text-[#173F2A]">Revenue Analytics (6 Months Demo)</h2>
              <p className="text-xs text-[#6B7D72]">Monthly agri-input sales trend</p>
            </div>
            <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full">
              +18.4% vs last season
            </span>
          </div>
          <div className="h-56 flex items-end gap-3 sm:gap-5 pt-4">
            {MONTHLY_REVENUE.map((item) => {
              const heightPct = Math.round((item.amount / maxRev) * 100);
              return (
                <div key={item.month} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                  <span className="text-[11px] font-bold text-[#173F2A]">
                    ₹{(item.amount / 1000).toFixed(0)}k
                  </span>
                  <div className="w-full bg-[#F5F3E9] rounded-t-xl h-40 flex items-end overflow-hidden">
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

        {/* Order Status Distribution */}
        <div className="bg-white rounded-2xl p-6 border border-[#173F2A]/10 shadow-card">
          <h2 className="text-base font-bold text-[#173F2A] mb-4">Order Status Distribution</h2>
          <div className="space-y-3">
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
                  <div className="h-2 rounded-full bg-[#F5F3E9] overflow-hidden">
                    <div
                      style={{ width: `${pct}%` }}
                      className="h-full bg-[#D99B35] rounded-full"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom Row: Recent Orders, Best Selling, Inventory Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-2xl p-6 border border-[#173F2A]/10 shadow-card overflow-x-auto">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-[#173F2A]">Recent Orders</h2>
            <Link to="/admin/orders" className="text-xs font-bold text-[#D99B35] hover:underline">
              Manage Orders
            </Link>
          </div>
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="text-[#6B7D72] border-b border-[#173F2A]/10">
              <tr>
                <th className="py-2.5 font-semibold">Order ID</th>
                <th className="py-2.5 font-semibold">Customer</th>
                <th className="py-2.5 font-semibold">Amount</th>
                <th className="py-2.5 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#173F2A]/8">
              {orders.slice(0, 5).map((order) => (
                <tr key={order.id}>
                  <td className="py-3 font-mono font-bold text-[#173F2A]">{order.id}</td>
                  <td className="py-3">
                    <p className="font-semibold text-[#25332B]">{order.customerName}</p>
                    <p className="text-[11px] text-[#6B7D72]">{order.district}</p>
                  </td>
                  <td className="py-3 font-bold">₹{order.total.toLocaleString('en-IN')}</td>
                  <td className="py-3">
                    <Badge variant={getStatusVariant(order.orderStatus)}>{order.orderStatus}</Badge>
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
            {lowStockProducts.length === 0 ? (
              <p className="text-xs text-[#6B7D72]">All products have healthy stock levels.</p>
            ) : (
              <div className="space-y-2.5">
                {lowStockProducts.slice(0, 4).map((p) => (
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

          {/* Best Selling */}
          <div className="bg-white rounded-2xl p-5 border border-[#173F2A]/10 shadow-card">
            <h2 className="text-base font-bold text-[#173F2A] mb-3">Best-Selling Products</h2>
            <div className="space-y-2.5">
              {bestSelling.map((p) => (
                <div key={p.id} className="flex items-center justify-between text-xs">
                  <span className="font-medium text-[#25332B] truncate pr-2">
                    {getLocalized(p.name)}
                  </span>
                  <span className="font-bold text-[#173F2A] shrink-0">
                    ₹{p.price.toLocaleString('en-IN')}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
