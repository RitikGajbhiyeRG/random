import React, { useState, useMemo } from 'react';
import { Plus, Search, Pencil, Trash2, Upload, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useLanguage } from '../../context/LanguageContext';
import { Modal } from '../../components/ui/Modal';
import { Badge } from '../../components/ui/Badge';
import { ImageWithFallback } from '../../components/ui/ImageWithFallback';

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
};

export function AdminProducts() {
  const { products, categories, addProduct, updateProduct, deleteProduct, confirm } = useApp();
  const { t, getLocalized } = useLanguage();

  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [imageUrlInput, setImageUrlInput] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (catFilter !== 'all' && p.categoryId !== catFilter) return false;
      if (q) {
        const name = getLocalized(p.name).toLowerCase();
        return name.includes(q) || p.sku.toLowerCase().includes(q) || p.brand.toLowerCase().includes(q);
      }
      return true;
    });
  }, [products, search, catFilter, getLocalized]);

  const openAdd = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setImageUrlInput('');
    setModalOpen(true);
  };

  const openEdit = (p) => {
    setEditingId(p.id);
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
    });
    setModalOpen(true);
  };

  const handleFileUpload = (e) => {
    const files = Array.from(e.target.files || []);
    files.forEach((file) => {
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

  const handleSave = (e) => {
    e.preventDefault();
    const cat = categories.find((c) => c.id === form.categoryId);
    const payload = {
      name: {
        en: form.nameEn.trim(),
        mr: form.nameMr.trim() || form.nameEn.trim(),
        hi: form.nameHi.trim() || form.nameEn.trim(),
      },
      brand: form.brand.trim(),
      sku: form.sku.trim() || `AKK-${Date.now().toString().slice(-4)}`,
      categoryId: form.categoryId,
      categorySlug: cat?.slug || 'fertilizers',
      mrp: Number(form.mrp) || 0,
      price: Number(form.price) || 0,
      stock: Number(form.stock) || 0,
      available: form.available && Number(form.stock) > 0,
      featured: true,
      bestSeller: false,
      season: 'All Season',
      description: form.description.trim(),
      usage: form.usage.trim(),
      images:
        form.images.length > 0
          ? form.images
          : ['https://images.unsplash.com/photo-1625246333195-78d9c38ad449?auto=format&fit=crop&w=900&q=80'],
      specs: { Brand: form.brand.trim() },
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

  const calcDiscount =
    Number(form.mrp) > 0 && Number(form.price) > 0
      ? Math.round(((Number(form.mrp) - Number(form.price)) / Number(form.mrp)) * 100)
      : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#173F2A]">{t('adminProducts')}</h1>
          <p className="text-xs sm:text-sm text-[#4A5B51]">
            Manage agricultural catalog, pricing, SKUs, and product images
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
        <div className="relative flex-1 min-w-[220px]">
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
          className="px-3.5 py-2 rounded-xl border border-[#173F2A]/15 text-sm font-semibold bg-[#FCFCF8]"
        >
          <option value="all">{t('allCategories')}</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {getLocalized(c.name)}
            </option>
          ))}
        </select>
      </div>

      {/* Products Table */}
      <div className="bg-white rounded-2xl border border-[#173F2A]/10 shadow-card overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-[#F5F3E9]/70 text-xs uppercase text-[#6B7D72] border-b border-[#173F2A]/10">
            <tr>
              <th className="px-5 py-3.5">Product</th>
              <th className="px-5 py-3.5">SKU</th>
              <th className="px-5 py-3.5">MRP / Price</th>
              <th className="px-5 py-3.5">Stock</th>
              <th className="px-5 py-3.5">Status</th>
              <th className="px-5 py-3.5 text-right">{t('actions')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#173F2A]/8">
            {filtered.map((p) => (
              <tr key={p.id} className="hover:bg-[#FCFCF8]">
                <td className="px-5 py-3.5">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-xl overflow-hidden bg-[#F5F3E9] shrink-0">
                      <ImageWithFallback src={p.images?.[0]} alt={getLocalized(p.name)} className="w-full h-full object-cover" />
                    </div>
                    <div>
                      <p className="font-bold text-[#25332B]">{getLocalized(p.name)}</p>
                      <p className="text-xs text-[#6B7D72]">{p.brand}</p>
                    </div>
                  </div>
                </td>
                <td className="px-5 py-3.5 font-mono text-xs">{p.sku}</td>
                <td className="px-5 py-3.5">
                  <span className="font-bold text-[#173F2A]">₹{p.price}</span>
                  <span className="text-xs text-[#6B7D72] line-through ml-1.5">₹{p.mrp}</span>
                </td>
                <td className="px-5 py-3.5 font-semibold">{p.stock}</td>
                <td className="px-5 py-3.5">
                  <Badge variant={p.available && p.stock > 0 ? 'green' : 'red'}>
                    {p.available && p.stock > 0 ? 'Available' : 'Out of Stock'}
                  </Badge>
                </td>
                <td className="px-5 py-3.5 text-right space-x-2">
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
            ))}
          </tbody>
        </table>
      </div>

      {/* Add / Edit Product Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? 'Edit Product' : 'Add New Product'}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold mb-1">Product Name (English) *</label>
              <input
                required
                type="text"
                value={form.nameEn}
                onChange={(e) => setForm({ ...form, nameEn: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-[#173F2A]/20 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Name (Marathi)</label>
              <input
                type="text"
                value={form.nameMr}
                onChange={(e) => setForm({ ...form, nameMr: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-[#173F2A]/20 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Name (Hindi)</label>
              <input
                type="text"
                value={form.nameHi}
                onChange={(e) => setForm({ ...form, nameHi: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-[#173F2A]/20 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Brand *</label>
              <input
                required
                type="text"
                value={form.brand}
                onChange={(e) => setForm({ ...form, brand: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-[#173F2A]/20 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">SKU</label>
              <input
                type="text"
                value={form.sku}
                onChange={(e) => setForm({ ...form, sku: e.target.value })}
                placeholder="AKK-FRT-009"
                className="w-full px-3.5 py-2 rounded-xl border border-[#173F2A]/20 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Category *</label>
              <select
                value={form.categoryId}
                onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-[#173F2A]/20 text-sm"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {getLocalized(c.name)}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Stock Quantity *</label>
              <input
                required
                type="number"
                min={0}
                value={form.stock}
                onChange={(e) => setForm({ ...form, stock: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-[#173F2A]/20 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">MRP (₹) *</label>
              <input
                required
                type="number"
                min={1}
                value={form.mrp}
                onChange={(e) => setForm({ ...form, mrp: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-[#173F2A]/20 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">
                Selling Price (₹) * {calcDiscount > 0 && <span className="text-emerald-700">({calcDiscount}% off)</span>}
              </label>
              <input
                required
                type="number"
                min={1}
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-[#173F2A]/20 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold mb-1">Description</label>
            <textarea
              rows={2}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-[#173F2A]/20 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold mb-1">Usage & Dosage</label>
            <textarea
              rows={2}
              value={form.usage}
              onChange={(e) => setForm({ ...form, usage: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-[#173F2A]/20 text-sm"
            />
          </div>

          {/* Multi-Image Upload Preview */}
          <div className="space-y-2">
            <label className="block text-xs font-bold">Product Images (Upload or URL)</label>
            <div className="flex flex-wrap gap-2">
              <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#F5F3E9] border border-[#173F2A]/15 text-xs font-bold cursor-pointer hover:bg-[#EAE5D3]">
                <Upload className="w-4 h-4" />
                Upload Image
                <input type="file" accept="image/*" multiple onChange={handleFileUpload} className="hidden" />
              </label>
              <input
                type="url"
                value={imageUrlInput}
                onChange={(e) => setImageUrlInput(e.target.value)}
                placeholder="Or paste image URL..."
                className="flex-1 px-3 py-1.5 rounded-xl border border-[#173F2A]/15 text-xs"
              />
              <button
                type="button"
                onClick={handleAddImageUrl}
                className="px-3 py-1.5 rounded-xl bg-[#173F2A] text-white text-xs font-bold"
              >
                Add
              </button>
            </div>
            {form.images.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-2">
                {form.images.map((img, i) => (
                  <div key={i} className="relative w-16 h-16 rounded-xl overflow-hidden border border-[#173F2A]/15">
                    <img src={img} alt="preview" className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() =>
                        setForm((prev) => ({ ...prev, images: prev.images.filter((_, idx) => idx !== i) }))
                      }
                      className="absolute top-0.5 right-0.5 p-0.5 rounded-full bg-black/70 text-white"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#173F2A]/10">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 rounded-xl text-sm font-semibold text-[#4A5B51] hover:bg-[#F5F3E9]"
            >
              {t('cancel')}
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-[#173F2A] text-white text-sm font-bold hover:bg-[#1F5638]"
            >
              {t('save')}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
