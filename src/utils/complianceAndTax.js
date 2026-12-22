// Shared helpers for Pack-Size Variants, Compliance Gate, PIN Serviceability, GST Invoice Math & Pickup OTP

export function getProductVariants(product) {
  if (!product) return [];
  if (Array.isArray(product.variants) && product.variants.length > 0) {
    return product.variants.map((v, idx) => ({
      id: v.id || `${product.id}-v${idx + 1}`,
      sku: v.sku || product.sku || `${product.id}-${idx + 1}`,
      label: v.label || 'Standard Pack',
      mrp: Number(v.mrp ?? product.mrp ?? 0),
      price: Number(v.price ?? product.price ?? 0),
      gstPercent: Number(v.gstPercent ?? product.gstPercent ?? 5),
      stock: Math.max(0, Number(v.stock ?? product.stock ?? 0)),
    }));
  }
  return [
    {
      id: `${product.id}-v1`,
      sku: product.sku || `${product.id}-STD`,
      label: product.specs?.['Pack Size'] || 'Standard Pack',
      mrp: Number(product.mrp || 0),
      price: Number(product.price || 0),
      gstPercent: Number(product.gstPercent ?? 5),
      stock: Math.max(0, Number(product.stock || 0)),
    },
  ];
}

export function getDefaultVariant(product, variantId = null) {
  const variants = getProductVariants(product);
  if (variantId) {
    const found = variants.find((v) => v.id === variantId);
    if (found) return found;
  }
  return variants.find((v) => v.stock > 0) || variants[0] || null;
}

export function isStorefrontVisible(product) {
  if (!product) return false;
  const status = (product.complianceStatus || product.compliance?.status || 'approved').toLowerCase();
  return status === 'approved';
}

export function checkPinServiceable(pinCode, serviceablePinCodes = []) {
  const clean = String(pinCode || '').replace(/\D/g, '');
  if (clean.length !== 6) {
    return {
      valid: false,
      serviceable: false,
      pin: clean,
      message: 'Enter a valid 6-digit PIN code.',
    };
  }
  const list = Array.isArray(serviceablePinCodes)
    ? serviceablePinCodes.map((p) => String(p).trim()).filter(Boolean)
    : [];
  const serviceable = list.length === 0 ? true : list.includes(clean);
  return {
    valid: true,
    serviceable,
    pin: clean,
    message: serviceable
      ? `Home delivery is available for PIN ${clean} (24–48 hrs).`
      : `Home delivery is currently not available for PIN ${clean}. Choose Store Pickup (₹0) instead!`,
  };
}

export function generatePickupRef() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 4; i += 1) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `PKP-${suffix}`;
}

export function generatePickupOtp() {
  return String(Math.floor(1000 + Math.random() * 9000));
}

export function computeOrderTaxBreakdown(order, storeState = 'Maharashtra', defaultGstRate = 5) {
  const items = Array.isArray(order?.items) ? order.items : [];
  const customerState = String(order?.state || storeState || 'Maharashtra').trim().toLowerCase();
  const originState = String(storeState || 'Maharashtra').trim().toLowerCase();
  const isIntraState = customerState === originState;

  const lineBreakdown = items.map((item) => {
    const qty = Number(item.quantity || 1);
    const rate = Number(item.price || 0);
    const lineGross = Math.round(rate * qty * 100) / 100;
    const gstPercent = Number(item.gstPercent ?? defaultGstRate);
    const taxable = Math.round((lineGross / (1 + gstPercent / 100)) * 100) / 100;
    const tax = Math.round((lineGross - taxable) * 100) / 100;
    return {
      ...item,
      hsnCode: item.hsnCode || '3105',
      packLabel: item.packLabel || '',
      gstPercent,
      lineGross,
      taxable,
      tax,
    };
  });

  const grossItemsTotal = lineBreakdown.reduce((s, l) => s + l.lineGross, 0);
  const discount = Number(order?.discount || 0);
  const deliveryCharge = Number(order?.deliveryCharge || 0);
  const taxableRaw = lineBreakdown.reduce((s, l) => s + l.taxable, 0);
  const taxRaw = lineBreakdown.reduce((s, l) => s + l.tax, 0);

  // Proportionally scale taxable/tax if coupon discount applied on inclusive prices
  const ratio = grossItemsTotal > 0 ? Math.max(0, grossItemsTotal - discount) / grossItemsTotal : 1;
  const taxableValue = Math.round(taxableRaw * ratio * 100) / 100;
  const totalGst = Math.round(taxRaw * ratio * 100) / 100;
  const cgst = isIntraState ? Math.round((totalGst / 2) * 100) / 100 : 0;
  const sgst = isIntraState ? Math.round((totalGst - cgst) * 100) / 100 : 0;
  const igst = isIntraState ? 0 : totalGst;

  const computedTotal = taxableValue + cgst + sgst + igst + deliveryCharge;
  const targetTotal = Number(order?.total ?? Math.round(computedTotal));
  const roundOff = Math.round((targetTotal - computedTotal) * 100) / 100;

  return {
    lines: lineBreakdown,
    isIntraState,
    grossItemsTotal,
    taxableValue,
    totalGst,
    cgst,
    sgst,
    igst,
    discount,
    deliveryCharge,
    roundOff,
    grandTotal: targetTotal,
  };
}

export function getAllowedOrderStatuses(deliveryType = 'Home Delivery') {
  if (deliveryType === 'Store Pickup') {
    return ['COD Pending Confirmation', 'Pending', 'Confirmed', 'Ready for Pickup', 'Collected', 'Cancelled'];
  }
  return ['COD Pending Confirmation', 'Pending', 'Confirmed', 'Packed', 'Out for Delivery', 'Delivered', 'Cancelled'];
}
