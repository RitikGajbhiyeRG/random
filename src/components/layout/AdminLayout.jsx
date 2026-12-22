import React, { useState } from 'react';
import { NavLink, Outlet, Link, Navigate, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  FolderTree,
  Warehouse,
  ClipboardList,
  Users,
  CreditCard,
  Truck,
  TicketPercent,
  BarChart3,
  Settings,
  BookOpenCheck,
  Sprout,
  Menu,
  X,
  ArrowLeft,
  Globe,
  LogOut,
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useApp } from '../../context/AppContext';

export function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { language, setLanguage, t, LANGUAGES } = useLanguage();
  const { settings, orders, products, adminToken, adminLogout } = useApp();
  const navigate = useNavigate();

  if (!adminToken) {
    return <Navigate to="/admin/login" replace />;
  }

  const handleLogout = () => {
    adminLogout();
    navigate('/admin/login', { replace: true });
  };

  const pendingOrdersCount = orders.filter((o) => o.orderStatus === 'Pending').length;
  const lowStockCount = products.filter((p) => p.stock <= 10).length;

  const links = [
    { to: '/admin', label: t('adminDashboard'), icon: LayoutDashboard, end: true },
    { to: '/admin/products', label: t('adminProducts'), icon: Package },
    { to: '/admin/categories', label: t('adminCategories'), icon: FolderTree },
    { to: '/admin/inventory', label: t('adminInventory'), icon: Warehouse, badge: lowStockCount || null },
    { to: '/admin/orders', label: t('adminOrders'), icon: ClipboardList, badge: pendingOrdersCount || null },
    { to: '/admin/customers', label: t('adminCustomers'), icon: Users },
    { to: '/admin/payments', label: t('adminPayments'), icon: CreditCard },
    { to: '/admin/delivery', label: t('adminDelivery'), icon: Truck },
    { to: '/admin/coupons', label: t('adminCoupons'), icon: TicketPercent },
    { to: '/admin/khata', label: t('adminKhata'), icon: BookOpenCheck },
    { to: '/admin/reports', label: t('adminReports'), icon: BarChart3 },
    { to: '/admin/settings', label: t('adminSettings'), icon: Settings },
  ];

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-[#173F2A] text-[#F5F3E9]">
      <div className="px-5 py-5 border-b border-white/10 flex items-center justify-between">
        <Link to="/admin" className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-[#D99B35] text-[#173F2A] flex items-center justify-center">
            <Sprout className="w-5 h-5" />
          </div>
          <div>
            <span className="block text-sm font-extrabold text-white leading-tight">
              {settings.shopName}
            </span>
            <span className="block text-[11px] text-[#FAE9C6]">{t('adminPanel')}</span>
          </div>
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden p-1.5 rounded-lg text-white/70 hover:text-white"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto scrollbar-thin px-3 py-4 space-y-1">
        {links.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-[#D99B35] text-[#0B1F15] font-bold shadow-xs'
                    : 'text-[#D5E6DB] hover:bg-white/10 hover:text-white'
                }`
              }
            >
              <span className="flex items-center gap-3">
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </span>
              {item.badge ? (
                <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-red-500 text-white">
                  {item.badge}
                </span>
              ) : null}
            </NavLink>
          );
        })}
      </nav>

      <div className="p-4 border-t border-white/10 space-y-2">
        <button
          type="button"
          onClick={handleLogout}
          className="flex items-center justify-center gap-2 w-full px-3.5 py-2.5 rounded-xl bg-white/5 hover:bg-red-500/20 border border-white/10 text-sm font-semibold text-[#FAE9C6] hover:text-white transition-colors"
        >
          <LogOut className="w-4 h-4" />
          Sign Out
        </button>
        <Link
          to="/"
          className="flex items-center justify-center gap-2 w-full px-3.5 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-sm font-semibold text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          {t('viewStorefront')}
        </Link>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F5F3E9]/50 text-[#25332B]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        <SidebarContent />
      </aside>

      {/* Mobile Sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/50" onClick={() => setSidebarOpen(false)} />
          <div className="relative w-64 max-w-[80vw] h-full z-10">
            <SidebarContent />
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 bg-[#FCFCF8]/95 backdrop-blur-md border-b border-[#173F2A]/10 px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-xl border border-[#173F2A]/15 text-[#173F2A]"
              aria-label="Open sidebar"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-[#EEF5F0] text-[#173F2A]">
                Demo Admin Workspace
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center bg-[#F5F3E9] rounded-xl p-1 border border-[#173F2A]/10">
              <Globe className="w-3.5 h-3.5 text-[#173F2A] ml-1.5 mr-1 hidden sm:block" />
              {LANGUAGES.map((lang) => (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() => setLanguage(lang.code)}
                  className={`px-2 py-1 rounded-lg text-xs font-semibold transition-all ${
                    language === lang.code
                      ? 'bg-[#173F2A] text-[#FCFCF8]'
                      : 'text-[#4A5B51] hover:text-[#173F2A]'
                  }`}
                >
                  {lang.native}
                </button>
              ))}
            </div>
            <div className="hidden sm:flex items-center gap-2.5 pl-3 border-l border-[#173F2A]/10">
              <div className="w-8 h-8 rounded-full bg-[#173F2A] text-[#D99B35] font-bold text-xs flex items-center justify-center">
                {settings.adminName.slice(0, 2).toUpperCase()}
              </div>
              <div className="text-xs">
                <p className="font-bold text-[#25332B]">{settings.adminName}</p>
                <p className="text-[#6B7D72]">{settings.adminRole}</p>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1400px] w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
