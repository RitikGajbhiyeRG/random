// Advik Krushi Kendra — REST API Client
// Uses VITE_API_URL when deployed with a separate backend (e.g. Render/Railway),
// or relative /api paths (Vite dev proxy in local dev).
// Gracefully throws on network/non-JSON responses so static Netlify demos fall back cleanly.

const API_BASE = (import.meta.env?.VITE_API_URL || '').replace(/\/$/, '');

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
  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers: getHeaders(headers, admin),
    body: body !== undefined ? JSON.stringify(body) : undefined,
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
}

export const api = {
  health: () => apiRequest('/api/health'),
  bootstrap: () => apiRequest('/api/bootstrap', { admin: true }),
  checkPin: (pin) => apiRequest(`/api/delivery/check-pin?pin=${encodeURIComponent(pin)}`),

  // Auth
  adminLogin: (email, password) =>
    apiRequest('/api/auth/login', { method: 'POST', body: { email, password } }),
  customerRegister: (payload) =>
    apiRequest('/api/auth/register', { method: 'POST', body: payload }),
  customerLogin: (identifier, password) =>
    apiRequest('/api/auth/customer/login', { method: 'POST', body: { identifier, password } }),
  googleLogin: (credential, accountType = 'farmer') =>
    apiRequest('/api/auth/google', { method: 'POST', body: { credential, accountType } }),

  // Cart sync / merge
  mergeCart: (items, guestToken) =>
    apiRequest('/api/cart/merge', { method: 'POST', body: { items, guestToken } }),

  // Orders
  placeOrder: (payload, idempotencyKey) =>
    apiRequest('/api/orders', {
      method: 'POST',
      body: payload,
      headers: idempotencyKey ? { 'Idempotency-Key': idempotencyKey } : {},
    }),
  confirmCod: (orderId) =>
    apiRequest(`/api/orders/${orderId}/confirm-cod`, { method: 'PATCH', admin: true }),
  updateOrderStatus: (orderId, orderStatus, opts = {}) =>
    apiRequest(`/api/orders/${orderId}/status`, {
      method: 'PATCH',
      admin: true,
      body: { orderStatus, cancelReason: opts.cancelReason || '', pickupOtp: opts.pickupOtp || '' },
    }),
  assignDelivery: (orderId, assignedDriver) =>
    apiRequest(`/api/orders/${orderId}/delivery`, {
      method: 'PATCH',
      admin: true,
      body: { assignedDriver },
    }),
  updateRefund: (orderId, status) =>
    apiRequest(`/api/orders/${orderId}/refund`, { method: 'PATCH', admin: true, body: { status } }),

  // Products & Compliance & Stock
  createProduct: (p) => apiRequest('/api/products', { method: 'POST', admin: true, body: p }),
  updateProduct: (id, p) => apiRequest(`/api/products/${id}`, { method: 'PUT', admin: true, body: p }),
  deleteProduct: (id) => apiRequest(`/api/products/${id}`, { method: 'DELETE', admin: true }),
  updateCompliance: (id, status) =>
    apiRequest(`/api/products/${id}/compliance`, { method: 'PATCH', admin: true, body: { status } }),
  adjustStock: (id, delta, note, variantId = null) =>
    apiRequest(`/api/products/${id}/stock`, {
      method: 'PATCH',
      admin: true,
      body: { delta, note, variantId },
    }),

  // Categories, Coupons, Customers, Settings, Soil, Inquiries, Addresses
  createCategory: (c) => apiRequest('/api/categories', { method: 'POST', admin: true, body: c }),
  updateCategory: (id, c) => apiRequest(`/api/categories/${id}`, { method: 'PUT', admin: true, body: c }),
  deleteCategory: (id) => apiRequest(`/api/categories/${id}`, { method: 'DELETE', admin: true }),
  createCoupon: (c) => apiRequest('/api/coupons', { method: 'POST', admin: true, body: c }),
  toggleCoupon: (id) => apiRequest(`/api/coupons/${id}/toggle`, { method: 'PATCH', admin: true }),
  deleteCoupon: (id) => apiRequest(`/api/coupons/${id}`, { method: 'DELETE', admin: true }),
  updateCustomerPolicy: (mobile, patch) =>
    apiRequest(`/api/customers/${mobile}/policy`, { method: 'PATCH', admin: true, body: patch }),
  updateSettings: (next) => apiRequest('/api/settings', { method: 'PUT', admin: true, body: next }),
  addAddress: (addr) => apiRequest('/api/addresses', { method: 'POST', body: addr }),
  addInquiry: (inq) => apiRequest('/api/inquiries', { method: 'POST', body: inq }),
  addSoilBooking: (b) => apiRequest('/api/soil-bookings', { method: 'POST', body: b }),

  // Verified Image Upload (multipart w/ magic-byte validation)
  uploadImages: async (files) => {
    const fd = new FormData();
    Array.from(files || []).forEach((f) => fd.append('images', f));
    const token = localStorage.getItem('akk_admin_token') || '';
    const res = await fetch(`${API_BASE}/api/uploads`, {
      method: 'POST',
      headers: token && !token.startsWith('demo-') ? { Authorization: `Bearer ${token}` } : {},
      body: fd,
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data?.error || 'Upload failed');
    return data;
  },
};
