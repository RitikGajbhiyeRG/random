import React, { useState } from 'react';
import { AlertTriangle, PlusCircle, MinusCircle, History } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useLanguage } from '../../context/LanguageContext';
import { Badge } from '../../components/ui/Badge';
import { Modal } from '../../components/ui/Modal';

export function AdminInventory() {
  const { products, inventoryLogs, adjustStock } = useApp();
  const { t, getLocalized } = useLanguage();

  const [filter, setFilter] = useState('all');
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [delta, setDelta] = useState('10');
  const [note, setNote] = useState('New supplier batch');

  const filteredProducts = products.filter((p) => {
    if (filter === 'low') return p.stock > 0 && p.stock <= 10;
    if (filter === 'out') return p.stock === 0;
    return true;
  });

  const handleAdjust = (e) => {
    e.preventDefault();
    if (!selectedProduct) return;
    adjustStock(selectedProduct.id, Number(delta) || 0, note);
    setSelectedProduct(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#173F2A]">{t('adminInventory')}</h1>
          <p className="text-xs sm:text-sm text-[#4A5B51]">
            Monitor stock levels, low-stock alerts, and adjustment history
          </p>
        </div>

        <div className="flex gap-2">
          {[
            { id: 'all', label: `All (${products.length})` },
            { id: 'low', label: `Low Stock (${products.filter((p) => p.stock > 0 && p.stock <= 10).length})` },
            { id: 'out', label: `Out of Stock (${products.filter((p) => p.stock === 0).length})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-colors ${
                filter === tab.id
                  ? 'bg-[#173F2A] text-white'
                  : 'bg-white border border-[#173F2A]/15 text-[#25332B]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Stock Table */}
      <div className="bg-white rounded-2xl border border-[#173F2A]/10 shadow-card overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-[#F5F3E9]/70 text-xs uppercase text-[#6B7D72] border-b border-[#173F2A]/10">
            <tr>
              <th className="px-5 py-3.5">SKU</th>
              <th className="px-5 py-3.5">Product</th>
              <th className="px-5 py-3.5">Available Stock</th>
              <th className="px-5 py-3.5">Alert Status</th>
              <th className="px-5 py-3.5 text-right">Adjust</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#173F2A]/8">
            {filteredProducts.map((p) => (
              <tr key={p.id}>
                <td className="px-5 py-3.5 font-mono text-xs">{p.sku}</td>
                <td className="px-5 py-3.5 font-bold text-[#25332B]">{getLocalized(p.name)}</td>
                <td className="px-5 py-3.5 font-extrabold text-[#173F2A]">{p.stock} units</td>
                <td className="px-5 py-3.5">
                  {p.stock === 0 ? (
                    <Badge variant="red">Out of Stock</Badge>
                  ) : p.stock <= 10 ? (
                    <Badge variant="gold">
                      <AlertTriangle className="w-3 h-3" /> Low Stock
                    </Badge>
                  ) : (
                    <Badge variant="green">Healthy</Badge>
                  )}
                </td>
                <td className="px-5 py-3.5 text-right">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedProduct(p);
                      setDelta('10');
                      setNote('Restock batch');
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#EEF5F0] text-[#173F2A] text-xs font-bold hover:bg-[#D5E6DB]"
                  >
                    <PlusCircle className="w-3.5 h-3.5" />
                    Update Stock
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Inventory History */}
      <div className="bg-white rounded-2xl border border-[#173F2A]/10 p-6 shadow-card">
        <h2 className="text-base font-bold text-[#173F2A] flex items-center gap-2 mb-4">
          <History className="w-4 h-4 text-[#D99B35]" />
          Inventory Adjustment History
        </h2>
        <div className="space-y-2.5">
          {inventoryLogs.slice(0, 10).map((log) => (
            <div
              key={log.id}
              className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-[#FCFCF8] border border-[#173F2A]/10 text-xs"
            >
              <div>
                <p className="font-bold text-[#25332B]">{log.productName}</p>
                <p className="text-[#6B7D72]">
                  {log.type} • {log.note}
                </p>
              </div>
              <div className="text-right">
                <span
                  className={`font-extrabold text-sm ${
                    log.change.startsWith('+') ? 'text-emerald-700' : 'text-red-600'
                  }`}
                >
                  {log.change}
                </span>
                <p className="text-[11px] text-[#6B7D72]">{log.date}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <Modal
        isOpen={Boolean(selectedProduct)}
        onClose={() => setSelectedProduct(null)}
        title="Adjust Stock Level"
        maxWidth="max-w-md"
      >
        {selectedProduct && (
          <form onSubmit={handleAdjust} className="space-y-4">
            <p className="text-sm font-bold text-[#173F2A]">{getLocalized(selectedProduct.name)}</p>
            <p className="text-xs text-[#6B7D72]">Current Stock: {selectedProduct.stock} units</p>
            <div>
              <label className="block text-xs font-bold mb-1">
                Quantity Change (use negative to deduct)
              </label>
              <input
                type="number"
                required
                value={delta}
                onChange={(e) => setDelta(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-[#173F2A]/20 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Reason / Note</label>
              <input
                type="text"
                required
                value={note}
                onChange={(e) => setNote(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-[#173F2A]/20 text-sm"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setSelectedProduct(null)}
                className="px-4 py-2 rounded-xl text-sm font-semibold text-[#4A5B51]"
              >
                {t('cancel')}
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-[#173F2A] text-white text-sm font-bold"
              >
                Save Adjustment
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
