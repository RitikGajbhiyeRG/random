import React, { useState, useRef, useEffect } from 'react';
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
  Menu,
  X,
  ArrowLeft,
  Globe,
  LogOut,
  Bell,
  FileDown,
  FlaskConical,
  MessageSquare,
  History,
  Moon,
  Sun,
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useApp } from '../../context/AppContext';
import advikLogo from '../../assets/advik-logo.png';
import { openOperationsReport, isUrgentInquiry } from '../../utils/adminTools';

export function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [alertsOpen, setAlertsOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(() => {
    try {
      return localStorage.getItem('akk_admin_dark') === '1';
    } catch {
      return false;
    }
  });
  const alertsRef = useRef(null);

  const { language, setLanguage, t, LANGUAGES } = useLanguage();
  const {
    settings,
    orders,
    products,
    customers,
    soilBookings,
    khataAccounts,
    inquiries,
    adminToken,
    adminLogout,
    recordAuditLog,
    showToast,
  } = useApp();
  const navigate = useNavigate();

  useEffect(() => {
    try {
      localStorage.setItem('akk_admin_dark', darkMode ? '1' : '0');
    } catch {
      // ignore
    }
  }, [darkMode]);

  useEffect(() => {
    const close = (e) => {
      if (alertsRef.current && !alertsRef.current.contains(e.target)) setAlertsOpen(false);
    };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  if (!adminToken) {
    return <Navigate to="/admin/login" replace />;
  }

  const handleLogout = () => {
    recordAuditLog('Auth', 'Admin Logout', 'Signed out of admin console', 'info');
    adminLogout();
    navigate('/admin/login', { replace: true });
  };

  const pendingOrdersCount = orders.filter((o) => o.orderStatus === 'Pending').length;
  const lowStockCount = products.filter((p) => p.stock <= 10).length;
  const newInquiriesCount = (inquiries || []).filter((i) => i.status === 'New').length;
  const urgentInquiriesCount = (inquiries || []).filter(
    (i) => i.status === 'New' && isUrgentInquiry(`${i.crop} ${i.message}`)
  ).length;
  const activeSoilCount = (soilBookings || []).filter(
    (b) => b.status === 'Scheduled' || b.status === 'Pending'
  ).length;
  const totalAlerts = pendingOrdersCount + lowStockCount + newInquiriesCount + activeSoilCount;

  const groups = [
    {
      label: 'Overview',
      items: [{ to: '/admin', label: t('adminDashboard'), icon: LayoutDashboard, end: true }],
    },
    {
      label: 'Catalog & Stock',
      items: [
        { to: '/admin/products', label: t('adminProducts'), icon: Package },
        { to: '/admin/categories', label: t('adminCategories'), icon: FolderTree },
        { to: '/admin/inventory', label: t('adminInventory'), icon: Warehouse, badge: lowStockCount || null },
      ],
    },
    {
      label: 'Orders & Farmers',
      items: [
        { to: '/admin/orders', label: t('adminOrders'), icon: ClipboardList, badge: pendingOrdersCount || null },
        { to: '/admin/delivery', label: t('adminDelivery'), icon: Truck },
        { to: '/admin/customers', label: t('adminCustomers'), icon: Users },
        { to: '/admin/khata', label: t('adminKhata'), icon: BookOpenCheck },
        { to: '/admin/soil-tests', label: 'Soil Tests', icon: FlaskConical, badge: activeSoilCount || null },
      ],
    },
    {
      label: 'Finance & Growth',
      items: [
        { to: '/admin/payments', label: t('adminPayments'), icon: CreditCard },
        { to: '/admin/coupons', label: t('adminCoupons'), icon: TicketPercent },
        { to: '/admin/reports', label: t('adminReports'), icon: BarChart3 },
      ],
    },
    {
      label: 'Support & System',
      items: [
        {
          to: '/admin/inquiries',
          label: 'Farmer Inquiries',
          icon: MessageSquare,
          badge: newInquiriesCount || null,
          urgent: urgentInquiriesCount > 0,
        },
        { to: '/admin/audit-logs', label: 'Activity Logs', icon: History },
        { to: '/admin/settings', label: t('adminSettings'), icon: Settings },
      ],
    },
  ];

  const handlePrintReport = () => {
    const repId = openOperationsReport({
      settings,
      orders,
      products,
      customers,
      soilBookings,
      khataAccounts,
      inquiries,
    });
    recordAuditLog('Exports', 'Operations Report Generated', `Exported printable report ${repId}`, 'info');
    showToast(`Operations Report ${repId} ready`, 'success');
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-[#173F2A] text-[#F5F3E9]">
      <div className="px-4 py-4 border-b border-white/10 flex items-center justify-between gap-2">
        <Link to="/admin" className="flex items-center gap-2.5 min-w-0">
          <div className="h-10 rounded-xl bg-white px-2 py-0.5 flex items-center justify-center shrink-0 shadow-sm">
            <img
              src={advikLogo}
              alt={settings.shopName}
              className="h-8 w-auto object-contain select-none"
            />
          </div>
          <div className="min-w-0">
            <span className="block text-[13px] font-extrabold text-white leading-tight truncate">
              {settings.shopName}
            </span>
            <span className="block text-[10px] font-semibold uppercase tracking-wider text-[#FAE9C6]">
              Admin Portal
            </span>
          </div>
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden p-1.5 rounded-lg text-white/70 hover:text-white"
          aria-label="Close sidebar"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto scrollbar-thin px-3 py-3 space-y-4">
        {groups.map((group) => (
          <div key={group.label}>
            <p className="px-3 mb-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-[#9CC2AA]">
              {group.label}
            </p>
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    onClick={() => setSidebarOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center justify-between px-3 py-2 rounded-xl text-[13px] font-medium transition-all ${
                        isActive
                          ? 'bg-[#D99B35] text-[#0B1F15] font-bold shadow-sm'
                          : 'text-[#D5E6DB] hover:bg-white/10 hover:text-white'
                      }`
                    }
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <Icon className="w-4 h-4 shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </span>
                    {item.badge ? (
                      <span
                        className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold leading-none ${
                          item.urgent ? 'bg-red-500 text-white animate-pulse' : 'bg-red-500 text-white'
                        }`}
                      >
                        {item.badge}
                      </span>
                    ) : null}
                  </NavLink>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="p-3 border-t border-white/10 space-y-1.5">
        <button
          type="button"
          onClick={handleLogout}
          className="flex items-center justify-center gap-2 w-full px-3 py-2 rounded-xl bg-white/5 hover:bg-red-500/20 border border-white/10 text-xs font-semibold text-[#FAE9C6] hover:text-white transition-colors"
        >
          <LogOut className="w-3.5 h-3.5" />
          Sign Out
        </button>
        <Link
          to="/"
          className="flex items-center justify-center gap-2 w-full px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold text-white transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          {t('viewStorefront')}
        </Link>
      </div>
    </div>
  );

  const mobileTabs = [
    { to: '/admin', label: 'Home', icon: LayoutDashboard, end: true },
    { to: '/admin/orders', label: 'Orders', icon: ClipboardList, badge: pendingOrdersCount },
    { to: '/admin/inventory', label: 'Stock', icon: Warehouse, badge: lowStockCount },
    { to: '/admin/khata', label: 'Khata', icon: BookOpenCheck },
  ];

  return (
    <div
      className={`min-h-screen flex pb-16 lg:pb-0 transition-colors ${
        darkMode ? 'bg-[#0F1E16] text-[#E6EEE8]' : 'bg-[#F5F3E9]/60 text-[#25332B]'
      }`}
    >
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        <SidebarContent />
      </aside>

      {/* Mobile Sidebar Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/50" onClick={() => setSidebarOpen(false)} />
          <div className="relative w-72 max-w-[82vw] h-full z-10">
            <SidebarContent />
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <header
          className={`sticky top-0 z-30 backdrop-blur-md border-b px-4 sm:px-6 py-2.5 flex items-center justify-between gap-3 ${
            darkMode
              ? 'bg-[#13261C]/95 border-white/10'
              : 'bg-[#FCFCF8]/95 border-[#173F2A]/10'
          }`}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className={`lg:hidden p-2 rounded-xl border ${
                darkMode ? 'border-white/15 text-white' : 'border-[#173F2A]/15 text-[#173F2A]'
              }`}
              aria-label="Open sidebar"
            >
              <Menu className="w-5 h-5" />
            </button>
            <span
              className={`hidden sm:inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full ${
                darkMode ? 'bg-emerald-900/60 text-[#FAE9C6]' : 'bg-[#EEF5F0] text-[#173F2A]'
              }`}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              Store Console
            </span>
          </div>

          <div className="flex items-center gap-2">
            {/* 1-Click Printable Operations Report */}
            <button
              type="button"
              onClick={handlePrintReport}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#173F2A] hover:bg-[#1F5638] text-white text-xs font-bold transition-colors"
              title="Open Printable Operations Report"
            >
              <FileDown className="w-3.5 h-3.5" />
              <span>Report</span>
            </button>

            {/* Dark / Light Theme Toggle */}
            <button
              type="button"
              onClick={() => setDarkMode((v) => !v)}
              className={`w-9 h-9 rounded-xl border inline-flex items-center justify-center transition-colors ${
                darkMode
                  ? 'border-white/15 bg-white/5 text-[#FAE9C6] hover:bg-white/10'
                  : 'border-[#173F2A]/15 bg-white text-[#173F2A] hover:bg-[#F5F3E9]'
              }`}
              aria-label="Toggle theme"
              title={darkMode ? 'Light mode' : 'Dark mode'}
            >
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {/* Live Action Alerts Bell */}
            <div className="relative" ref={alertsRef}>
              <button
                type="button"
                onClick={() => setAlertsOpen((v) => !v)}
                className={`relative w-9 h-9 rounded-xl border inline-flex items-center justify-center transition-colors ${
                  darkMode
                    ? 'border-white/15 bg-white/5 text-white hover:bg-white/10'
                    : 'border-[#173F2A]/15 bg-white text-[#173F2A] hover:bg-[#F5F3E9]'
                }`}
                aria-label="Store alerts"
              >
                <Bell className="w-4 h-4" />
                {totalAlerts > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-4 h-4 px-1 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center leading-none">
                    {totalAlerts > 99 ? '99+' : totalAlerts}
                  </span>
                )}
              </button>

              {alertsOpen && (
                <div className="absolute right-0 mt-2 w-72 rounded-2xl bg-white text-[#25332B] border border-[#173F2A]/15 shadow-2xl overflow-hidden z-50">
                  <div className="px-4 py-2.5 bg-[#173F2A] text-white text-xs font-bold flex items-center justify-between">
                    <span>Action Alerts</span>
                    <span className="text-[#FAE9C6]">{totalAlerts} active</span>
                  </div>
                  <div className="divide-y divide-[#173F2A]/10 text-xs">
                    {[
                      { label: 'Pending Orders', count: pendingOrdersCount, to: '/admin/orders', tone: 'text-amber-700' },
                      { label: 'Low / Out-of-Stock SKUs', count: lowStockCount, to: '/admin/inventory', tone: 'text-red-600' },
                      { label: 'New Farmer Inquiries', count: newInquiriesCount, to: '/admin/inquiries', tone: 'text-emerald-700' },
                      { label: 'Pending Soil Tests', count: activeSoilCount, to: '/admin/soil-tests', tone: 'text-sky-700' },
                    ].map((row) => (
                      <Link
                        key={row.to}
                        to={row.to}
                        onClick={() => setAlertsOpen(false)}
                        className="flex items-center justify-between px-4 py-3 hover:bg-[#F5F3E9] transition-colors"
                      >
                        <span className="font-semibold text-[#173F2A]">{row.label}</span>
                        <span className={`font-extrabold ${row.count > 0 ? row.tone : 'text-[#7A8B81]'}`}>
                          {row.count}
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Language Toggle */}
            <div
              className={`hidden md:flex items-center rounded-xl p-1 border ${
                darkMode ? 'bg-white/5 border-white/10' : 'bg-[#F5F3E9] border-[#173F2A]/10'
              }`}
            >
              <Globe className={`w-3.5 h-3.5 ml-1.5 mr-1 ${darkMode ? 'text-[#FAE9C6]' : 'text-[#173F2A]'}`} />
              {LANGUAGES.map((lang) => (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() => setLanguage(lang.code)}
                  className={`px-2 py-1 rounded-lg text-[11px] font-semibold transition-all ${
                    language === lang.code
                      ? 'bg-[#173F2A] text-[#FCFCF8]'
                      : darkMode
                      ? 'text-[#D5E6DB] hover:text-white'
                      : 'text-[#4A5B51] hover:text-[#173F2A]'
                  }`}
                >
                  {lang.code.toUpperCase()}
                </button>
              ))}
            </div>

            {/* Admin Profile */}
            <div
              className={`hidden xl:flex items-center gap-2 pl-2.5 border-l ${
                darkMode ? 'border-white/15' : 'border-[#173F2A]/10'
              }`}
            >
              <div className="w-8 h-8 rounded-full bg-[#173F2A] text-[#D99B35] font-bold text-xs flex items-center justify-center">
                {(settings.adminName || 'PN').slice(0, 2).toUpperCase()}
              </div>
              <div className="text-xs leading-tight">
                <p className={`font-bold ${darkMode ? 'text-white' : 'text-[#25332B]'}`}>
                  {settings.adminName}
                </p>
                <p className={darkMode ? 'text-[#A8C4B2]' : 'text-[#6B7D72]'}>
                  {settings.adminRole}
                </p>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-7 max-w-[1440px] w-full mx-auto">
          <Outlet />
        </main>
      </div>

      {/* Mobile Sticky 5-Button Thumb Bar */}
      <nav
        aria-label="Admin Mobile Navigation"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 h-16 bg-[#173F2A] text-[#D5E6DB] border-t border-white/10 grid grid-cols-5"
      >
        {mobileTabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <NavLink
              key={tab.to}
              to={tab.to}
              end={tab.end}
              className={({ isActive }) =>
                `relative flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold transition-colors ${
                  isActive ? 'text-[#FAE9C6]' : 'text-[#B5CEBE]'
                }`
              }
            >
              <span className="relative">
                <Icon className="w-5 h-5" />
                {tab.badge > 0 && (
                  <span className="absolute -top-1 -right-2 min-w-4 h-4 px-1 rounded-full bg-red-500 text-white text-[9px] font-bold flex items-center justify-center leading-none">
                    {tab.badge}
                  </span>
                )}
              </span>
              <span>{tab.label}</span>
            </NavLink>
          );
        })}
        <button
          type="button"
          onClick={() => setSidebarOpen(true)}
          className="flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold text-[#B5CEBE]"
        >
          <Menu className="w-5 h-5" />
          <span>More</span>
        </button>
      </nav>
    </div>
  );
}
