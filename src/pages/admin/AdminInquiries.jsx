import React, { useState } from 'react';
import { MessageSquare, Phone, Sprout } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Badge } from '../../components/ui/Badge';
import { EmptyState } from '../../components/ui/EmptyState';

export function AdminInquiries() {
  const { inquiries, updateInquiryStatus } = useApp();
  const [filter, setFilter] = useState('All');

  const filtered = inquiries.filter((i) => filter === 'All' || i.status === filter);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#173F2A]">Farmer Inquiries</h1>
          <p className="text-xs sm:text-sm text-[#4A5B51]">
            Messages submitted from the Contact Us page
          </p>
        </div>

        <div className="flex gap-2">
          {['All', 'New', 'Contacted', 'Resolved'].map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold ${
                filter === tab
                  ? 'bg-[#173F2A] text-white'
                  : 'bg-white border border-[#173F2A]/15 text-[#25332B]'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={MessageSquare}
          title="No inquiries found"
          description="Customer inquiries submitted via Contact Us will appear here."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filtered.map((inq) => (
            <div
              key={inq.id}
              className="bg-white rounded-2xl p-5 border border-[#173F2A]/10 shadow-card space-y-3"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="font-mono text-xs font-bold text-[#6B7D72]">{inq.id}</span>
                  <h3 className="text-base font-extrabold text-[#173F2A]">{inq.name}</h3>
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

              <div className="flex items-center justify-between pt-2 border-t border-[#173F2A]/10 text-xs">
                <span className="text-[#6B7D72]">{inq.createdAt}</span>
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
          ))}
        </div>
      )}
    </div>
  );
}
