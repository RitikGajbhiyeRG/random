import React, { useState, useMemo, useRef } from 'react';
import { Search, User, Download, Phone, MessageCircle, Award } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useLanguage } from '../../context/LanguageContext';
import { Modal } from '../../components/ui/Modal';
import { Badge, getStatusVariant } from '../../components/ui/Badge';
import { exportToCsv, useTableDragScroll } from '../../utils/adminTools';

export function AdminCustomers() {
  const { customers, khataAccounts, updateCustomerOverride, recordAuditLog, showToast } = useApp();
  const { t } = useLanguage();
  const [search, setSearch] = useState('');
  const [districtFilter, setDistrictFilter] = useState('All');
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const tableRef = useRef(null);
  useTableDragScroll(tableRef);

  const districts = useMemo(() => {
    const unique = Array.from(new Set(customers.map((c) => c.district).filter(Boolean)));
    return ['All', ...unique];
  }, [customers]);

  const topFarmers = useMemo(() => {
    return [...customers].sort((a, b) => (b.totalSpent || 0) - (a.totalSpent || 0)).slice(0, 3);
  }, [customers]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return customers.filter((c) => {
      if (districtFilter !== 'All' && c.district !== districtFilter) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.mobile.includes(q) ||
        c.village.toLowerCase().includes(q) ||
        c.district.toLowerCase().includes(q)
      );
    });
  }, [customers, districtFilter, search]);

  const handleExport = () => {
    exportToCsv(
      'advik-krushi-farmers',
      ['Customer ID', 'Farmer Name', 'Mobile', 'Email', 'Village', 'District', 'Orders Count', 'Lifetime Spend (INR)'],
      filtered.map((c) => [c.id, c.name, c.mobile, c.email, c.village, c.district, c.ordersCount, c.totalSpent])
    );
    recordAuditLog('Exports', 'Farmers CSV', `Exported ${filtered.length} farmer profiles`, 'info');
    showToast('Farmers directory CSV downloaded!', 'success');
  };

  const getKhataBalance = (mobile) => {
    const digits = String(mobile || '').replace(/\D/g, '').slice(-10);
    const match = (khataAccounts || []).find(
      (k) => String(k.mobile || '').replace(/\D/g, '').slice(-10) === digits
    );
    return match?.balance || 0;
  };

  const podiumColors = [
    'bg-[#FDF6E7] border-[#D99B35] text-[#173F2A]',
    'bg-[#F3F5F4] border-[#9BB0A3] text-[#173F2A]',
    'bg-[#F5F3E9] border-[#C9A87C] text-[#173F2A]',
  ];
  const podiumLabels = ['#1 Gold Buyer', '#2 Silver Buyer', '#3 Bronze Buyer'];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#173F2A]">{t('adminCustomers')}</h1>
          <p className="text-xs sm:text-sm text-[#4A5B51]">
            Registered farmers, top-buyer leaderboard, order history & linked Khata balances
          </p>
        </div>

        <button
          type="button"
          onClick={handleExport}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#173F2A] hover:bg-[#1F5638] text-white text-xs font-bold"
        >
          <Download className="w-4 h-4" /> Export CSV
        </button>
      </div>

      {/* Top 3 Farmers Leaderboard Podium */}
      {topFarmers.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {topFarmers.map((farmer, idx) => (
            <button
              key={farmer.id}
              type="button"
              onClick={() => setSelectedCustomer(farmer)}
              className={`text-left rounded-2xl p-4 border-2 shadow-card transition-transform hover:-translate-y-0.5 ${podiumColors[idx]}`}
            >
              <div className="flex items-center justify-between mb-1.5">
                <span className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-wider">
                  <Award className="w-3.5 h-3.5 text-[#D99B35]" />
                  {podiumLabels[idx]}
                </span>
                <span className="text-[11px] font-bold text-[#6B7D72]">{farmer.ordersCount} orders</span>
              </div>
              <p className="text-base font-extrabold truncate">{farmer.name}</p>
              <p className="text-xs text-[#4A5B51]">
                {farmer.village}, {farmer.district}
              </p>
              <p className="text-lg font-extrabold text-[#173F2A] mt-2">
                ₹{farmer.totalSpent.toLocaleString('en-IN')}
              </p>
            </button>
          ))}
        </div>
      )}

      {/* Search + District Pills */}
      <div className="bg-white rounded-2xl p-4 border border-[#173F2A]/10 shadow-card flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {districts.map((dist) => (
            <button
              key={dist}
              type="button"
              onClick={() => setDistrictFilter(dist)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors ${
                districtFilter === dist
                  ? 'bg-[#173F2A] text-white'
                  : 'bg-[#F5F3E9] text-[#25332B] hover:bg-[#EEF5F0]'
              }`}
            >
              {dist}
            </button>
          ))}
        </div>
        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-[#6B7D72] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, mobile, village..."
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#FCFCF8] border border-[#173F2A]/15 text-xs"
          />
        </div>
      </div>

      <div
        ref={tableRef}
        className="bg-white rounded-2xl border border-[#173F2A]/10 shadow-card overflow-x-auto"
      >
        <table className="w-full text-left text-sm min-w-[680px]">
          <thead className="bg-[#F5F3E9]/70 text-xs uppercase text-[#6B7D72] border-b border-[#173F2A]/10">
            <tr>
              <th className="px-4 py-3.5">Farmer</th>
              <th className="px-4 py-3.5">Location</th>
              <th className="px-4 py-3.5">Orders</th>
              <th className="px-4 py-3.5">Total Spend</th>
              <th className="px-4 py-3.5">Account / COD</th>
              <th className="px-4 py-3.5">Khata Due</th>
              <th className="px-4 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#173F2A]/10">
            {filtered.map((cust) => {
              const digits = String(cust.mobile || '').replace(/\D/g, '').slice(-10);
              const due = getKhataBalance(cust.mobile);
              return (
                <tr key={cust.id} className="hover:bg-[#FCFCF8]">
                  <td className="px-4 py-3.5">
                    <p className="font-bold text-[#25332B]">{cust.name}</p>
                    <p className="text-xs text-[#6B7D72]">{cust.mobile}</p>
                  </td>
                  <td className="px-4 py-3.5 text-xs text-[#4A5B51]">
                    {cust.village}, {cust.district}
                  </td>
                  <td className="px-4 py-3.5 font-semibold">{cust.ordersCount}</td>
                  <td className="px-4 py-3.5 font-extrabold text-[#173F2A]">
                    ₹{cust.totalSpent.toLocaleString('en-IN')}
                  </td>
                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <div className="flex flex-col items-start gap-1">
                      <button
                        type="button"
                        onClick={() =>
                          updateCustomerOverride(cust.mobile, {
                            status: cust.accountStatus === 'suspended' ? 'active' : 'suspended',
                          })
                        }
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                          cust.accountStatus === 'suspended'
                            ? 'bg-red-50 text-red-700 border-red-200'
                            : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        }`}
                      >
                        {cust.accountStatus === 'suspended' ? 'Suspended' : 'Active'}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          updateCustomerOverride(cust.mobile, { codEligible: !cust.codEligible })
                        }
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                          cust.codEligible
                            ? 'bg-[#EEF5F0] text-[#173F2A] border-[#ABD0B9]'
                            : 'bg-amber-50 text-amber-800 border-amber-200'
                        }`}
                      >
                        {cust.codEligible ? 'COD Allowed' : 'COD Blocked'}
                      </button>
                    </div>
                  </td>
                  <td className="px-4 py-3.5">
                    {due > 0 ? (
                      <Badge variant="gold">₹{due.toLocaleString('en-IN')}</Badge>
                    ) : (
                      <span className="text-xs text-[#7A8B81]">Clear</span>
                    )}
                  </td>
                  <td className="px-4 py-3.5 text-right space-x-1.5 whitespace-nowrap">
                    <a
                      href={`tel:${digits}`}
                      className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-[#F5F3E9] text-[#173F2A] hover:bg-[#EAE5D3] align-middle"
                      title="Call Farmer"
                    >
                      <Phone className="w-3.5 h-3.5" />
                    </a>
                    <a
                      href={`https://wa.me/91${digits}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 align-middle"
                      title="WhatsApp Farmer"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                    </a>
                    <button
                      type="button"
                      onClick={() => setSelectedCustomer(cust)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#EEF5F0] text-[#173F2A] text-xs font-bold hover:bg-[#D5E6DB]"
                    >
                      <User className="w-3.5 h-3.5" /> 360° View
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <Modal
        isOpen={Boolean(selectedCustomer)}
        onClose={() => setSelectedCustomer(null)}
        title={selectedCustomer?.name || 'Farmer 360° Profile'}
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
                <p className="font-bold text-[#173F2A]">{selectedCustomer.email || '—'}</p>
              </div>
              <div>
                <span className="text-[#6B7D72]">Location:</span>
                <p className="font-bold text-[#173F2A]">
                  {selectedCustomer.village}, {selectedCustomer.district}, {selectedCustomer.state}
                </p>
              </div>
              <div>
                <span className="text-[#6B7D72]">Lifetime Spend / Khata Due:</span>
                <p className="font-extrabold text-[#173F2A]">
                  ₹{selectedCustomer.totalSpent.toLocaleString('en-IN')} / ₹{getKhataBalance(selectedCustomer.mobile).toLocaleString('en-IN')}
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
