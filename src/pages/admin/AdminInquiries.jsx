import React, { useState, useMemo } from 'react';
import { MessageSquare, Phone, Sprout, MessageCircle, AlertTriangle, Search } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Badge } from '../../components/ui/Badge';
import { EmptyState } from '../../components/ui/EmptyState';
import { isUrgentInquiry } from '../../utils/adminTools';

export function AdminInquiries() {
  const { inquiries, updateInquiryStatus } = useApp();
  const [filter, setFilter] = useState('All');
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (inquiries || [])
      .filter((i) => filter === 'All' || i.status === filter)
      .filter((i) => {
        if (!q) return true;
        return [i.id, i.name, i.mobile, i.crop, i.message]
          .filter(Boolean)
          .some((v) => String(v).toLowerCase().includes(q));
      })
      .sort((a, b) => {
        // Float urgent New inquiries to the top automatically
        const aUrg = a.status === 'New' && isUrgentInquiry(`${a.crop} ${a.message}`) ? 1 : 0;
        const bUrg = b.status === 'New' && isUrgentInquiry(`${b.crop} ${b.message}`) ? 1 : 0;
        return bUrg - aUrg;
      });
  }, [inquiries, filter, search]);

  const urgentCount = (inquiries || []).filter(
    (i) => i.status === 'New' && isUrgentInquiry(`${i.crop} ${i.message}`)
  ).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-extrabold text-[#173F2A]">Farmer Inquiries</h1>
            {urgentCount > 0 && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-red-600 text-white text-[11px] font-bold">
                <AlertTriangle className="w-3 h-3" /> {urgentCount} Urgent
              </span>
            )}
          </div>
          <p className="text-xs sm:text-sm text-[#4A5B51]">
            Live messages from Contact Us — urgent pest/blight/bulk queries auto-float to the top
          </p>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-[#6B7D72] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search farmer, crop, issue..."
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-white border border-[#173F2A]/15 text-xs"
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {['All', 'New', 'Contacted', 'Resolved'].map((tab) => {
          const count =
            tab === 'All'
              ? (inquiries || []).length
              : (inquiries || []).filter((i) => i.status === tab).length;
          return (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-colors ${
                filter === tab
                  ? 'bg-[#173F2A] text-white'
                  : 'bg-white border border-[#173F2A]/15 text-[#25332B] hover:bg-[#EEF5F0]'
              }`}
            >
              {tab} ({count})
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={MessageSquare}
          title="No inquiries found"
          description="Customer inquiries submitted via Contact Us will appear here."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filtered.map((inq) => {
            const digits = String(inq.mobile || '').replace(/\D/g, '').slice(-10);
            const urgent = inq.status !== 'Resolved' && isUrgentInquiry(`${inq.crop} ${inq.message}`);
            return (
              <div
                key={inq.id}
                className={`bg-white rounded-2xl p-5 border shadow-card space-y-3 ${
                  urgent ? 'border-red-300 ring-1 ring-red-100' : 'border-[#173F2A]/10'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-[#6B7D72]">{inq.id}</span>
                      {urgent && (
                        <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-red-600 text-white text-[10px] font-extrabold uppercase">
                          Urgent
                        </span>
                      )}
                    </div>
                    <h3 className="text-base font-extrabold text-[#173F2A] mt-0.5">{inq.name}</h3>
                    <div className="flex flex-wrap items-center gap-3 text-xs text-[#4A5B51] mt-0.5">
                      <span className="inline-flex items-center gap-1">
                        <Phone className="w-3.5 h-3.5 text-[#D99B35]" /> {inq.mobile}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Sprout className="w-3.5 h-3.5 text-[#2E754D]" /> {inq.crop}
                      </span>
                    </div>
                  </div>
                  <Badge
                    variant={
                      inq.status === 'Resolved'
                        ? 'green'
                        : inq.status === 'Contacted'
                        ? 'blue'
                        : 'gold'
                    }
                  >
                    {inq.status}
                  </Badge>
                </div>

                <p className="text-sm text-[#25332B] bg-[#F5F3E9]/70 p-3.5 rounded-xl leading-relaxed">
                  {inq.message}
                </p>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#173F2A]/10 text-xs">
                  <div className="flex items-center gap-2">
                    <a
                      href={`tel:${digits}`}
                      onClick={() => {
                        if (inq.status === 'New') updateInquiryStatus(inq.id, 'Contacted');
                      }}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#EEF5F0] text-[#173F2A] font-bold hover:bg-[#D5E6DB]"
                    >
                      <Phone className="w-3.5 h-3.5" /> Call
                    </a>
                    <a
                      href={`https://wa.me/91${digits}?text=${encodeURIComponent(
                        `Namaste ${inq.name}, regarding your query (${inq.id}) for ${inq.crop} — Advik Krushi Kendra`
                      )}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 text-white font-bold hover:bg-emerald-700"
                    >
                      <MessageCircle className="w-3.5 h-3.5" /> WhatsApp
                    </a>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-[11px] text-[#6B7D72] hidden sm:inline">{inq.createdAt}</span>
                    <select
                      value={inq.status}
                      onChange={(e) => updateInquiryStatus(inq.id, e.target.value)}
                      className="px-2.5 py-1.5 rounded-lg border border-[#173F2A]/20 font-bold bg-[#FCFCF8]"
                    >
                      <option value="New">New</option>
                      <option value="Contacted">Contacted</option>
                      <option value="Resolved">Resolved</option>
                    </select>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
