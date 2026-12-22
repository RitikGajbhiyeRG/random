import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import {
  initialCategories,
  initialProducts,
  initialOrders,
  initialCoupons,
  initialInventoryLogs,
  initialSettings,
  initialSoilBookings,
  initialKhataAccounts,
  initialSavedAddresses,
} from '../data/seedData';

const STORAGE_KEY = 'akk_store_v1';

const AppContext = createContext(null);

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

const INITIAL_INQUIRIES = [
  {
    id: 'INQ-2026-301',
    name: 'Balasaheb More',
    mobile: '9823456712',
    crop: 'Grapes - 6 Acres',
    message: 'Urgent blight / karpa spreading on leaves after morning fog. Please call back with fungicide dosage.',
    status: 'New',
    createdAt: '2026-12-22 09:40',
  },
  {
    id: 'INQ-2026-302',
    name: 'Dnyaneshwar Jadhav',
    mobile: '9765112233',
    crop: 'Onion - 4 Acres',
    message: 'Need bulk quote for 20 bags of Mahadhan NPK 19:19:19 and Bhima Super red onion seeds.',
    status: 'Contacted',
    createdAt: '2026-12-21 15:15',
  },
  {
    id: 'INQ-2026-303',
    name: 'Savita Gaikwad',
    mobile: '9422887766',
    crop: 'Tomato - 2 Acres',
    message: 'Please confirm Syngenta Abhinav hybrid seed availability for store pickup this week.',
    status: 'Resolved',
    createdAt: '2026-12-20 11:05',
  },
];

const INITIAL_AUDIT_LOGS = [
  {
    id: 'aud-1',
    actor: 'Pravin Nanhore',
    module: 'Orders',
    action: 'Order Confirmed',
    details: 'Confirmed ORD-2026-1044 (₹3,220 • Lasalgaon)',
    severity: 'success',
    timestamp: '2026-12-22 08:15',
  },
  {
    id: 'aud-2',
    actor: 'Pravin Nanhore',
    module: 'Inventory',
    action: 'Stock Restocked',
    details: 'Mahadhan Smartek NPK 19:19:19 adjusted +30 units (DFPCL-9921)',
    severity: 'info',
    timestamp: '2026-12-15 11:20',
  },
  {
    id: 'aud-3',
    actor: 'System Alert',
    module: 'Inventory',
    action: 'Out of Stock Warning',
    details: 'Crystal Bavistin Carbendazim 50% WP reached 0 units',
    severity: 'warning',
    timestamp: '2026-12-14 18:05',
  },
];

export function AppProvider({ children }) {
  const saved = useMemo(() => loadState(), []);

  // Automatically swap stale Unsplash URLs in cached localStorage with fresh unique local demo images
  const hydratedProducts = useMemo(() => {
    if (!saved?.products?.length) return initialProducts;
    return saved.products.map((p) => {
      const fresh = initialProducts.find((ip) => ip.id === p.id);
      if (
        fresh &&
        (!Array.isArray(p.images) ||
          !p.images.length ||
          p.images.some((u) => typeof u === 'string' && u.includes('images.unsplash.com')))
      ) {
        return { ...p, images: fresh.images };
      }
      return p;
    });
  }, [saved]);

  const hydratedCategories = useMemo(() => {
    if (!saved?.categories?.length) return initialCategories;
    return saved.categories.map((c) => {
      const fresh = initialCategories.find((ic) => ic.id === c.id);
      if (fresh && (!c.image || (typeof c.image === 'string' && c.image.includes('images.unsplash.com')))) {
        return { ...c, image: fresh.image };
      }
      return c;
    });
  }, [saved]);

  const [products, setProducts] = useState(hydratedProducts);
  const [categories, setCategories] = useState(hydratedCategories);
  const [cart, setCart] = useState(saved?.cart || []);
  const [wishlist, setWishlist] = useState(saved?.wishlist || []);
  const [orders, setOrders] = useState(saved?.orders || initialOrders);
  const [coupons, setCoupons] = useState(saved?.coupons || initialCoupons);
  const [inventoryLogs, setInventoryLogs] = useState(saved?.inventoryLogs || initialInventoryLogs);
  const [settings, setSettings] = useState(saved?.settings || initialSettings);
  const [refundStatuses, setRefundStatuses] = useState(saved?.refundStatuses || {});
  const [soilBookings, setSoilBookings] = useState(saved?.soilBookings || initialSoilBookings);
  const [khataAccounts, setKhataAccounts] = useState(saved?.khataAccounts || initialKhataAccounts);
  const [savedAddresses, setSavedAddresses] = useState(saved?.savedAddresses || initialSavedAddresses);
  const [inquiries, setInquiries] = useState(saved?.inquiries || INITIAL_INQUIRIES);
  const [auditLogs, setAuditLogs] = useState(saved?.auditLogs || INITIAL_AUDIT_LOGS);
  const [currentUser, setCurrentUser] = useState(saved?.currentUser || null);
  const [adminToken, setAdminToken] = useState(() => {
    try {
      return localStorage.getItem('akk_admin_token') || null;
    } catch {
      return null;
    }
  });
  const [appliedCoupon, setAppliedCoupon] = useState(null);

  const [toasts, setToasts] = useState([]);
  const [confirmState, setConfirmState] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          products,
          categories,
          cart,
          wishlist,
          orders,
          coupons,
          inventoryLogs,
          settings,
          refundStatuses,
          soilBookings,
          khataAccounts,
          savedAddresses,
          inquiries,
          auditLogs,
          currentUser,
        })
      );
    } catch {
      // ignore storage quota errors
    }
  }, [products, categories, cart, wishlist, orders, coupons, inventoryLogs, settings, refundStatuses, soilBookings, khataAccounts, savedAddresses, inquiries, auditLogs, currentUser]);

  const recordAuditLog = useCallback(
    (module, action, details, severity = 'info') => {
      const now = new Date();
      const pad = (n) => String(n).padStart(2, '0');
      const timestamp = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}`;
      setAuditLogs((prev) =>
        [
          {
            id: `aud-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
            actor: settings?.adminName || 'Pravin Nanhore',
            module,
            action,
            details,
            severity,
            timestamp,
          },
          ...prev,
        ].slice(0, 150)
      );
    },
    [settings?.adminName]
  );

  const showToast = useCallback((message, type = 'success') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const confirm = useCallback(({ title, message, confirmText = 'Confirm', cancelText = 'Cancel', danger = false }) => {
    return new Promise((resolve) => {
      setConfirmState({
        title,
        message,
        confirmText,
        cancelText,
        danger,
        onConfirm: () => {
          setConfirmState(null);
          resolve(true);
        },
        onCancel: () => {
          setConfirmState(null);
          resolve(false);
        },
      });
    });
  }, []);

  // Cart Actions
  const addToCart = useCallback(
    (product, quantity = 1) => {
      if (!product.available || product.stock <= 0) {
        showToast('This product is currently out of stock.', 'error');
        return false;
      }
      setCart((prev) => {
        const existing = prev.find((item) => item.productId === product.id);
        if (existing) {
          const nextQty = Math.min(existing.quantity + quantity, product.stock);
          return prev.map((item) =>
            item.productId === product.id ? { ...item, quantity: nextQty } : item
          );
        }
        return [
          ...prev,
          {
            productId: product.id,
            quantity: Math.min(quantity, product.stock),
          },
        ];
      });
      showToast('Added to cart', 'success');
      return true;
    },
    [showToast]
  );

  const updateCartQty = useCallback((productId, quantity) => {
    if (quantity <= 0) {
      setCart((prev) => prev.filter((item) => item.productId !== productId));
      return;
    }
    setCart((prev) =>
      prev.map((item) => (item.productId === productId ? { ...item, quantity } : item))
    );
  }, []);

  const removeFromCart = useCallback(
    (productId) => {
      setCart((prev) => prev.filter((item) => item.productId !== productId));
      showToast('Removed from cart', 'info');
    },
    [showToast]
  );

  const clearCart = useCallback(() => {
    setCart([]);
    setAppliedCoupon(null);
  }, []);

  const toggleWishlist = useCallback(
    (productId) => {
      if (!currentUser) {
        showToast('Please sign in to save items to your wishlist.', 'info');
        return;
      }
      setWishlist((prev) => {
        const exists = prev.includes(productId);
        showToast(exists ? 'Removed from wishlist' : 'Added to wishlist', exists ? 'info' : 'success');
        return exists ? prev.filter((id) => id !== productId) : [...prev, productId];
      });
    },
    [showToast, currentUser]
  );

  // Cart Calculations
  const cartDetails = useMemo(() => {
    const items = cart
      .map((item) => {
        const product = products.find((p) => p.id === item.productId);
        if (!product) return null;
        return {
          ...item,
          product,
          lineTotal: product.price * item.quantity,
          lineMrp: product.mrp * item.quantity,
        };
      })
      .filter(Boolean);

    const subtotal = items.reduce((sum, i) => sum + i.lineTotal, 0);
    const totalMrp = items.reduce((sum, i) => sum + i.lineMrp, 0);
    const productSavings = totalMrp - subtotal;

    let couponDiscount = 0;
    if (appliedCoupon) {
      if (subtotal >= appliedCoupon.minOrder) {
        couponDiscount =
          appliedCoupon.type === 'percentage'
            ? Math.round((subtotal * appliedCoupon.value) / 100)
            : appliedCoupon.value;
      }
    }

    const deliveryCharge =
      subtotal === 0 || subtotal >= settings.freeDeliveryThreshold
        ? 0
        : settings.standardDeliveryCharge;

    const grandTotal = Math.max(0, subtotal - couponDiscount + deliveryCharge);
    const itemCount = items.reduce((sum, i) => sum + i.quantity, 0);

    return {
      items,
      itemCount,
      subtotal,
      totalMrp,
      productSavings,
      couponDiscount,
      deliveryCharge,
      grandTotal,
    };
  }, [cart, products, appliedCoupon, settings]);

  const validateCoupon = useCallback(
    (code) => {
      const normalized = code.trim().toUpperCase();
      const found = coupons.find((c) => c.code.toUpperCase() === normalized);
      if (!found) {
        showToast('Invalid coupon code.', 'error');
        return false;
      }
      if (!found.active) {
        showToast('This coupon is currently inactive.', 'error');
        return false;
      }
      if (new Date(found.expiryDate) < new Date()) {
        showToast('This coupon has expired.', 'error');
        return false;
      }
      if (cartDetails.subtotal < found.minOrder) {
        showToast(`Minimum order of ₹${found.minOrder} required for ${found.code}.`, 'error');
        return false;
      }
      setAppliedCoupon(found);
      showToast(`Coupon ${found.code} applied!`, 'success');
      return true;
    },
    [coupons, cartDetails.subtotal, showToast]
  );

  // Place Order (Customer -> reflects immediately in Admin Orders, Inventory, Customers, Payments)
  const placeOrder = useCallback(
    (customerForm) => {
      const orderId = `ORD-2026-${Math.floor(1045 + Math.random() * 8900)}`;
      const isOnline = customerForm.paymentMethod === 'Online Payment (Demo)';
      const orderItems = cartDetails.items.map((i) => ({
        productId: i.product.id,
        name: typeof i.product.name === 'string' ? i.product.name : i.product.name.en,
        price: i.product.price,
        quantity: i.quantity,
        image: i.product.images[0] || '',
      }));

      const newOrder = {
        id: orderId,
        customerName: customerForm.fullName,
        mobile: customerForm.mobile,
        email: customerForm.email,
        address: customerForm.address,
        village: customerForm.village,
        district: customerForm.district,
        state: customerForm.state,
        pinCode: customerForm.pinCode,
        deliveryType: customerForm.deliveryType || 'Home Delivery',
        assignedDriver: customerForm.deliveryType === 'Store Pickup' ? 'Counter Pickup' : 'Unassigned',
        paymentMethod: customerForm.paymentMethod,
        paymentStatus: isOnline ? 'Paid' : 'Pending',
        transactionId: isOnline ? `TXN-AKK-${Math.floor(100000 + Math.random() * 899999)}` : `COD-${orderId.slice(-4)}`,
        orderStatus: isOnline ? 'Confirmed' : 'Pending',
        items: orderItems,
        subtotal: cartDetails.subtotal,
        discount: cartDetails.couponDiscount,
        deliveryCharge: cartDetails.deliveryCharge,
        total: cartDetails.grandTotal,
        createdAt: new Date().toISOString(),
      };

      setOrders((prev) => [newOrder, ...prev]);

      // Deduct stock & record inventory logs
      const nowStr = new Date().toISOString().slice(0, 16).replace('T', ' ');
      setProducts((prev) =>
        prev.map((p) => {
          const ordered = cartDetails.items.find((ci) => ci.product.id === p.id);
          if (!ordered) return p;
          const nextStock = Math.max(0, p.stock - ordered.quantity);
          return { ...p, stock: nextStock, available: nextStock > 0 };
        })
      );

      const newLogs = cartDetails.items.map((ci, idx) => ({
        id: `log-${Date.now()}-${idx}`,
        productId: ci.product.id,
        productName: typeof ci.product.name === 'string' ? ci.product.name : ci.product.name.en,
        change: `-${ci.quantity}`,
        type: 'Order Deduction',
        note: `Order ${orderId}`,
        date: nowStr,
      }));
      setInventoryLogs((prev) => [...newLogs, ...prev]);

      if (appliedCoupon) {
        setCoupons((prev) =>
          prev.map((c) => (c.id === appliedCoupon.id ? { ...c, usageCount: c.usageCount + 1 } : c))
        );
      }

      clearCart();
      showToast('Order placed successfully!', 'success');
      return newOrder;
    },
    [cartDetails, appliedCoupon, clearCart, showToast]
  );

  const updateOrderStatus = useCallback(
    (orderId, nextStatus) => {
      setOrders((prev) =>
        prev.map((o) => {
          if (o.id !== orderId) return o;
          const paymentStatus =
            nextStatus === 'Delivered' && o.paymentMethod === 'Cash on Delivery'
              ? 'Paid'
              : nextStatus === 'Cancelled' && o.paymentStatus === 'Paid'
              ? 'Refund Initiated'
              : o.paymentStatus;
          return { ...o, orderStatus: nextStatus, paymentStatus };
        })
      );
      recordAuditLog(
        'Orders',
        'Status Updated',
        `${orderId} changed to ${nextStatus}`,
        nextStatus === 'Cancelled' ? 'warning' : 'success'
      );
      showToast(`Order ${orderId} marked as ${nextStatus}`, 'success');
    },
    [showToast, recordAuditLog]
  );

  const assignDelivery = useCallback(
    (orderId, driverName) => {
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, assignedDriver: driverName } : o))
      );
      recordAuditLog('Delivery', 'Driver Assigned', `${orderId} assigned to ${driverName}`, 'info');
      showToast(`Delivery assigned for ${orderId}`, 'success');
    },
    [showToast, recordAuditLog]
  );

  // Admin Product CRUD
  const addProduct = useCallback(
    (productData) => {
      const newProd = {
        ...productData,
        id: `prod-${Date.now()}`,
        createdAt: new Date().toISOString().slice(0, 10),
        rating: 4.7,
        reviewsCount: 1,
      };
      setProducts((prev) => [newProd, ...prev]);
      showToast('Product added successfully!', 'success');
    },
    [showToast]
  );

  const updateProduct = useCallback(
    (id, updates) => {
      setProducts((prev) => prev.map((p) => (p.id === id ? { ...p, ...updates } : p)));
      showToast('Product updated successfully!', 'success');
    },
    [showToast]
  );

  const deleteProduct = useCallback(
    (id) => {
      setProducts((prev) => prev.filter((p) => p.id !== id));
      showToast('Product deleted.', 'info');
    },
    [showToast]
  );

  const adjustStock = useCallback(
    (productId, delta, note = 'Manual Adjustment') => {
      const nowStr = new Date().toISOString().slice(0, 16).replace('T', ' ');
      let prodName = '';
      setProducts((prev) =>
        prev.map((p) => {
          if (p.id !== productId) return p;
          prodName = typeof p.name === 'string' ? p.name : p.name.en;
          const nextStock = Math.max(0, p.stock + delta);
          return { ...p, stock: nextStock, available: nextStock > 0 };
        })
      );
      setInventoryLogs((prev) => [
        {
          id: `log-${Date.now()}`,
          productId,
          productName: prodName,
          change: delta >= 0 ? `+${delta}` : `${delta}`,
          type: delta >= 0 ? 'Restock' : 'Stock Reduction',
          note,
          date: nowStr,
        },
        ...prev,
      ]);
      recordAuditLog(
        'Inventory',
        delta >= 0 ? 'Stock Restocked' : 'Stock Reduced',
        `${prodName || productId} adjusted ${delta >= 0 ? `+${delta}` : delta} (${note})`,
        delta >= 0 ? 'info' : 'warning'
      );
      showToast('Stock updated!', 'success');
    },
    [showToast, recordAuditLog]
  );

  // Admin Category CRUD
  const addCategory = useCallback(
    (catData) => {
      const newCat = {
        ...catData,
        id: `cat-${Date.now()}`,
        slug: catData.slug || catData.name.en.toLowerCase().replace(/\s+/g, '-'),
      };
      setCategories((prev) => [...prev, newCat]);
      showToast('Category added!', 'success');
    },
    [showToast]
  );

  const updateCategory = useCallback(
    (id, updates) => {
      setCategories((prev) => prev.map((c) => (c.id === id ? { ...c, ...updates } : c)));
      showToast('Category updated!', 'success');
    },
    [showToast]
  );

  const deleteCategory = useCallback(
    (id) => {
      setCategories((prev) => prev.filter((c) => c.id !== id));
      showToast('Category deleted.', 'info');
    },
    [showToast]
  );

  // Admin Coupon CRUD
  const addCoupon = useCallback(
    (couponData) => {
      setCoupons((prev) => [{ ...couponData, id: `cpn-${Date.now()}`, usageCount: 0 }, ...prev]);
      showToast('Coupon created!', 'success');
    },
    [showToast]
  );

  const toggleCouponStatus = useCallback(
    (id) => {
      setCoupons((prev) => prev.map((c) => (c.id === id ? { ...c, active: !c.active } : c)));
      showToast('Coupon status updated.', 'info');
    },
    [showToast]
  );

  const deleteCoupon = useCallback(
    (id) => {
      setCoupons((prev) => prev.filter((c) => c.id !== id));
      showToast('Coupon deleted.', 'info');
    },
    [showToast]
  );

  // Derived Customers from Orders
  const customers = useMemo(() => {
    const map = new Map();
    orders.forEach((order) => {
      const key = order.mobile;
      if (!map.has(key)) {
        map.set(key, {
          id: `CUST-${order.mobile.slice(-4)}`,
          name: order.customerName,
          mobile: order.mobile,
          email: order.email,
          village: order.village,
          district: order.district,
          state: order.state,
          ordersCount: 0,
          totalSpent: 0,
          lastOrderDate: order.createdAt,
          orders: [],
        });
      }
      const c = map.get(key);
      c.ordersCount += 1;
      if (order.orderStatus !== 'Cancelled') {
        c.totalSpent += order.total;
      }
      if (new Date(order.createdAt) > new Date(c.lastOrderDate)) {
        c.lastOrderDate = order.createdAt;
      }
      c.orders.push(order);
    });
    return Array.from(map.values());
  }, [orders]);

  const updateRefundStatus = useCallback(
    (orderId, status) => {
      setRefundStatuses((prev) => ({ ...prev, [orderId]: status }));
      recordAuditLog('Payments', 'Refund Updated', `${orderId} refund status set to ${status}`, status === 'Requested' ? 'warning' : 'success');
      showToast(`Refund status updated to ${status}`, 'info');
    },
    [showToast, recordAuditLog]
  );

  const updateSettings = useCallback(
    (nextSettings) => {
      setSettings((prev) => ({ ...prev, ...nextSettings }));
      recordAuditLog('Settings', 'Store Settings Saved', 'Updated storefront identity, tax, or banner configuration', 'info');
      showToast('Settings saved successfully!', 'success');
    },
    [showToast, recordAuditLog]
  );

  // Soil Testing Bookings
  const addSoilBooking = useCallback(
    (booking) => {
      const newBooking = {
        ...booking,
        id: `SOIL-2026-${Math.floor(305 + Math.random() * 600)}`,
        status: 'Scheduled',
      };
      setSoilBookings((prev) => [newBooking, ...prev]);
      showToast('Soil test slot booked successfully!', 'success');
      return newBooking;
    },
    [showToast]
  );

  const updateSoilBookingStatus = useCallback(
    (id, status) => {
      setSoilBookings((prev) => prev.map((b) => (b.id === id ? { ...b, status } : b)));
      recordAuditLog('Soil Tests', 'Status Updated', `${id} marked as ${status}`, 'success');
      showToast(`Soil test ${id} marked as ${status}`, 'info');
    },
    [showToast, recordAuditLog]
  );

  const addInquiry = useCallback(
    (inq) => {
      const now = new Date();
      const pad = (n) => String(n).padStart(2, '0');
      const createdAt = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}`;
      const newInq = {
        id: `INQ-2026-${Math.floor(310 + Math.random() * 680)}`,
        name: inq.name.trim(),
        mobile: inq.mobile.trim(),
        crop: (inq.crop || 'General Query').trim(),
        message: inq.message.trim(),
        status: 'New',
        createdAt,
      };
      setInquiries((prev) => [newInq, ...prev]);
      recordAuditLog('Inquiries', 'New Inquiry', `${newInq.name} (${newInq.crop}) submitted an inquiry`, 'info');
      return newInq;
    },
    [recordAuditLog]
  );

  const updateInquiryStatus = useCallback(
    (id, status) => {
      setInquiries((prev) => prev.map((i) => (i.id === id ? { ...i, status } : i)));
      recordAuditLog('Inquiries', 'Status Updated', `${id} marked as ${status}`, status === 'Resolved' ? 'success' : 'info');
      showToast(`Inquiry ${id} marked as ${status}`, 'info');
    },
    [showToast, recordAuditLog]
  );

  const resetDemoData = useCallback(() => {
    setProducts(initialProducts);
    setCategories(initialCategories);
    setOrders(initialOrders);
    setCoupons(initialCoupons);
    setInventoryLogs(initialInventoryLogs);
    setSettings(initialSettings);
    setRefundStatuses({});
    setSoilBookings(initialSoilBookings);
    setKhataAccounts(initialKhataAccounts);
    setInquiries(INITIAL_INQUIRIES);
    setCart([]);
    setAppliedCoupon(null);
    setAuditLogs([
      {
        id: `aud-${Date.now()}`,
        actor: settings?.adminName || 'Pravin Nanhore',
        module: 'Settings',
        action: 'Demo Data Reset',
        details: 'Restored catalog, orders, khata, and sample records to default seed state',
        severity: 'warning',
        timestamp: new Date().toISOString().slice(0, 16).replace('T', ' '),
      },
    ]);
    showToast('Demo data restored to default seed state.', 'success');
  }, [settings?.adminName, showToast]);

  // Khata / Udhaar Ledger
  const addKhataAccount = useCallback(
    (account) => {
      const newAcc = {
        ...account,
        id: `KH-${Math.floor(105 + Math.random() * 890)}`,
        balance: Number(account.openingBalance) || 0,
        transactions:
          Number(account.openingBalance) > 0
            ? [
                {
                  id: `tx-${Date.now()}`,
                  date: new Date().toISOString().slice(0, 10),
                  type: 'credit',
                  amount: Number(account.openingBalance),
                  note: 'Opening Balance',
                },
              ]
            : [],
      };
      setKhataAccounts((prev) => [newAcc, ...prev]);
      showToast('Farmer Khata account created!', 'success');
    },
    [showToast]
  );

  const addKhataEntry = useCallback(
    (accountId, type, amount, note) => {
      const num = Number(amount) || 0;
      if (num <= 0) return;
      setKhataAccounts((prev) =>
        prev.map((acc) => {
          if (acc.id !== accountId) return acc;
          const nextBalance =
            type === 'credit' ? acc.balance + num : Math.max(0, acc.balance - num);
          const entry = {
            id: `tx-${Date.now()}`,
            date: new Date().toISOString().slice(0, 10),
            type,
            amount: num,
            note: note || (type === 'credit' ? 'Udhaar Purchase' : 'Payment Received'),
          };
          return {
            ...acc,
            balance: nextBalance,
            transactions: [entry, ...acc.transactions],
          };
        })
      );
      showToast(type === 'credit' ? 'Udhaar entry recorded' : 'Payment recorded', 'success');
    },
    [showToast]
  );

  const saveAddress = useCallback(
    (addr) => {
      setSavedAddresses((prev) => {
        const exists = prev.some(
          (a) => a.mobile === addr.mobile && a.address === addr.address
        );
        if (exists) return prev;
        return [{ ...addr, id: `addr-${Date.now()}` }, ...prev];
      });
    },
    []
  );

  const loginUser = useCallback(
    (profile) => {
      setCurrentUser({
        name: profile.name.trim(),
        mobile: profile.mobile.trim(),
        email: (profile.email || '').trim(),
        accountType: profile.accountType || 'farmer',
      });
      showToast(`Welcome, ${profile.name.trim()}!`, 'success');
    },
    [showToast]
  );

  const logoutUser = useCallback(() => {
    setCurrentUser(null);
    showToast('Signed out of your account.', 'info');
  }, [showToast]);

  const adminLogin = useCallback(
    async (email, password) => {
      const cleanEmail = (email || '').trim().toLowerCase();
      const expectedEmail = (settings?.adminEmail || 'advik@advikkrushikendra.in').toLowerCase();

      // Try real backend auth first when an actual JSON API is reachable
      try {
        const res = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: cleanEmail, password }),
        });
        const contentType = res.headers.get('content-type') || '';
        if (contentType.includes('application/json')) {
          const data = await res.json();
          if (res.ok && data?.token) {
            setAdminToken(data.token);
            try {
              localStorage.setItem('akk_admin_token', data.token);
            } catch {
              // ignore storage errors
            }
            showToast('Signed in to Admin Panel!', 'success');
            return true;
          }
          showToast(data?.message || 'Invalid admin email or password.', 'error');
          return false;
        }
      } catch {
        // Backend unreachable (e.g. static Netlify preview) — fall back to demo credentials
      }

      if (
        (cleanEmail === expectedEmail || cleanEmail === 'advik@advikkrushikendra.in') &&
        password === 'admin123'
      ) {
        const demoToken = `demo-admin-${Date.now()}`;
        setAdminToken(demoToken);
        try {
          localStorage.setItem('akk_admin_token', demoToken);
        } catch {
          // ignore storage errors
        }
        showToast('Signed in to Admin Panel!', 'success');
        return true;
      }

      showToast('Invalid admin email or password.', 'error');
      return false;
    },
    [settings?.adminEmail, showToast]
  );

  const adminLogout = useCallback(() => {
    setAdminToken(null);
    try {
      localStorage.removeItem('akk_admin_token');
    } catch {
      // ignore storage errors
    }
    showToast('Signed out of Admin Panel.', 'info');
  }, [showToast]);

  const value = {
    products,
    categories,
    cart,
    cartDetails,
    wishlist,
    orders,
    customers,
    coupons,
    appliedCoupon,
    setAppliedCoupon,
    inventoryLogs,
    settings,
    refundStatuses,
    toasts,
    confirmState,
    showToast,
    dismissToast,
    confirm,
    addToCart,
    updateCartQty,
    removeFromCart,
    clearCart,
    toggleWishlist,
    validateCoupon,
    placeOrder,
    updateOrderStatus,
    assignDelivery,
    addProduct,
    updateProduct,
    deleteProduct,
    adjustStock,
    addCategory,
    updateCategory,
    deleteCategory,
    addCoupon,
    toggleCouponStatus,
    deleteCoupon,
    updateRefundStatus,
    updateSettings,
    soilBookings,
    addSoilBooking,
    updateSoilBookingStatus,
    khataAccounts,
    addKhataAccount,
    addKhataEntry,
    savedAddresses,
    saveAddress,
    inquiries,
    addInquiry,
    updateInquiryStatus,
    auditLogs,
    recordAuditLog,
    resetDemoData,
    currentUser,
    loginUser,
    logoutUser,
    adminToken,
    adminLogin,
    adminLogout,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
