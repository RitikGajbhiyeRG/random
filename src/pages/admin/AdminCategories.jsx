import React, { useState } from 'react';
import { Plus, Pencil, Trash2, Upload } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useLanguage } from '../../context/LanguageContext';
import { Modal } from '../../components/ui/Modal';
import { Badge, getStatusVariant } from '../../components/ui/Badge';
import { ImageWithFallback } from '../../components/ui/ImageWithFallback';

export function AdminCategories() {
  const { categories, addCategory, updateCategory, deleteCategory, confirm } = useApp();
  const { t, getLocalized } = useLanguage();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({
    nameEn: '',
    nameMr: '',
    nameHi: '',
    descriptionEn: '',
    image: '',
    sortOrder: '10',
    status: 'Active',
  });

  const sortedCategories = [...categories].sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99));

  const openAdd = () => {
    setEditingId(null);
    setForm({ nameEn: '', nameMr: '', nameHi: '', descriptionEn: '', image: '', sortOrder: String(categories.length + 1), status: 'Active' });
    setModalOpen(true);
  };

  const openEdit = (cat) => {
    setEditingId(cat.id);
    setForm({
      nameEn: cat.name?.en || '',
      nameMr: cat.name?.mr || '',
      nameHi: cat.name?.hi || '',
      descriptionEn: cat.description?.en || '',
      image: cat.image || '',
      sortOrder: String(cat.sortOrder ?? 99),
      status: cat.status || 'Active',
    });
    setModalOpen(true);
  };

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => setForm((p) => ({ ...p, image: ev.target.result }));
    reader.readAsDataURL(file);
  };

  const handleSave = (e) => {
    e.preventDefault();
    const payload = {
      name: {
        en: form.nameEn.trim(),
        mr: form.nameMr.trim() || form.nameEn.trim(),
        hi: form.nameHi.trim() || form.nameEn.trim(),
      },
      description: {
        en: form.descriptionEn.trim(),
        mr: form.descriptionEn.trim(),
        hi: form.descriptionEn.trim(),
      },
      image: form.image.trim(),
      sortOrder: Number(form.sortOrder) || 99,
      status: form.status,
    };
    if (editingId) updateCategory(editingId, payload);
    else addCategory(payload);
    setModalOpen(false);
  };

  const handleDelete = async (cat) => {
    const ok = await confirm({
      title: 'Delete Category?',
      message: `Remove category "${getLocalized(cat.name)}"?`,
      confirmText: 'Delete',
      danger: true,
    });
    if (ok) deleteCategory(cat.id);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#173F2A]">{t('adminCategories')} ({categories.length})</h1>
          <p className="text-xs sm:text-sm text-[#4A5B51]">
            Organize all agricultural categories, display sort order, images, and visibility
          </p>
        </div>
        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#173F2A] text-white text-sm font-bold hover:bg-[#1F5638]"
        >
          <Plus className="w-4 h-4" />
          Add Category
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-5">
        {sortedCategories.map((cat) => (
          <div
            key={cat.id}
            className="bg-white rounded-2xl border border-[#173F2A]/10 overflow-hidden shadow-card flex flex-col"
          >
            <div className="aspect-[16/9] bg-[#E5ECE0] relative">
              <ImageWithFallback
                src={cat.image}
                alt={getLocalized(cat.name)}
                className="w-full h-full object-cover"
              />
              <span className="absolute top-3 left-3 bg-[#173F2A]/90 text-[#FAE9C6] text-[10px] font-bold px-2 py-0.5 rounded-full">
                Order #{cat.sortOrder ?? '—'}
              </span>
              <div className="absolute top-3 right-3">
                <Badge variant={getStatusVariant(cat.status)}>{cat.status}</Badge>
              </div>
            </div>
            <div className="p-4 flex-1 flex flex-col justify-between">
              <div>
                <h3 className="text-base font-extrabold text-[#173F2A]">{getLocalized(cat.name)}</h3>
                <p className="text-xs text-[#4A5B51] mt-1 line-clamp-2">
                  {getLocalized(cat.description)}
                </p>
              </div>
              <div className="flex items-center justify-end gap-2 mt-3 pt-3 border-t border-[#173F2A]/10">
                <button type="button" onClick={() => openEdit(cat)} className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold text-[#173F2A] hover:bg-[#EEF5F0]">
                  <Pencil className="w-3.5 h-3.5" /> {t('edit')}
                </button>
                <button type="button" onClick={() => handleDelete(cat)} className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold text-red-600 hover:bg-red-50">
                  <Trash2 className="w-3.5 h-3.5" /> {t('delete')}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editingId ? 'Edit Category' : 'Add Category'}>
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold mb-1">Category Name (English) *</label>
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
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">Description</label>
            <textarea rows={2} value={form.descriptionEn} onChange={(e) => setForm({ ...form, descriptionEn: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border border-[#173F2A]/20 text-sm" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold mb-1">Sort Order</label>
              <input type="number" min={1} value={form.sortOrder} onChange={(e) => setForm({ ...form, sortOrder: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border border-[#173F2A]/20 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Status</label>
              <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border border-[#173F2A]/20 text-sm">
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
            <div className="flex items-end">
              <label className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-[#F5F3E9] border border-[#173F2A]/15 text-xs font-bold cursor-pointer hover:bg-[#EAE5D3]">
                <Upload className="w-3.5 h-3.5" /> Upload Image
                <input type="file" accept="image/png,image/jpeg,image/webp" onChange={handleImageUpload} className="hidden" />
              </label>
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">Or Image URL</label>
            <input type="url" value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border border-[#173F2A]/20 text-sm" />
          </div>
          <div className="flex justify-end gap-2 pt-3 border-t border-[#173F2A]/10">
            <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-xl text-sm font-semibold text-[#4A5B51]">{t('cancel')}</button>
            <button type="submit" className="px-5 py-2 rounded-xl bg-[#173F2A] text-white text-sm font-bold">{t('save')}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
