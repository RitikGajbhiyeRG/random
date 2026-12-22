import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { LanguageProvider } from './context/LanguageContext';
import { AppProvider } from './context/AppContext';
import { ToastContainer } from './components/ui/ToastContainer';
import { ConfirmDialog } from './components/ui/ConfirmDialog';
import { SplashScreen } from './components/ui/SplashScreen';

import { CustomerLayout } from './components/layout/CustomerLayout';
import { HomePage } from './pages/customer/HomePage';
import { ProductsPage } from './pages/customer/ProductsPage';
import { CategoryPage } from './pages/customer/CategoryPage';
import { ProductDetailPage } from './pages/customer/ProductDetailPage';
import { CartPage } from './pages/customer/CartPage';
import { CheckoutPage } from './pages/customer/CheckoutPage';
import { MyOrdersPage } from './pages/customer/MyOrdersPage';
import { AccountPage } from './pages/customer/AccountPage';
import { AboutPage } from './pages/customer/AboutPage';
import { ContactPage } from './pages/customer/ContactPage';
import { LegalPage } from './pages/customer/LegalPage';
import { AdvisoryPage } from './pages/customer/AdvisoryPage';

import { AdminLayout } from './components/layout/AdminLayout';
import { AdminLoginPage } from './pages/admin/AdminLoginPage';
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { AdminProducts } from './pages/admin/AdminProducts';
import { AdminCategories } from './pages/admin/AdminCategories';
import { AdminInventory } from './pages/admin/AdminInventory';
import { AdminOrders } from './pages/admin/AdminOrders';
import { AdminCustomers } from './pages/admin/AdminCustomers';
import { AdminPayments } from './pages/admin/AdminPayments';
import { AdminDelivery } from './pages/admin/AdminDelivery';
import { AdminCoupons } from './pages/admin/AdminCoupons';
import { AdminKhata } from './pages/admin/AdminKhata';
import { AdminReports } from './pages/admin/AdminReports';
import { AdminSettings } from './pages/admin/AdminSettings';
import { AdminInquiries } from './pages/admin/AdminInquiries';
import { AdminSoilTests } from './pages/admin/AdminSoilTests';
import { AdminAuditLogs } from './pages/admin/AdminAuditLogs';

export function App() {
  return (
    <LanguageProvider>
      <AppProvider>
        <BrowserRouter>
          <SplashScreen />
          <Routes>
            {/* Customer Storefront */}
            <Route element={<CustomerLayout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/products" element={<ProductsPage />} />
              <Route path="/category/:slug" element={<CategoryPage />} />
              <Route path="/product/:id" element={<ProductDetailPage />} />
              <Route path="/cart" element={<CartPage />} />
              <Route path="/checkout" element={<CheckoutPage />} />
              <Route path="/orders" element={<MyOrdersPage />} />
              <Route path="/account" element={<AccountPage />} />
              <Route path="/advisory" element={<AdvisoryPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/privacy-policy" element={<LegalPage type="privacy" />} />
              <Route path="/terms" element={<LegalPage type="terms" />} />
              <Route path="/shipping-policy" element={<LegalPage type="shipping" />} />
              <Route path="/refund-policy" element={<LegalPage type="refund" />} />
              <Route path="/faq" element={<LegalPage type="faq" />} />
            </Route>

            {/* Admin Login & Protected Dashboard */}
            <Route path="/admin/login" element={<AdminLoginPage />} />
            <Route path="/admin" element={<AdminLayout />}>
              <Route index element={<AdminDashboard />} />
              <Route path="products" element={<AdminProducts />} />
              <Route path="categories" element={<AdminCategories />} />
              <Route path="inventory" element={<AdminInventory />} />
              <Route path="orders" element={<AdminOrders />} />
              <Route path="customers" element={<AdminCustomers />} />
              <Route path="payments" element={<AdminPayments />} />
              <Route path="delivery" element={<AdminDelivery />} />
              <Route path="coupons" element={<AdminCoupons />} />
              <Route path="khata" element={<AdminKhata />} />
              <Route path="soil-tests" element={<AdminSoilTests />} />
              <Route path="inquiries" element={<AdminInquiries />} />
              <Route path="audit-logs" element={<AdminAuditLogs />} />
              <Route path="reports" element={<AdminReports />} />
              <Route path="settings" element={<AdminSettings />} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
          <ToastContainer />
          <ConfirmDialog />
        </BrowserRouter>
      </AppProvider>
    </LanguageProvider>
  );
}

export default App;
