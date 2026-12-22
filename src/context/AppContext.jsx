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
import {
  getProductVariants,
  getDefaultVariant,
  checkPinServiceable,
  generatePickupRef,
  generatePickupOtp,
  computeOrderTaxBreakdown,
} from '../utils/complianceAndTax';
import { api } from '../services/api';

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

  // Automatically swap stale Unsplash URLs and backfill variants/compliance for cached localStorage
  const hydratedProducts = useMemo(() => {
    if (!saved?.products?.length) return initialProducts;
    const mapped = saved.products.map((p) => {
      const fresh = initialProducts.find((ip) => ip.id === p.id);
      const images =
        fresh &&
        (!Array.isArray(p.images) ||
          !p.images.length ||
          p.images.some((u) => typeof u === 'string' && u.includes('images.unsplash.com')))
          ? fresh.images
          : p.images;
      const variants =
        Array.isArray(p.variants) && p.variants.length > 0
          ? p.variants
          : fresh?.variants || getProductVariants(p);
      const compliance = p.compliance || fresh?.compliance || {
        manufacturer: p.brand || 'Authorized Brand',
        licenseNo: 'AKK-REG-VERIFIED',
        batchNo: 'AKK-2601',
        expiryDate: '2028-12-31',
        hsnCode: p.hsnCode || fresh?.hsnCode || '3105',
        legalWarning: 'Store in a cool, dry place. Use strictly as per manufacturer label instructions.',
        translationReviewed: true,
        status: p.complianceStatus || 'approved',
      };
      return {
        ...p,
        images,
        variants,
        hsnCode: p.hsnCode || compliance.hsnCode || fresh?.hsnCode || '3105',
        gstPercent: p.gstPercent ?? fresh?.gstPercent ?? variants[0]?.gstPercent ?? 5,
        complianceStatus: p.complianceStatus || compliance.status || 'approved',
        compliance,
      };
    });
    // Append new blueprint category demo products if missing from old cache
    const existingIds = new Set(mapped.map((p) => p.id));
    const missing = initialProducts.filter((ip) => !existingIds.has(ip.id));
    return missing.length ? [...mapped, ...missing] : mapped;
  }, [saved]);

  const hydratedCategories = useMemo(() => {
    if (!saved?.categories?.length) return initialCategories;
    const mapped = saved.categories.map((c) => {
      const fresh = initialCategories.find((ic) => ic.id === c.id);
      return {
        ...c,
        sortOrder: c.sortOrder ?? fresh?.sortOrder ?? 99,
        image:
          fresh && (!c.image || (typeof c.image === 'string' && c.image.includes('images.unsplash.com')))
            ? fresh.image
            : c.image,
      };
    });
    const existingIds = new Set(mapped.map((c) => c.id));
    const missing = initialCategories.filter((ic) => !existingIds.has(ic.id));
    return [...mapped, ...missing].sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99));
  }, [saved]);

  const hydratedSettings = useMemo(() => {
    const base = saved?.settings ? { ...initialSettings, ...saved.settings } : initialSettings;
    return {
      ...base,
      serviceablePinCodes:
        Array.isArray(base.serviceablePinCodes) && base.serviceablePinCodes.length > 0
          ? base.serviceablePinCodes
          : initialSettings.serviceablePinCodes,
      promoBanners:
        Array.isArray(base.promoBanners) && base.promoBanners.length > 0
          ? base.promoBanners
          : initialSettings.promoBanners,
    };
  }, [saved]);

  const [products, setProducts] = useState(hydratedProducts);
  const [categories, setCategories] = useState(hydratedCategories);
  const [cart, setCart] = useState(saved?.cart || []);
  const [wishlist, setWishlist] = useState(saved?.wishlist || []);
  const [orders, setOrders] = useState(saved?.orders || initialOrders);
  const [coupons, setCoupons] = useState(saved?.coupons || initialCoupons);
  const [inventoryLogs, setInventoryLogs] = useState(saved?.inventoryLogs || initialInventoryLogs);
  const [settings, setSettings] = useState(hydratedSettings);
  const [refundStatuses, setRefundStatuses] = useState(saved?.refundStatuses || {});
  const [soilBookings, setSoilBookings] = useState(saved?.soilBookings || initialSoilBookings);
  const [khataAccounts, setKhataAccounts] = useState(saved?.khataAccounts || initialKhataAccounts);
  const [savedAddresses, setSavedAddresses] = useState(saved?.savedAddresses || initialSavedAddresses);
  const [inquiries, setInquiries] = useState(saved?.inquiries || INITIAL_INQUIRIES);
  const [auditLogs, setAuditLogs] = useState(saved?.auditLogs || INITIAL_AUDIT_LOGS);
  const [customerOverrides, setCustomerOverrides] = useState(saved?.customerOverrides || {});
  const [processedKeys, setProcessedKeys] = useState([]);
  const [backendConnected, setBackendConnected] = useState(false);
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

  // Live PostgreSQL Backend Hydration (graceful no-op when static Netlify preview has no API)
  useEffect(() => {
    let active = true;
    api
      .bootstrap()
      .then((data) => {
        if (!active || !data) return;
        setBackendConnected(true);
        if (Array.isArray(data.categories) && data.categories.length) {
          setCategories(
            data.categories.map((c) => {
              const fresh = initialCategories.find((ic) => ic.id === c.id);
              const useLocal = !c.image || (typeof c.image === 'string' && c.image.includes('images.unsplash.com'));
              return { ...c, image: useLocal && fresh ? fresh.image : c.image };
            })
          );
        }
        if (Array.isArray(data.products) && data.products.length) {
          setProducts(
            data.products.map((p) => {
              const fresh = initialProducts.find((ip) => ip.id === p.id);
              const useLocal =
                !Array.isArray(p.images) ||
                !p.images.length ||
                p.images.some((u) => typeof u === 'string' && u.includes('images.unsplash.com'));
              return { ...p, images: useLocal && fresh ? fresh.images : p.images };
            })
          );
        }
        if (Array.isArray(data.orders) && data.orders.length) setOrders(data.orders);
        if (Array.isArray(data.coupons) && data.coupons.length) setCoupons(data.coupons);
        if (Array.isArray(data.inventoryLogs)) setInventoryLogs(data.inventoryLogs);
        if (data.settings && Object.keys(data.settings).length) {
          setSettings((prev) => ({ ...prev, ...data.settings }));
        }
        if (data.refundStatuses) setRefundStatuses(data.refundStatuses);
        if (Array.isArray(data.soilBookings)) setSoilBookings(data.soilBookings);
        if (Array.isArray(data.khataAccounts)) setKhataAccounts(data.khataAccounts);
        if (Array.isArray(data.savedAddresses)) setSavedAddresses(data.savedAddresses);
        if (Array.isArray(data.inquiries)) setInquiries(data.inquiries);
        if (Array.isArray(data.auditLogs) && data.auditLogs.length) setAuditLogs(data.auditLogs);
        if (data.customerOverrides) setCustomerOverrides(data.customerOverrides);
      })
      .catch(() => {
        if (active) setBackendConnected(false);
      });
    return () => {
      active = false;
    };
  }, []);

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
          customerOverrides,
          currentUser,
        })
      );
    } catch {
      // ignore storage quota errors
    }
  }, [products, categories, cart, wishlist, orders, coupons, inventoryLogs, settings, refundStatuses, soilBookings, khataAccounts, savedAddresses, inquiries, auditLogs, customerOverrides, currentUser]);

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

  // Cart Actions (Variant-Aware)
  const addToCart = useCallback(
    (product, quantity = 1, variant = null) => {
      const selectedVar = variant || getDefaultVariant(product);
      const availStock = selectedVar ? selectedVar.stock : product.stock;
      if (!product.available || availStock <= 0) {
        showToast('This pack size is currently out of stock.', 'error');
        return false;
      }
      const varId = selectedVar?.id || `${product.id}-v1`;
      setCart((prev) => {
        const existing = prev.find(
          (item) => item.productId === product.id && (item.variantId || `${product.id}-v1`) === varId
        );
        if (existing) {
          const nextQty = Math.min(existing.quantity + quantity, availStock);
          return prev.map((item) =>
            item.productId === product.id && (item.variantId || `${product.id}-v1`) === varId
              ? { ...item, quantity: nextQty }
              : item
          );
        }
        return [
          ...prev,
          {
            productId: product.id,
            variantId: varId,
            quantity: Math.min(quantity, availStock),
          },
        ];
      });
      showToast(`Added ${selectedVar?.label ? `(${selectedVar.label}) ` : ''}to cart`, 'success');
      return true;
    },
    [showToast]
  );

  const updateCartQty = useCallback((productId, quantity, variantId = null) => {
    const match = (item) =>
      item.productId === productId &&
      (variantId ? (item.variantId || `${productId}-v1`) === variantId : true);
    if (quantity <= 0) {
      setCart((prev) => prev.filter((item) => !match(item)));
      return;
    }
    setCart((prev) =>
      prev.map((item) => (match(item) ? { ...item, quantity } : item))
    );
  }, []);

  const removeFromCart = useCallback(
    (productId, variantId = null) => {
      setCart((prev) =>
        prev.filter(
          (item) =>
            !(
              item.productId === productId &&
              (variantId ? (item.variantId || `${productId}-v1`) === variantId : true)
            )
        )
      );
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

  // Cart Calculations (Variant & GST Breakdown Aware)
  const cartDetails = useMemo(() => {
    const items = cart
      .map((item) => {
        const product = products.find((p) => p.id === item.productId);
        if (!product) return null;
        const variant = getDefaultVariant(product, item.variantId);
        const unitPrice = variant ? variant.price : product.price;
        const unitMrp = variant ? variant.mrp : product.mrp;
        const gstPercent = variant ? variant.gstPercent : (product.gstPercent ?? settings.gstRate ?? 5);
        const lineTotal = unitPrice * item.quantity;
        const lineMrp = unitMrp * item.quantity;
        const lineTax = Math.round((lineTotal - lineTotal / (1 + gstPercent / 100)) * 100) / 100;
        return {
          ...item,
          variantId: variant?.id || `${product.id}-v1`,
          variant,
          product,
          unitPrice,
          unitMrp,
          gstPercent,
          lineTax,
          lineTotal,
          lineMrp,
        };
      })
      .filter(Boolean);

    const subtotal = items.reduce((sum, i) => sum + i.lineTotal, 0);
    const totalMrp = items.reduce((sum, i) => sum + i.lineMrp, 0);
    const productSavings = totalMrp - subtotal;
    const inclusiveGst = Math.round(items.reduce((sum, i) => sum + i.lineTax, 0) * 100) / 100;

    let couponDiscount = 0;
    if (appliedCoupon) {
      if (subtotal >= appliedCoupon.minOrder) {
        const rawDisc =
          appliedCoupon.type === 'percentage'
            ? Math.round((subtotal * appliedCoupon.value) / 100)
            : appliedCoupon.value;
        const cap = Number(appliedCoupon.maxDiscountCap || 0);
        couponDiscount = cap > 0 ? Math.min(rawDisc, cap) : rawDisc;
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
      inclusiveGst,
      couponDiscount,
      deliveryCharge,
      grandTotal,
    };
  }, [cart, products, appliedCoupon, settings]);

  const checkPin = useCallback(
    (pinCode) => checkPinServiceable(pinCode, settings.serviceablePinCodes),
    [settings.serviceablePinCodes]
  );

  const getDeliveryCharge = useCallback(
    (deliveryType) => (deliveryType === 'Store Pickup' ? 0 : cartDetails.deliveryCharge),
    [cartDetails.deliveryCharge]
  );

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
      const today = new Date();
      if (found.validFrom && new Date(found.validFrom) > today) {
        showToast(`Coupon ${found.code} starts on ${found.validFrom}.`, 'error');
        return false;
      }
      if (new Date(found.expiryDate) < today) {
        showToast('This coupon has expired.', 'error');
        return false;
      }
      if (found.usageLimit && found.usageCount >= found.usageLimit) {
        showToast('This coupon usage limit has been reached.', 'error');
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

  // Place Order (Idempotent, Variant Stock Deduction, COD Hold, Pickup Ref/OTP, GST Invoice No)
  const placeOrder = useCallback(
    (customerForm, opts = {}) => {
      const idempotencyKey = opts.idempotencyKey || customerForm.idempotencyKey || null;
      if (idempotencyKey && processedKeys.includes(idempotencyKey)) {
        const existing = orders.find((o) => o.idempotencyKey === idempotencyKey);
        if (existing) return existing;
      }

      const nowStr = new Date().toISOString().slice(0, 16).replace('T', ' ');
      const orderId = `ORD-2026-${Math.floor(1045 + Math.random() * 8900)}`;
      const invoiceNo = `INV-2026-${String(orders.length + 45).padStart(3, '0')}`;
      const isPickup = customerForm.deliveryType === 'Store Pickup';
      const isOnline = customerForm.paymentMethod === 'Online Payment (Demo)';
      const deliveryCharge = isPickup ? 0 : cartDetails.deliveryCharge;
      const total = Math.max(0, cartDetails.subtotal - cartDetails.couponDiscount + deliveryCharge);

      const orderItems = cartDetails.items.map((i) => ({
        productId: i.product.id,
        variantId: i.variantId,
        packLabel: i.variant?.label || '',
        sku: i.variant?.sku || i.product.sku,
        hsnCode: i.product.hsnCode || i.product.compliance?.hsnCode || '3105',
        gstPercent: i.gstPercent,
        name: typeof i.product.name === 'string' ? i.product.name : i.product.name.en,
        price: i.unitPrice,
        quantity: i.quantity,
        image: i.product.images[0] || '',
      }));

      const initialStatus = isOnline ? 'Confirmed' : 'COD Pending Confirmation';
      const newOrder = {
        id: orderId,
        invoiceNo,
        idempotencyKey: idempotencyKey || undefined,
        customerName: customerForm.fullName,
        mobile: customerForm.mobile,
        email: customerForm.email || '',
        address: customerForm.address,
        village: customerForm.village,
        district: customerForm.district,
        state: customerForm.state,
        pinCode: customerForm.pinCode,
        deliveryType: customerForm.deliveryType || 'Home Delivery',
        pickupRef: isPickup ? generatePickupRef() : null,
        pickupOtp: isPickup ? generatePickupOtp() : null,
        assignedDriver: isPickup ? 'Counter Pickup' : 'Unassigned',
        paymentMethod: customerForm.paymentMethod,
        paymentStatus: isOnline ? 'Paid' : 'Pending',
        codConfirmed: isOnline,
        transactionId: isOnline ? `TXN-AKK-${Math.floor(100000 + Math.random() * 899999)}` : `COD-${orderId.slice(-4)}`,
        orderStatus: initialStatus,
        orderStatusHistory: [
          {
            from: 'New',
            to: initialStatus,
            actor: 'System',
            note: isOnline
              ? 'Demo online payment verified'
              : 'COD order placed — held for admin confirmation',
            timestamp: nowStr,
          },
        ],
        items: orderItems,
        subtotal: cartDetails.subtotal,
        discount: cartDetails.couponDiscount,
        deliveryCharge,
        total,
        taxSnapshot: computeOrderTaxBreakdown(
          { items: orderItems, state: customerForm.state, discount: cartDetails.couponDiscount, deliveryCharge, total },
          settings.storeState,
          settings.gstRate
        ),
        createdAt: new Date().toISOString(),
      };

      setOrders((prev) => [newOrder, ...prev]);
      if (idempotencyKey) {
        setProcessedKeys((prev) => [...prev, idempotencyKey]);
      }

      // Deduct stock from matching variant + product aggregate & record inventory logs
      setProducts((prev) =>
        prev.map((p) => {
          const orderedLines = cartDetails.items.filter((ci) => ci.product.id === p.id);
          if (!orderedLines.length) return p;
          const variants = getProductVariants(p).map((v) => {
            const line = orderedLines.find((ol) => ol.variantId === v.id);
            return line ? { ...v, stock: Math.max(0, v.stock - line.quantity) } : v;
          });
          const totalStock = variants.reduce((s, v) => s + v.stock, 0);
          const primaryStock = variants[0]?.stock ?? totalStock;
          return {
            ...p,
            variants,
            stock: primaryStock,
            available: totalStock > 0,
          };
        })
      );

      const newLogs = cartDetails.items.map((ci, idx) => ({
        id: `log-${Date.now()}-${idx}`,
        productId: ci.product.id,
        productName: `${typeof ci.product.name === 'string' ? ci.product.name : ci.product.name.en}${ci.variant?.label ? ` (${ci.variant.label})` : ''}`,
        change: `-${ci.quantity}`,
        type: 'Order Deduction',
        note: `Order ${orderId}${ci.variant?.sku ? ` • ${ci.variant.sku}` : ''}`,
        date: nowStr,
      }));
      setInventoryLogs((prev) => [...newLogs, ...prev]);

      if (appliedCoupon) {
        setCoupons((prev) =>
          prev.map((c) => (c.id === appliedCoupon.id ? { ...c, usageCount: c.usageCount + 1 } : c))
        );
      }

      clearCart();
      if (backendConnected) {
        api
          .placeOrder(
            {
              customerForm,
              items: orderItems,
              couponCode: appliedCoupon?.code || null,
            },
            idempotencyKey || `idem-${Date.now()}`
          )
          .catch(() => {});
      }
      showToast(isPickup ? `Order placed! Pickup Ref: ${newOrder.pickupRef}` : 'Order placed successfully!', 'success');
      return newOrder;
    },
    [cartDetails, appliedCoupon, clearCart, showToast, orders, processedKeys, settings.storeState, settings.gstRate, backendConnected]
  );

  const confirmCodOrder = useCallback(
    (orderId) => {
      const nowStr = new Date().toISOString().slice(0, 16).replace('T', ' ');
      setOrders((prev) =>
        prev.map((o) => {
          if (o.id !== orderId) return o;
          return {
            ...o,
            codConfirmed: true,
            orderStatus: 'Confirmed',
            orderStatusHistory: [
              ...(o.orderStatusHistory || []),
              {
                from: o.orderStatus,
                to: 'Confirmed',
                actor: settings?.adminName || 'Pravin Nanhore',
                note: 'COD manually verified & unlocked for fulfillment',
                timestamp: nowStr,
              },
            ],
          };
        })
      );
      if (backendConnected) {
        api.confirmCod(orderId).catch(() => {});
      }
      recordAuditLog('Orders', 'COD Confirmed', `Verified COD hold for ${orderId}`, 'success');
      showToast(`COD order ${orderId} confirmed & unlocked!`, 'success');
    },
    [settings?.adminName, recordAuditLog, showToast, backendConnected]
  );

  const updateOrderStatus = useCallback(
    (orderId, nextStatus, opts = {}) => {
      const nowStr = new Date().toISOString().slice(0, 16).replace('T', ' ');
      const target = orders.find((o) => o.id === orderId);
      if (!target) return false;

      // Enforce COD confirmation gate before fulfillment stages
      const fulfillmentStates = ['Processing', 'Packed', 'Shipped', 'Out for Delivery', 'Ready for Pickup', 'Delivered', 'Collected'];
      if (
        target.paymentMethod === 'Cash on Delivery' &&
        target.codConfirmed === false &&
        fulfillmentStates.includes(nextStatus)
      ) {
        showToast('Confirm COD verification first before moving to fulfillment!', 'error');
        return false;
      }

      const shouldRestock = nextStatus === 'Cancelled' && target.orderStatus !== 'Cancelled' && !target.restocked;
      const reason = opts.reason || opts.cancelReason || '';

      setOrders((prev) =>
        prev.map((o) => {
          if (o.id !== orderId) return o;
          const paymentStatus =
            (nextStatus === 'Delivered' || nextStatus === 'Collected') && o.paymentMethod === 'Cash on Delivery'
              ? 'Paid'
              : nextStatus === 'Cancelled' && o.paymentStatus === 'Paid'
              ? 'Refund Initiated'
              : o.paymentStatus;
          return {
            ...o,
            orderStatus: nextStatus,
            paymentStatus,
            codConfirmed: nextStatus === 'Confirmed' ? true : o.codConfirmed,
            cancelReason: nextStatus === 'Cancelled' ? (reason || o.cancelReason || 'Cancelled by user/admin') : o.cancelReason,
            restocked: shouldRestock ? true : o.restocked,
            orderStatusHistory: [
              ...(o.orderStatusHistory || []),
              {
                from: o.orderStatus,
                to: nextStatus,
                actor: opts.actor || settings?.adminName || 'Pravin Nanhore',
                note: reason || (shouldRestock ? 'Order cancelled — stock automatically restocked' : `Updated to ${nextStatus}`),
                timestamp: nowStr,
              },
            ],
          };
        })
      );

      // Automatic Stock Restock on Cancellation (once only)
      if (shouldRestock && Array.isArray(target.items) && target.items.length > 0) {
        setProducts((prev) =>
          prev.map((p) => {
            const matched = target.items.filter((i) => i.productId === p.id);
            if (!matched.length) return p;
            const variants = getProductVariants(p).map((v) => {
              const line = matched.find((m) => (m.variantId || `${p.id}-v1`) === v.id);
              return line ? { ...v, stock: v.stock + Number(line.quantity || 0) } : v;
            });
            const totalStock = variants.reduce((s, v) => s + v.stock, 0);
            return { ...p, variants, stock: variants[0]?.stock ?? totalStock, available: totalStock > 0 };
          })
        );
        const restockLogs = target.items.map((item, idx) => ({
          id: `log-rs-${Date.now()}-${idx}`,
          productId: item.productId,
          productName: `${item.name}${item.packLabel ? ` (${item.packLabel})` : ''}`,
          change: `+${item.quantity}`,
          type: 'Cancel Restock',
          note: `Auto-restock from cancelled ${orderId}${reason ? ` • ${reason}` : ''}`,
          date: nowStr,
        }));
        setInventoryLogs((prev) => [...restockLogs, ...prev]);
      }

      if (backendConnected) {
        api.updateOrderStatus(orderId, nextStatus, { cancelReason: reason }).catch(() => {});
      }
      recordAuditLog(
        'Orders',
        nextStatus === 'Cancelled' ? 'Order Cancelled (Restocked)' : 'Status Updated',
        `${orderId} changed to ${nextStatus}${reason ? ` — ${reason}` : ''}`,
        nextStatus === 'Cancelled' ? 'warning' : 'success'
      );
      showToast(
        shouldRestock
          ? `Order ${orderId} cancelled & stock auto-restocked`
          : `Order ${orderId} marked as ${nextStatus}`,
        'success'
      );
      return true;
    },
    [orders, settings?.adminName, showToast, recordAuditLog]
  );

  const reorderItems = useCallback(
    (order) => {
      if (!order?.items?.length) return 0;
      let added = 0;
      order.items.forEach((item) => {
        const prod = products.find((p) => p.id === item.productId);
        if (!prod) return;
        const variant = getDefaultVariant(prod, item.variantId);
        if (prod.available && (variant ? variant.stock : prod.stock) > 0) {
          addToCart(prod, item.quantity || 1, variant);
          added += 1;
        }
      });
      if (added === 0) {
        showToast('None of these items are currently in stock.', 'error');
      }
      return added;
    },
    [products, addToCart, showToast]
  );

  const approveProductCompliance = useCallback(
    (productId, status) => {
      setProducts((prev) =>
        prev.map((p) =>
          p.id === productId
            ? {
                ...p,
                complianceStatus: status,
                compliance: { ...(p.compliance || {}), status, translationReviewed: status === 'approved' ? true : p.compliance?.translationReviewed },
              }
            : p
        )
      );
      if (backendConnected) {
        api.updateCompliance(productId, status).catch(() => {});
      }
      recordAuditLog('Compliance', 'Status Changed', `Product ${productId} compliance set to ${status}`, status === 'approved' ? 'success' : 'warning');
      showToast(`Product marked as ${status}`, 'info');
    },
    [recordAuditLog, showToast]
  );

  const updateCustomerOverride = useCallback(
    (mobile, patch) => {
      const key = String(mobile || '').replace(/\D/g, '').slice(-10);
      if (!key) return;
      setCustomerOverrides((prev) => ({
        ...prev,
        [key]: { status: 'active', codEligible: true, ...(prev[key] || {}), ...patch },
      }));
      if (backendConnected) {
        api.updateCustomerPolicy(key, patch).catch(() => {});
      }
      recordAuditLog('Customers', 'Account Policy Updated', `Farmer ${key} updated (${JSON.stringify(patch)})`, 'info');
      showToast('Farmer account policy updated', 'success');
    },
    [recordAuditLog, showToast]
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
      if (backendConnected) {
        api.createProduct(newProd).catch(() => {});
      }
      showToast('Product added successfully!', 'success');
    },
    [showToast]
  );

  const updateProduct = useCallback(
    (id, updates) => {
      setProducts((prev) => prev.map((p) => (p.id === id ? { ...p, ...updates } : p)));
      if (backendConnected) {
        api.updateProduct(id, updates).catch(() => {});
      }
      showToast('Product updated successfully!', 'success');
    },
    [showToast]
  );

  const deleteProduct = useCallback(
    (id) => {
      setProducts((prev) => prev.filter((p) => p.id !== id));
      if (backendConnected) {
        api.deleteProduct(id).catch(() => {});
      }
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
      if (backendConnected) {
        api.adjustStock(productId, delta, note).catch(() => {});
      }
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
    return Array.from(map.values()).map((c) => {
      const key = String(c.mobile || '').replace(/\D/g, '').slice(-10);
      const ov = customerOverrides[key] || {};
      return {
        ...c,
        accountStatus: ov.status || 'active',
        codEligible: ov.codEligible !== undefined ? ov.codEligible : true,
      };
    });
  }, [orders, customerOverrides]);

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
      if (backendConnected) {
        api.updateSettings(nextSettings).catch(() => {});
      }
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
      if (backendConnected) {
        api.addAddress(addr).catch(() => {});
      }
    },
    [backendConnected]
  );

  const loginUser = useCallback(
    (profile) => {
      setCurrentUser({
        id: profile.id || undefined,
        name: (profile.name || 'Farmer Member').trim(),
        mobile: (profile.mobile || '').trim(),
        email: (profile.email || '').trim(),
        avatarUrl: profile.avatarUrl || '',
        accountType: profile.accountType || 'farmer',
        provider: profile.provider || 'local',
      });
      showToast(`Welcome, ${(profile.name || 'Farmer Member').trim()}!`, 'success');
    },
    [showToast]
  );

  const logoutUser = useCallback(() => {
    setCurrentUser(null);
    try {
      localStorage.removeItem('akk_customer_token');
    } catch {
      // ignore storage errors
    }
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
    checkPin,
    getDeliveryCharge,
    placeOrder,
    confirmCodOrder,
    updateOrderStatus,
    reorderItems,
    approveProductCompliance,
    updateCustomerOverride,
    customerOverrides,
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
    backendConnected,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
