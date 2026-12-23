// Advik Krushi Kendra — Centralized REST API Client & Endpoint Map
// Resolves API base automatically from VITE_API_MODE (local | dev | live) or explicit VITE_API_URL.

const ENV = import.meta.env || {};

export const API_MODE = String(ENV.VITE_API_MODE || 'local').toLowerCase(); // 'local' | 'dev' | 'live'
export const API_TIMEOUT_MS = Number(ENV.VITE_API_TIMEOUT_MS || 12000);
export const ALLOW_DEMO_FALLBACK = String(ENV.VITE_ALLOW_DEMO_FALLBACK ?? 'true').toLowerCase() !== 'false';

function resolveApiBase() {
  if (ENV.VITE_API_URL) return String(ENV.VITE_API_URL).replace(/\/$/, '');
  if (API_MODE === 'live' && ENV.VITE_API_LIVE_URL) return String(ENV.VITE_API_LIVE_URL).replace(/\/$/, '');
  if (API_MODE === 'dev' && ENV.VITE_API_DEV_URL) return String(ENV.VITE_API_DEV_URL).replace(/\/$/, '');
  if (API_MODE === 'local' && ENV.VITE_API_LOCAL_URL) return String(ENV.VITE_API_LOCAL_URL).replace(/\/$/, '');
  return ''; // uses relative /api (Vite dev proxy locally or same-domain Passenger /api on cPanel)
}

export const API_BASE = resolveApiBase();

export const ENDPOINTS = {
  health: '/api/health',
  endpoints: '/api/endpoints',
  bootstrap: '/api/bootstrap',
  checkPin: (pin) => `/api/delivery/check-pin?pin=${encodeURIComponent(pin)}`,
  settings: '/api/settings',
  addresses: '/api/addresses',

  // Auth & RBAC
  adminLogin: '/api/auth/login',
  adminMe: '/api/auth/me',
  adminUsers: '/api/auth/admin-users',
  customerRegister: '/api/auth/register',
  customerLogin: '/api/auth/customer/login',
  customerMe: '/api/auth/customer/me',
  googleOAuth: '/api/auth/google',

  // Catalog & Compliance
  products: '/api/products',
  productById: (id) => `/api/products/${id}`,
  productCompliance: (id) => `/api/products/${id}/compliance`,
  productStock: (id) => `/api/products/${id}/stock`,
  productMovements: (id) => `/api/products/${id}/movements`,
  categories: '/api/categories',
  categoryById: (id) => `/api/categories/${id}`,
  banners: '/api/banners',
  bannerToggle: (id) => `/api/banners/${id}/toggle`,
  bannerById: (id) => `/api/banners/${id}`,

  // Cart & Orders & Payments
  cart: '/api/cart',
  cartItems: '/api/cart/items',
  cartItemByVariant: (variantId) => `/api/cart/items/${variantId}`,
  cartMerge: '/api/cart/merge',
  orders: '/api/orders',
  myOrders: '/api/orders/my',
  orderConfirmCod: (id) => `/api/orders/${id}/confirm-cod`,
  orderStatus: (id) => `/api/orders/${id}/status`,
  orderDelivery: (id) => `/api/orders/${id}/delivery`,
  orderRefund: (id) => `/api/orders/${id}/refund`,
  paymentWebhook: '/api/orders/payments/webhook',

  // Ops, CRM & Advisory
  coupons: '/api/coupons',
  couponValidate: '/api/coupons/validate',
  couponToggle: (id) => `/api/coupons/${id}/toggle`,
  couponById: (id) => `/api/coupons/${id}`,
  customers: '/api/customers',
  customerPolicy: (mobile) => `/api/customers/${mobile}/policy`,
  uploads: '/api/uploads',
  auditLogs: '/api/audit-logs',
  khata: '/api/khata',
  soilBookings: '/api/soil-bookings',
  inquiries: '/api/inquiries',
  aiChat: '/api/chat',
};

function getHeaders(extra = {}, useAdminToken = false) {
  const headers = {
    'Content-Type': 'application/json',
    ...extra,
  };
  try {
    const token = useAdminToken
      ? localStorage.getItem('akk_admin_token')
      : localStorage.getItem('akk_customer_token') || localStorage.getItem('akk_admin_token');
    if (token && !token.startsWith('demo-')) {
      headers.Authorization = `Bearer ${token}`;
    }
    let guestToken = localStorage.getItem('akk_guest_cart_token');
    if (!guestToken) {
      guestToken = `gst-${Date.now()}-${Math.floor(Math.random() * 100000)}`;
      localStorage.setItem('akk_guest_cart_token', guestToken);
    }
    headers['x-cart-token'] = guestToken;
  } catch {
    // ignore storage errors
  }
  return headers;
}

export async function apiRequest(path, { method = 'GET', body, headers = {}, admin = false } = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), API_TIMEOUT_MS);
  try {
    const res = await fetch(`${API_BASE}${path}`, {
      method,
      headers: getHeaders(headers, admin),
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });
    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
      throw new Error('BACKEND_UNREACHABLE');
    }
    const data = await res.json();
    if (!res.ok) {
      const err = new Error(data?.error || `HTTP ${res.status}`);
      err.status = res.status;
      throw err;
    }
    return data;
  } finally {
    clearTimeout(timer);
  }
}

export const api = {
  health: () => apiRequest(ENDPOINTS.health),
  endpoints: () => apiRequest(ENDPOINTS.endpoints),
  bootstrap: () => apiRequest(ENDPOINTS.bootstrap, { admin: true }),
  checkPin: (pin) => apiRequest(ENDPOINTS.checkPin(pin)),

  // Auth
  adminLogin: (email, password) =>
    apiRequest(ENDPOINTS.adminLogin, { method: 'POST', body: { email, password } }),
  customerRegister: (payload) =>
    apiRequest(ENDPOINTS.customerRegister, { method: 'POST', body: payload }),
  customerLogin: (identifier, password) =>
    apiRequest(ENDPOINTS.customerLogin, { method: 'POST', body: { identifier, password } }),
  googleLogin: (credential, accountType = 'farmer') =>
    apiRequest(ENDPOINTS.googleOAuth, { method: 'POST', body: { credential, accountType } }),

  // Cart sync / merge
  mergeCart: (items, guestToken) =>
    apiRequest(ENDPOINTS.cartMerge, { method: 'POST', body: { items, guestToken } }),

  // Orders
  placeOrder: (payload, idempotencyKey) =>
    apiRequest(ENDPOINTS.orders, {
      method: 'POST',
      body: payload,
      headers: idempotencyKey ? { 'Idempotency-Key': idempotencyKey } : {},
    }),
  confirmCod: (orderId) =>
    apiRequest(ENDPOINTS.orderConfirmCod(orderId), { method: 'PATCH', admin: true }),
  updateOrderStatus: (orderId, orderStatus, opts = {}) =>
    apiRequest(ENDPOINTS.orderStatus(orderId), {
      method: 'PATCH',
      admin: true,
      body: { orderStatus, cancelReason: opts.cancelReason || '', pickupOtp: opts.pickupOtp || '' },
    }),
  assignDelivery: (orderId, assignedDriver) =>
    apiRequest(ENDPOINTS.orderDelivery(orderId), {
      method: 'PATCH',
      admin: true,
      body: { assignedDriver },
    }),
  updateRefund: (orderId, status) =>
    apiRequest(ENDPOINTS.orderRefund(orderId), { method: 'PATCH', admin: true, body: { status } }),

  // Products & Compliance & Stock
  createProduct: (p) => apiRequest(ENDPOINTS.products, { method: 'POST', admin: true, body: p }),
  updateProduct: (id, p) => apiRequest(ENDPOINTS.productById(id), { method: 'PUT', admin: true, body: p }),
  deleteProduct: (id) => apiRequest(ENDPOINTS.productById(id), { method: 'DELETE', admin: true }),
  updateCompliance: (id, status) =>
    apiRequest(ENDPOINTS.productCompliance(id), { method: 'PATCH', admin: true, body: { status } }),
  adjustStock: (id, delta, note, variantId = null) =>
    apiRequest(ENDPOINTS.productStock(id), {
      method: 'PATCH',
      admin: true,
      body: { delta, note, variantId },
    }),

  // Categories, Coupons, Customers, Settings, Soil, Inquiries, Addresses
  createCategory: (c) => apiRequest(ENDPOINTS.categories, { method: 'POST', admin: true, body: c }),
  updateCategory: (id, c) => apiRequest(ENDPOINTS.categoryById(id), { method: 'PUT', admin: true, body: c }),
  deleteCategory: (id) => apiRequest(ENDPOINTS.categoryById(id), { method: 'DELETE', admin: true }),
  createCoupon: (c) => apiRequest(ENDPOINTS.coupons, { method: 'POST', admin: true, body: c }),
  toggleCoupon: (id) => apiRequest(ENDPOINTS.couponToggle(id), { method: 'PATCH', admin: true }),
  deleteCoupon: (id) => apiRequest(ENDPOINTS.couponById(id), { method: 'DELETE', admin: true }),
  updateCustomerPolicy: (mobile, patch) =>
    apiRequest(ENDPOINTS.customerPolicy(mobile), { method: 'PATCH', admin: true, body: patch }),
  updateSettings: (next) => apiRequest(ENDPOINTS.settings, { method: 'PUT', admin: true, body: next }),
  addAddress: (addr) => apiRequest(ENDPOINTS.addresses, { method: 'POST', body: addr }),
  addInquiry: (inq) => apiRequest(ENDPOINTS.inquiries, { method: 'POST', body: inq }),
  addSoilBooking: (b) => apiRequest(ENDPOINTS.soilBookings, { method: 'POST', body: b }),

  // Verified Image Upload (multipart w/ magic-byte validation)
  uploadImages: async (files) => {
    const fd = new FormData();
    Array.from(files || []).forEach((f) => fd.append('images', f));
    const token = localStorage.getItem('akk_admin_token') || '';
    const res = await fetch(`${API_BASE}${ENDPOINTS.uploads}`, {
      method: 'POST',
      headers: token && !token.startsWith('demo-') ? { Authorization: `Bearer ${token}` } : {},
      body: fd,
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data?.error || 'Upload failed');
    return data;
  },
};
