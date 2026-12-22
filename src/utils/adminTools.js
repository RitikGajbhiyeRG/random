import { useEffect } from 'react';

// Safe UTF-8 BOM CSV exporter (Excel displays Marathi / Hindi properly)
export function exportToCsv(filename, headers, rows) {
  const escapeCell = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;
  const csvBody = [
    headers.map(escapeCell).join(','),
    ...rows.map((r) => r.map(escapeCell).join(',')),
  ].join('\n');

  const blob = new Blob([`\uFEFF${csvBody}`], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const stamp = new Date().toISOString().slice(0, 10);
  link.href = url;
  link.download = `${filename}-${stamp}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

// Convert integer INR amount into Indian numbering words (Lakh / Crore)
export function rupeesInWords(amount) {
  const num = Math.round(Number(amount) || 0);
  if (num === 0) return 'Zero Rupees Only';

  const ones = [
    '', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine',
    'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen',
    'Seventeen', 'Eighteen', 'Nineteen',
  ];
  const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

  const twoDigits = (n) =>
    n < 20 ? ones[n] : `${tens[Math.floor(n / 10)]}${n % 10 ? ` ${ones[n % 10]}` : ''}`;
  const threeDigits = (n) => {
    const h = Math.floor(n / 100);
    const rem = n % 100;
    return `${h ? `${ones[h]} Hundred${rem ? ' ' : ''}` : ''}${rem ? twoDigits(rem) : ''}`;
  };

  let rem = num;
  const parts = [];
  const crore = Math.floor(rem / 10000000);
  rem %= 10000000;
  const lakh = Math.floor(rem / 100000);
  rem %= 100000;
  const thousand = Math.floor(rem / 1000);
  rem %= 1000;

  if (crore) parts.push(`${twoDigits(crore)} Crore`);
  if (lakh) parts.push(`${twoDigits(lakh)} Lakh`);
  if (thousand) parts.push(`${twoDigits(thousand)} Thousand`);
  if (rem) parts.push(threeDigits(rem));

  return `${parts.join(' ')} Rupees Only`;
}

// Detect urgent agri/callback keywords in farmer inquiries
const URGENT_KEYWORDS = [
  'sos', 'urgent', 'emergency', 'immediately', 'asap',
  'blight', 'wilt', 'attack', 'pest', 'outbreak', 'karpa', 'ali',
  'failing', 'dying', 'bulk', 'truck', 'fpo', 'refund', 'damaged',
];

export function isUrgentInquiry(text) {
  const lower = String(text || '').toLowerCase();
  return URGENT_KEYWORDS.some((kw) => lower.includes(kw));
}

// 1-Click Printable HTML/PDF Operations Report (opens clean print tab)
export function openOperationsReport({ settings, orders, products, customers, soilBookings, khataAccounts, inquiries }) {
  const reportId = `AKK-REP-${String(Date.now()).slice(-6)}`;
  const validOrders = orders.filter((o) => o.orderStatus !== 'Cancelled');
  const totalRevenue = validOrders.reduce((s, o) => s + (o.total || 0), 0);
  const pendingOrders = orders.filter((o) => o.orderStatus === 'Pending').length;
  const codPending = orders
    .filter((o) => o.paymentStatus !== 'Paid' && o.orderStatus !== 'Cancelled')
    .reduce((s, o) => s + (o.total || 0), 0);
  const lowStock = products.filter((p) => p.stock <= 10);
  const totalKhataDue = (khataAccounts || []).reduce((s, k) => s + (k.balance || 0), 0);

  const byCat = {};
  validOrders.forEach((o) => {
    (o.items || []).forEach((item) => {
      const prod = products.find((p) => p.id === item.productId);
      const cat = prod?.categorySlug || 'other';
      byCat[cat] = (byCat[cat] || 0) + (item.price || 0) * (item.quantity || 1);
    });
  });

  const catRows = Object.entries(byCat)
    .map(
      ([cat, amt]) =>
        `<tr><td style="text-transform:capitalize">${cat}</td><td style="text-align:right;font-weight:700">₹${amt.toLocaleString('en-IN')}</td></tr>`
    )
    .join('') || '<tr><td colspan="2">No sales yet</td></tr>';

  const lowRows = lowStock
    .map(
      (p) =>
        `<tr><td>${p.sku}</td><td>${p.name?.en || ''}</td><td style="text-align:right;color:${p.stock === 0 ? '#b91c1c' : '#b45309'};font-weight:700">${p.stock} left</td></tr>`
    )
    .join('') || '<tr><td colspan="3">All SKUs have healthy stock</td></tr>';

  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>${settings.shopName} — Operations Report (${reportId})</title>
<style>
  body{font-family:system-ui,-apple-system,Segoe UI,sans-serif;background:#f5f3e9;color:#1c241e;margin:0;padding:24px;}
  .sheet{max-width:860px;margin:0 auto;background:#fff;border-radius:16px;padding:32px;border:1px solid #d7e2da;box-shadow:0 8px 30px rgba(23,63,42,.08);}
  .top{display:flex;justify-content:space-between;align-items:flex-start;border-bottom:2px solid #173f2a;padding-bottom:16px;margin-bottom:24px;}
  h1{margin:0;font-size:22px;color:#173f2a;}
  .muted{font-size:12px;color:#5c6b62;margin-top:4px;}
  .badge{background:#eef5f0;color:#173f2a;font-family:monospace;font-weight:700;padding:6px 10px;border-radius:8px;font-size:12px;}
  .grid{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-bottom:24px;}
  .kpi{background:#fcfcf8;border:1px solid #e2e8e4;border-radius:12px;padding:14px;}
  .kpi .lbl{font-size:11px;text-transform:uppercase;letter-spacing:.06em;color:#6b7d72;font-weight:700;}
  .kpi .val{font-size:20px;font-weight:800;color:#173f2a;margin-top:4px;}
  h2{font-size:14px;color:#173f2a;margin:20px 0 8px;text-transform:uppercase;letter-spacing:.06em;}
  table{width:100%;border-collapse:collapse;font-size:13px;}
  th,td{padding:8px 10px;border-bottom:1px solid #ecefe9;text-align:left;}
  th{background:#f5f3e9;font-size:11px;text-transform:uppercase;color:#6b7d72;}
  .words{margin-top:16px;font-size:12px;color:#4a5b51;background:#eef5f0;padding:10px 14px;border-radius:10px;}
  .actions{margin-top:20px;display:flex;gap:10px;justify-content:flex-end;}
  button{background:#173f2a;color:#fff;border:none;border-radius:8px;padding:10px 16px;font-weight:700;cursor:pointer;}
  @media print{body{background:#fff;padding:0}.sheet{box-shadow:none;border:none}.actions{display:none}}
</style>
</head>
<body>
  <div class="sheet">
    <div class="top">
      <div>
        <h1>${settings.shopName}</h1>
        <div class="muted">${settings.address} • ${settings.phone}</div>
        <div class="muted">Generated on ${new Date().toLocaleString('en-IN')}</div>
      </div>
      <div class="badge">${reportId}</div>
    </div>

    <div class="grid">
      <div class="kpi"><div class="lbl">Total Revenue</div><div class="val">₹${totalRevenue.toLocaleString('en-IN')}</div></div>
      <div class="kpi"><div class="lbl">Orders / Pending</div><div class="val">${orders.length} / ${pendingOrders}</div></div>
      <div class="kpi"><div class="lbl">COD / Unpaid</div><div class="val">₹${codPending.toLocaleString('en-IN')}</div></div>
      <div class="kpi"><div class="lbl">Farmers Served</div><div class="val">${customers.length}</div></div>
      <div class="kpi"><div class="lbl">Khata Receivables</div><div class="val">₹${totalKhataDue.toLocaleString('en-IN')}</div></div>
      <div class="kpi"><div class="lbl">Soil Tests / Inquiries</div><div class="val">${(soilBookings || []).length} / ${(inquiries || []).length}</div></div>
    </div>

    <div class="words"><strong>Revenue in Words:</strong> ${rupeesInWords(totalRevenue)}</div>

    <h2>Sales by Category</h2>
    <table><thead><tr><th>Category</th><th style="text-align:right">Sales Amount</th></tr></thead><tbody>${catRows}</tbody></table>

    <h2>Low & Out-of-Stock Alert SKUs (≤ 10)</h2>
    <table><thead><tr><th>SKU</th><th>Product</th><th style="text-align:right">Stock</th></tr></thead><tbody>${lowRows}</tbody></table>

    <div class="actions"><button onclick="window.print()">Print / Save as PDF</button></div>
  </div>
</body>
</html>`;

  const win = window.open('', '_blank', 'width=960,height=780');
  if (win) {
    win.document.open();
    win.document.write(html);
    win.document.close();
  }
  return reportId;
}

// Click-and-drag horizontal panning hook for wide admin data tables
export function useTableDragScroll(ref) {
  useEffect(() => {
    const el = ref?.current;
    if (!el) return undefined;

    let isDown = false;
    let startX = 0;
    let scrollLeft = 0;
    let moved = false;

    const onMouseDown = (e) => {
      if (e.button !== 0) return;
      if (e.target.closest('input, textarea, select, button, a')) return;
      isDown = true;
      moved = false;
      startX = e.pageX - el.offsetLeft;
      scrollLeft = el.scrollLeft;
    };
    const onMouseMove = (e) => {
      if (!isDown) return;
      const x = e.pageX - el.offsetLeft;
      const walk = x - startX;
      if (Math.abs(walk) > 4) moved = true;
      if (moved) {
        e.preventDefault();
        el.scrollLeft = scrollLeft - walk;
      }
    };
    const onMouseUp = () => {
      if (moved) {
        const suppress = (ev) => {
          ev.preventDefault();
          ev.stopPropagation();
        };
        el.addEventListener('click', suppress, { capture: true, once: true });
        setTimeout(() => el.removeEventListener('click', suppress, { capture: true }), 120);
      }
      isDown = false;
    };
    const onWheel = (e) => {
      if (e.shiftKey && el.scrollWidth > el.clientWidth) {
        e.preventDefault();
        el.scrollLeft += e.deltaY;
      }
    };

    el.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
    el.addEventListener('wheel', onWheel, { passive: false });

    return () => {
      el.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
      el.removeEventListener('wheel', onWheel);
    };
  }, [ref]);
}
