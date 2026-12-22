import React, { useState, useMemo } from 'react';
import { Plus, Search, Pencil, Trash2, Upload, X, ShieldCheck, FileBadge2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useLanguage } from '../../context/LanguageContext';
import { Modal } from '../../components/ui/Modal';
import { Badge, getStatusVariant } from '../../components/ui/Badge';
import { ImageWithFallback } from '../../components/ui/ImageWithFallback';
import { getProductVariants } from '../../utils/complianceAndTax';

const EMPTY_VARIANT = { id: '', label: '1 kg', sku: '', mrp: '', price: '', gstPercent: '5', stock: '10' };

const EMPTY_FORM = {
  nameEn: '',
  nameMr: '',
  nameHi: '',
  brand: '',
  sku: '',
  categoryId: 'cat-fertilizers',
  mrp: '',
  price: '',
  stock: '',
  available: true,
  description: '',
  usage: '',
  images: [],
  variants: [{ ...EMPTY_VARIANT }],
  manufacturer: '',
  licenseNo: '',
  batchNo: '',
  expiryDate: '2028-12-31',
  hsnCode: '3105',
  legalWarning: 'Store in a cool, dry place. Use strictly as per manufacturer label instructions.',
  complianceStatus: 'draft',
};

const COMPLIANCE_LABELS = {
  draft: 'Draft',
  pending: 'Pending Review',
  approved: 'Approved',
  restricted: 'Restricted',
};

export function AdminProducts() {
  const { products, categories, addProduct, updateProduct, deleteProduct, approveProductCompliance, confirm } = useApp();
  const { t, getLocalized } = useLanguage();

  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('all');
  const [compFilter, setCompFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [imageUrlInput, setImageUrlInput] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (catFilter !== 'all' && p.categoryId !== catFilter) return false;
      const cStatus = (p.complianceStatus || p.compliance?.status || 'approved').toLowerCase();
      if (compFilter !== 'all' && cStatus !== compFilter) return false;
      if (q) {
        const name = getLocalized(p.name).toLowerCase();
        return name.includes(q) || p.sku.toLowerCase().includes(q) || p.brand.toLowerCase().includes(q);
      }
      return true;
    });
  }, [products, search, catFilter, compFilter, getLocalized]);

  const openAdd = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, variants: [{ ...EMPTY_VARIANT }] });
    setImageUrlInput('');
    setModalOpen(true);
  };

  const openEdit = (p) => {
    setEditingId(p.id);
    const comp = p.compliance || {};
    const vars = getProductVariants(p).map((v) => ({
      id: v.id,
      label: v.label,
      sku: v.sku,
      mrp: String(v.mrp),
      price: String(v.price),
      gstPercent: String(v.gstPercent),
      stock: String(v.stock),
    }));
    setForm({
      nameEn: p.name?.en || p.name || '',
      nameMr: p.name?.mr || '',
      nameHi: p.name?.hi || '',
      brand: p.brand || '',
      sku: p.sku || '',
      categoryId: p.categoryId || 'cat-fertilizers',
      mrp: String(p.mrp),
      price: String(p.price),
      stock: String(p.stock),
      available: p.available,
      description: p.description || '',
      usage: p.usage || '',
      images: p.images || [],
      variants: vars.length ? vars : [{ ...EMPTY_VARIANT }],
      manufacturer: comp.manufacturer || p.brand || '',
      licenseNo: comp.licenseNo || '',
      batchNo: comp.batchNo || '',
      expiryDate: comp.expiryDate || '',
      hsnCode: comp.hsnCode || p.hsnCode || '3105',
      legalWarning: comp.legalWarning || '',
      complianceStatus: p.complianceStatus || comp.status || 'approved',
    });
    setModalOpen(true);
  };

  const handleFileUpload = (e) => {
    const files = Array.from(e.target.files || []);
    files.forEach((file) => {
      if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        setForm((prev) => ({ ...prev, images: [...prev.images, ev.target.result] }));
      };
      reader.readAsDataURL(file);
    });
  };

  const handleAddImageUrl = () => {
    if (!imageUrlInput.trim()) return;
    setForm((prev) => ({ ...prev, images: [...prev.images, imageUrlInput.trim()] }));
    setImageUrlInput('');
  };

  const updateVariantField = (idx, field, val) => {
    setForm((prev) => ({
      ...prev,
      variants: prev.variants.map((v, i) => (i === idx ? { ...v, [field]: val } : v)),
    }));
  };

  const handleSave = (e) => {
    e.preventDefault();
    const cat = categories.find((c) => c.id === form.categoryId);
    const cleanedVariants = form.variants
      .filter((v) => v.label.trim())
      .map((v, idx) => ({
        id: v.id || `var-${Date.now()}-${idx}`,
        label: v.label.trim(),
        sku: v.sku.trim() || `${form.sku.trim() || `AKK-${Date.now().toString().slice(-4)}`}-V${idx + 1}`,
        mrp: Number(v.mrp) || Number(form.mrp) || 0,
        price: Number(v.price) || Number(form.price) || 0,
        gstPercent: Number(v.gstPercent ?? 5),
        stock: Number(v.stock) || 0,
      }));
    const primaryVar = cleanedVariants[0] || {
      id: `var-${Date.now()}-0`,
      label: 'Standard Pack',
      sku: form.sku.trim() || `AKK-${Date.now().toString().slice(-4)}`,
      mrp: Number(form.mrp) || 0,
      price: Number(form.price) || 0,
      gstPercent: 5,
      stock: Number(form.stock) || 0,
    };
    const totalStock = cleanedVariants.reduce((s, v) => s + v.stock, 0);

    const payload = {
      name: {
        en: form.nameEn.trim(),
        mr: form.nameMr.trim() || form.nameEn.trim(),
        hi: form.nameHi.trim() || form.nameEn.trim(),
      },
      brand: form.brand.trim(),
      sku: primaryVar.sku,
      categoryId: form.categoryId,
      categorySlug: cat?.slug || 'fertilizers',
      mrp: primaryVar.mrp,
      price: primaryVar.price,
      gstPercent: primaryVar.gstPercent,
      hsnCode: form.hsnCode.trim() || '3105',
      stock: primaryVar.stock,
      available: form.available && totalStock > 0,
      featured: true,
      bestSeller: false,
      season: 'All Season',
      description: form.description.trim(),
      usage: form.usage.trim(),
      images: form.images.length > 0 ? form.images : [],
      variants: cleanedVariants.length ? cleanedVariants : [primaryVar],
      complianceStatus: form.complianceStatus,
      compliance: {
        manufacturer: form.manufacturer.trim() || form.brand.trim(),
        licenseNo: form.licenseNo.trim() || 'PENDING',
        batchNo: form.batchNo.trim() || 'TBD',
        expiryDate: form.expiryDate.trim() || 'TBD',
        hsnCode: form.hsnCode.trim() || '3105',
        legalWarning: form.legalWarning.trim(),
        translationReviewed: form.complianceStatus === 'approved',
        status: form.complianceStatus,
      },
      specs: { Brand: form.brand.trim(), 'HSN Code': form.hsnCode.trim() || '3105' },
    };

    if (editingId) {
      updateProduct(editingId, payload);
    } else {
      addProduct(payload);
    }
    setModalOpen(false);
  };

  const handleDelete = async (p) => {
    const ok = await confirm({
      title: 'Delete Product?',
      message: `Are you sure you want to delete "${getLocalized(p.name)}"?`,
      confirmText: 'Delete',
      danger: true,
    });
    if (ok) deleteProduct(p.id);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#173F2A]">{t('adminProducts')}</h1>
          <p className="text-xs sm:text-sm text-[#4A5B51]">
            Manage multi-variant pack sizes, pricing, GST %, and agricultural compliance gate
          </p>
        </div>
        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#173F2A] hover:bg-[#1F5638] text-white text-sm font-bold"
        >
          <Plus className="w-4 h-4" />
          Add Product
        </button>
      </div>

      {/* Search & Filter Bar */}
      <div className="bg-white rounded-2xl p-4 border border-[#173F2A]/10 flex flex-wrap items-center gap-3 shadow-card">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 text-[#6B7D72] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by product name, SKU, or brand..."
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-[#F5F3E9]/70 text-sm focus:outline-none"
          />
        </div>
        <select
          value={catFilter}
          onChange={(e) => setCatFilter(e.target.value)}
          className="px-3 py-2 rounded-xl border border-[#173F2A]/15 text-xs font-semibold bg-[#FCFCF8]"
        >
          <option value="all">{t('allCategories')}</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{getLocalized(c.name)}</option>
          ))}
        </select>
        <select
          value={compFilter}
          onChange={(e) => setCompFilter(e.target.value)}
          className="px-3 py-2 rounded-xl border border-[#173F2A]/15 text-xs font-semibold bg-[#FCFCF8]"
        >
          <option value="all">All Compliance States</option>
          <option value="approved">Approved (Live)</option>
          <option value="pending">Pending Review</option>
          <option value="draft">Draft (Hidden)</option>
          <option value="restricted">Restricted (Hidden)</option>
        </select>
      </div>

      {/* Products Table */}
      <div className="bg-white rounded-2xl border border-[#173F2A]/10 shadow-card overflow-x-auto">
        <table className="w-full text-left text-sm min-w-[780px]">
          <thead className="bg-[#F5F3E9]/70 text-xs uppercase text-[#6B7D72] border-b border-[#173F2A]/10">
            <tr>
              <th className="px-4 py-3.5">Product</th>
              <th className="px-4 py-3.5">Variants</th>
              <th className="px-4 py-3.5">Base Price</th>
              <th className="px-4 py-3.5">Compliance</th>
              <th className="px-4 py-3.5">Stock</th>
              <th className="px-4 py-3.5 text-right">{t('actions')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#173F2A]/10">
            {filtered.map((p) => {
              const vars = getProductVariants(p);
              const cStatus = (p.complianceStatus || p.compliance?.status || 'approved').toLowerCase();
              const cLabel = COMPLIANCE_LABELS[cStatus] || 'Approved';
              return (
                <tr key={p.id} className="hover:bg-[#FCFCF8]">
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 rounded-xl overflow-hidden bg-[#E5ECE0] shrink-0">
                        <ImageWithFallback src={p.images?.[0]} alt={getLocalized(p.name)} className="w-full h-full object-cover" />
                      </div>
                      <div>
                        <p className="font-bold text-[#25332B]">{getLocalized(p.name)}</p>
                        <p className="text-xs text-[#6B7D72]">{p.brand} • HSN {p.hsnCode || '3105'}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3.5 text-xs font-semibold text-[#173F2A]">
                    {vars.length} {vars.length === 1 ? 'pack' : 'packs'}
                    <p className="text-[10px] text-[#6B7D72] truncate max-w-[140px]">
                      {vars.map((v) => v.label).join(', ')}
                    </p>
                  </td>
                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <span className="font-bold text-[#173F2A]">₹{p.price}</span>
                    <span className="text-xs text-[#6B7D72] line-through ml-1.5">₹{p.mrp}</span>
                  </td>
                  <td className="px-4 py-3.5">
                    <Badge variant={getStatusVariant(cLabel)}>{cLabel}</Badge>
                  </td>
                  <td className="px-4 py-3.5 font-semibold">{p.stock}</td>
                  <td className="px-4 py-3.5 text-right whitespace-nowrap space-x-1.5">
                    {cStatus !== 'approved' && (
                      <button
                        type="button"
                        onClick={() => approveProductCompliance(p.id, 'approved')}
                        title="Approve Live on Storefront"
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700"
                      >
                        <ShieldCheck className="w-3.5 h-3.5" /> Approve
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => openEdit(p)}
                      className="p-2 rounded-lg text-[#173F2A] hover:bg-[#EEF5F0]"
                      aria-label="Edit"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(p)}
                      className="p-2 rounded-lg text-red-600 hover:bg-red-50"
                      aria-label="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Add / Edit Product Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? 'Edit Product, Variants & Compliance' : 'Add New Product (Starts as Draft)'}
      >
        <form onSubmit={handleSave} className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold mb-1">Product Name (English) *</label>
              <input required type="text" value={form.nameEn} onChange={(e) => setForm({ ...form, nameEn: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border border-[#173F2A]/20 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Name (Marathi)</label>
              <input type="text" value={form.nameMr} onChange={(e) => setForm({ ...form, nameMr: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border border-[#173F2A]/20 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Name (Hindi)</label>
              <input type="text" value={form.nameHi} onChange={(e) => setForm({ ...form, nameHi: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border border-[#173F2A]/20 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Brand *</label>
              <input required type="text" value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border border-[#173F2A]/20 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Category *</label>
              <select value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border border-[#173F2A]/20 text-sm">
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{getLocalized(c.name)}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Pack-Size Variants Builder */}
          <div className="rounded-2xl bg-[#EEF5F0]/70 border border-[#173F2A]/15 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#173F2A]">Pack-Size Variants</h3>
              <button
                type="button"
                onClick={() => setForm((prev) => ({ ...prev, variants: [...prev.variants, { ...EMPTY_VARIANT, id: '', label: '', sku: '' }] }))}
                className="text-xs font-bold text-[#173F2A] underline"
              >
                + Add Variant
              </button>
            </div>
            {form.variants.map((v, idx) => (
              <div key={idx} className="grid grid-cols-2 sm:grid-cols-6 gap-2 items-end bg-white p-2.5 rounded-xl border border-[#173F2A]/10">
                <div>
                  <label className="block text-[10px] font-bold text-[#6B7D72]">Pack</label>
                  <input type="text" required placeholder="500 ml" value={v.label} onChange={(e) => updateVariantField(idx, 'label', e.target.value)} className="w-full px-2 py-1.5 rounded-lg border text-xs" />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-[#6B7D72]">SKU</label>
                  <input type="text" placeholder="AUTO" value={v.sku} onChange={(e) => updateVariantField(idx, 'sku', e.target.value)} className="w-full px-2 py-1.5 rounded-lg border text-xs font-mono" />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-[#6B7D72]">MRP ₹</label>
                  <input type="number" required value={v.mrp} onChange={(e) => updateVariantField(idx, 'mrp', e.target.value)} className="w-full px-2 py-1.5 rounded-lg border text-xs" />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-[#6B7D72]">Price ₹</label>
                  <input type="number" required value={v.price} onChange={(e) => updateVariantField(idx, 'price', e.target.value)} className="w-full px-2 py-1.5 rounded-lg border text-xs" />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-[#6B7D72]">GST %</label>
                  <input type="number" min={0} max={28} value={v.gstPercent} onChange={(e) => updateVariantField(idx, 'gstPercent', e.target.value)} className="w-full px-2 py-1.5 rounded-lg border text-xs" />
                </div>
                <div className="flex gap-1 items-end">
                  <div className="flex-1">
                    <label className="block text-[10px] font-bold text-[#6B7D72]">Stock</label>
                    <input type="number" min={0} required value={v.stock} onChange={(e) => updateVariantField(idx, 'stock', e.target.value)} className="w-full px-2 py-1.5 rounded-lg border text-xs" />
                  </div>
                  {form.variants.length > 1 && (
                    <button
                      type="button"
                      onClick={() => setForm((prev) => ({ ...prev, variants: prev.variants.filter((_, i) => i !== idx) }))}
                      className="p-1.5 rounded-lg text-red-600 hover:bg-red-50"
                      title="Remove variant"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Compliance Governance Fields */}
          <div className="rounded-2xl bg-[#FDF8EB] border border-[#D99B35]/30 p-4 space-y-3">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#926015] flex items-center gap-1.5">
              <FileBadge2 className="w-4 h-4" /> Agricultural Compliance & Approval Gate
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-bold mb-1">Compliance Status</label>
                <select value={form.complianceStatus} onChange={(e) => setForm({ ...form, complianceStatus: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-[#D99B35]/40 bg-white text-xs font-bold">
                  <option value="draft">Draft (Hidden from Store)</option>
                  <option value="pending">Pending Review (Hidden)</option>
                  <option value="approved">Approved (Live on Store)</option>
                  <option value="restricted">Restricted (Hidden)</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-bold mb-1">Manufacturer</label>
                <input type="text" value={form.manufacturer} onChange={(e) => setForm({ ...form, manufacturer: e.target.value })} className="w-full px-3 py-2 rounded-xl border bg-white text-xs" />
              </div>
              <div>
                <label className="block text-[11px] font-bold mb-1">HSN Code</label>
                <input type="text" value={form.hsnCode} onChange={(e) => setForm({ ...form, hsnCode: e.target.value })} className="w-full px-3 py-2 rounded-xl border bg-white text-xs font-mono" />
              </div>
              <div>
                <label className="block text-[11px] font-bold mb-1">License / CIB&RC No.</label>
                <input type="text" value={form.licenseNo} onChange={(e) => setForm({ ...form, licenseNo: e.target.value })} className="w-full px-3 py-2 rounded-xl border bg-white text-xs font-mono" />
              </div>
              <div>
                <label className="block text-[11px] font-bold mb-1">Batch No.</label>
                <input type="text" value={form.batchNo} onChange={(e) => setForm({ ...form, batchNo: e.target.value })} className="w-full px-3 py-2 rounded-xl border bg-white text-xs font-mono" />
              </div>
              <div>
                <label className="block text-[11px] font-bold mb-1">Expiry Date</label>
                <input type="text" value={form.expiryDate} onChange={(e) => setForm({ ...form, expiryDate: e.target.value })} className="w-full px-3 py-2 rounded-xl border bg-white text-xs" />
              </div>
            </div>
            <div>
              <label className="block text-[11px] font-bold mb-1">Legal / Safety Warnings</label>
              <textarea rows={2} value={form.legalWarning} onChange={(e) => setForm({ ...form, legalWarning: e.target.value })} className="w-full px-3 py-2 rounded-xl border bg-white text-xs" />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-bold mb-1">Description</label>
              <textarea rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border border-[#173F2A]/20 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Official Label Usage</label>
              <textarea rows={2} value={form.usage} onChange={(e) => setForm({ ...form, usage: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border border-[#173F2A]/20 text-sm" />
            </div>
          </div>

          {/* Multi-Image Upload Preview */}
          <div className="space-y-2">
            <label className="block text-xs font-bold">Product Images (PNG/JPEG/WebP Upload or URL)</label>
            <div className="flex flex-wrap gap-2">
              <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#F5F3E9] border border-[#173F2A]/15 text-xs font-bold cursor-pointer hover:bg-[#EAE5D3]">
                <Upload className="w-4 h-4" />
                Upload Image
                <input type="file" accept="image/png,image/jpeg,image/webp" multiple onChange={handleFileUpload} className="hidden" />
              </label>
              <input type="url" value={imageUrlInput} onChange={(e) => setImageUrlInput(e.target.value)} placeholder="Or paste image URL..." className="flex-1 px-3 py-1.5 rounded-xl border border-[#173F2A]/15 text-xs" />
              <button type="button" onClick={handleAddImageUrl} className="px-3 py-1.5 rounded-xl bg-[#173F2A] text-white text-xs font-bold">Add</button>
            </div>
            {form.images.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-2">
                {form.images.map((img, i) => (
                  <div key={i} className="relative w-16 h-16 rounded-xl overflow-hidden border border-[#173F2A]/15">
                    <img src={img} alt="preview" className="w-full h-full object-cover" />
                    <button type="button" onClick={() => setForm((prev) => ({ ...prev, images: prev.images.filter((_, idx) => idx !== i) }))} className="absolute top-0.5 right-0.5 p-0.5 rounded-full bg-black/70 text-white">
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#173F2A]/10">
            <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-xl text-sm font-semibold text-[#4A5B51] hover:bg-[#F5F3E9]">
              {t('cancel')}
            </button>
            <button type="submit" className="px-5 py-2 rounded-xl bg-[#173F2A] text-white text-sm font-bold hover:bg-[#1F5638]">
              {t('save')}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
