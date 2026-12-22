import React, { useState } from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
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
    status: 'Active',
  });

  const openAdd = () => {
    setEditingId(null);
    setForm({ nameEn: '', nameMr: '', nameHi: '', descriptionEn: '', image: '', status: 'Active' });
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
      status: cat.status || 'Active',
    });
    setModalOpen(true);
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
      image:
        form.image.trim() ||
        'https://images.unsplash.com/photo-1523348837708-15d4a09cfac2?auto=format&fit=crop&w=900&q=80',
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
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#173F2A]">{t('adminCategories')}</h1>
          <p className="text-xs sm:text-sm text-[#4A5B51]">Organize store categories and visibility</p>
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

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {categories.map((cat) => (
          <div
            key={cat.id}
            className="bg-white rounded-2xl border border-[#173F2A]/10 overflow-hidden shadow-card flex flex-col"
          >
            <div className="aspect-[16/9] bg-[#F5F3E9] relative">
              <ImageWithFallback
                src={cat.image}
                alt={getLocalized(cat.name)}
                className="w-full h-full object-cover"
              />
              <div className="absolute top-3 right-3">
                <Badge variant={getStatusVariant(cat.status)}>{cat.status}</Badge>
              </div>
            </div>
            <div className="p-5 flex-1 flex flex-col justify-between">
              <div>
                <h3 className="text-lg font-extrabold text-[#173F2A]">{getLocalized(cat.name)}</h3>
                <p className="text-xs text-[#4A5B51] mt-1.5 line-clamp-2">
                  {getLocalized(cat.description)}
                </p>
              </div>
              <div className="flex items-center justify-end gap-2 mt-4 pt-3 border-t border-[#173F2A]/10">
                <button
                  type="button"
                  onClick={() => openEdit(cat)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold text-[#173F2A] hover:bg-[#EEF5F0]"
                >
                  <Pencil className="w-3.5 h-3.5" /> {t('edit')}
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(cat)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold text-red-600 hover:bg-red-50"
                >
                  <Trash2 className="w-3.5 h-3.5" /> {t('delete')}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? 'Edit Category' : 'Add Category'}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold mb-1">Category Name (English) *</label>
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
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">Description</label>
            <textarea
              rows={2}
              value={form.descriptionEn}
              onChange={(e) => setForm({ ...form, descriptionEn: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-[#173F2A]/20 text-sm"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold mb-1">Image URL</label>
              <input
                type="url"
                value={form.image}
                onChange={(e) => setForm({ ...form, image: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-[#173F2A]/20 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Status</label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-[#173F2A]/20 text-sm"
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-3 border-t border-[#173F2A]/10">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 rounded-xl text-sm font-semibold text-[#4A5B51]"
            >
              {t('cancel')}
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-[#173F2A] text-white text-sm font-bold"
            >
              {t('save')}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
