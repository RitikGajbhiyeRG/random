import React, { useState, useMemo } from 'react';
import { FlaskConical, Phone, MessageCircle, Download, Search } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Badge } from '../../components/ui/Badge';
import { EmptyState } from '../../components/ui/EmptyState';
import { exportToCsv } from '../../utils/adminTools';

const STATUSES = ['Scheduled', 'Sample Collected', 'Lab Testing', 'Report Ready'];

export function AdminSoilTests() {
  const { soilBookings, updateSoilBookingStatus, recordAuditLog, showToast } = useApp();
  const [filter, setFilter] = useState('All');
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (soilBookings || []).filter((b) => {
      if (filter !== 'All' && b.status !== filter) return false;
      if (!q) return true;
      return [b.id, b.farmerName, b.mobile, b.village, b.crop]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q));
    });
  }, [soilBookings, filter, search]);

  const handleExport = () => {
    exportToCsv(
      'advik-krushi-soil-tests',
      ['Booking ID', 'Farmer', 'Mobile', 'Village', 'Crop', 'Acres', 'Preferred Date', 'Status'],
      filtered.map((b) => [
        b.id,
        b.farmerName,
        b.mobile,
        b.village,
        b.crop,
        b.acres,
        b.preferredDate,
        b.status,
      ])
    );
    recordAuditLog('Exports', 'Soil Tests CSV', `Exported ${filtered.length} soil test records`, 'info');
    showToast('Soil tests CSV downloaded!', 'success');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#173F2A]">Soil Testing Desk</h1>
          <p className="text-xs sm:text-sm text-[#4A5B51]">
            Manage bookings submitted from Krushi Doctor and track lab report status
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

      {/* Filters & Search */}
      <div className="bg-white rounded-2xl p-4 border border-[#173F2A]/10 shadow-card flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {['All', ...STATUSES].map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setFilter(s)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors ${
                filter === s
                  ? 'bg-[#173F2A] text-white'
                  : 'bg-[#F5F3E9] text-[#25332B] hover:bg-[#EEF5F0]'
              }`}
            >
              {s}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-[#6B7D72] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search farmer, village, crop..."
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#FCFCF8] border border-[#173F2A]/15 text-xs"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={FlaskConical}
          title="No soil test bookings"
          description="Soil testing slots booked from Krushi Doctor appear here."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((b) => {
            const digits = String(b.mobile || '').replace(/\D/g, '').slice(-10);
            return (
              <div
                key={b.id}
                className="bg-white rounded-2xl p-5 border border-[#173F2A]/10 shadow-card space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="font-mono text-[11px] font-bold text-[#6B7D72]">{b.id}</span>
                    <h3 className="text-base font-extrabold text-[#173F2A]">{b.farmerName}</h3>
                    <p className="text-xs text-[#4A5B51] mt-0.5">
                      {b.village} • {b.crop} {b.acres ? `(${b.acres} acres)` : ''}
                    </p>
                  </div>
                  <Badge
                    variant={
                      b.status === 'Report Ready'
                        ? 'green'
                        : b.status === 'Lab Testing'
                        ? 'blue'
                        : 'gold'
                    }
                  >
                    {b.status}
                  </Badge>
                </div>

                <div className="text-xs text-[#4A5B51] bg-[#F5F3E9]/70 rounded-xl px-3.5 py-2.5 flex flex-wrap justify-between gap-2">
                  <span>Preferred Date: <strong>{b.preferredDate || 'Flexible'}</strong></span>
                  <span>Mobile: <strong>{b.mobile}</strong></span>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#173F2A]/10">
                  <div className="flex items-center gap-2">
                    <a
                      href={`tel:${digits}`}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#EEF5F0] text-[#173F2A] text-xs font-bold hover:bg-[#D5E6DB]"
                    >
                      <Phone className="w-3.5 h-3.5" /> Call
                    </a>
                    <a
                      href={`https://wa.me/91${digits}?text=${encodeURIComponent(
                        `Namaste ${b.farmerName}, update on your Soil Test booking (${b.id}): current status is ${b.status}. — Advik Krushi Kendra`
                      )}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700"
                    >
                      <MessageCircle className="w-3.5 h-3.5" /> WhatsApp
                    </a>
                  </div>

                  <select
                    value={b.status}
                    onChange={(e) => updateSoilBookingStatus(b.id, e.target.value)}
                    className="px-2.5 py-1.5 rounded-lg border border-[#173F2A]/20 text-xs font-bold bg-[#FCFCF8]"
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
