import React, { useState, useMemo } from 'react';
import { Search, User } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useLanguage } from '../../context/LanguageContext';
import { Modal } from '../../components/ui/Modal';
import { Badge, getStatusVariant } from '../../components/ui/Badge';

export function AdminCustomers() {
  const { customers } = useApp();
  const { t } = useLanguage();
  const [search, setSearch] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return customers;
    return customers.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.mobile.includes(q) ||
        c.village.toLowerCase().includes(q) ||
        c.district.toLowerCase().includes(q)
    );
  }, [customers, search]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#173F2A]">{t('adminCustomers')}</h1>
          <p className="text-xs sm:text-sm text-[#4A5B51]">
            Registered farmer profiles, contact details, and lifetime spending
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-[#6B7D72] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, mobile, village..."
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-white border border-[#173F2A]/15 text-sm"
          />
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-[#173F2A]/10 shadow-card overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-[#F5F3E9]/70 text-xs uppercase text-[#6B7D72] border-b border-[#173F2A]/10">
            <tr>
              <th className="px-5 py-3.5">Customer</th>
              <th className="px-5 py-3.5">Location</th>
              <th className="px-5 py-3.5">Orders</th>
              <th className="px-5 py-3.5">Total Spending</th>
              <th className="px-5 py-3.5 text-right">Profile</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#173F2A]/8">
            {filtered.map((cust) => (
              <tr key={cust.id} className="hover:bg-[#FCFCF8]">
                <td className="px-5 py-3.5">
                  <p className="font-bold text-[#25332B]">{cust.name}</p>
                  <p className="text-xs text-[#6B7D72]">{cust.mobile}</p>
                </td>
                <td className="px-5 py-3.5 text-xs text-[#4A5B51]">
                  {cust.village}, {cust.district}
                </td>
                <td className="px-5 py-3.5 font-semibold">{cust.ordersCount}</td>
                <td className="px-5 py-3.5 font-extrabold text-[#173F2A]">
                  ₹{cust.totalSpent.toLocaleString('en-IN')}
                </td>
                <td className="px-5 py-3.5 text-right">
                  <button
                    type="button"
                    onClick={() => setSelectedCustomer(cust)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#EEF5F0] text-[#173F2A] text-xs font-bold hover:bg-[#D5E6DB]"
                  >
                    <User className="w-3.5 h-3.5" /> View
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal
        isOpen={Boolean(selectedCustomer)}
        onClose={() => setSelectedCustomer(null)}
        title={selectedCustomer?.name || 'Customer Profile'}
      >
        {selectedCustomer && (
          <div className="space-y-5 text-sm">
            <div className="bg-[#F5F3E9]/70 rounded-xl p-4 grid grid-cols-2 gap-3 text-xs">
              <div>
                <span className="text-[#6B7D72]">Mobile:</span>
                <p className="font-bold text-[#173F2A]">{selectedCustomer.mobile}</p>
              </div>
              <div>
                <span className="text-[#6B7D72]">Email:</span>
                <p className="font-bold text-[#173F2A]">{selectedCustomer.email}</p>
              </div>
              <div>
                <span className="text-[#6B7D72]">Location:</span>
                <p className="font-bold text-[#173F2A]">
                  {selectedCustomer.village}, {selectedCustomer.district}, {selectedCustomer.state}
                </p>
              </div>
              <div>
                <span className="text-[#6B7D72]">Lifetime Spend:</span>
                <p className="font-extrabold text-[#173F2A]">
                  ₹{selectedCustomer.totalSpent.toLocaleString('en-IN')}
                </p>
              </div>
            </div>

            <div>
              <h4 className="text-xs font-bold uppercase text-[#6B7D72] mb-2">Order History</h4>
              <div className="space-y-2">
                {selectedCustomer.orders.map((o) => (
                  <div key={o.id} className="flex items-center justify-between p-3 rounded-xl border border-[#173F2A]/10">
                    <div>
                      <p className="font-mono font-bold text-[#173F2A]">{o.id}</p>
                      <p className="text-xs text-[#6B7D72]">
                        {new Date(o.createdAt).toLocaleDateString('en-IN')}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-bold">₹{o.total.toLocaleString('en-IN')}</span>
                      <Badge variant={getStatusVariant(o.orderStatus)}>{o.orderStatus}</Badge>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
