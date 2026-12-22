import React, { useState, useMemo, useRef } from 'react';
import { History, Download, Search } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Badge } from '../../components/ui/Badge';
import { EmptyState } from '../../components/ui/EmptyState';
import { exportToCsv, useTableDragScroll } from '../../utils/adminTools';

const MODULES = ['All', 'Auth', 'Orders', 'Delivery', 'Inventory', 'Payments', 'Soil Tests', 'Inquiries', 'Settings', 'Exports'];

export function AdminAuditLogs() {
  const { auditLogs, showToast } = useApp();
  const [moduleFilter, setModuleFilter] = useState('All');
  const [search, setSearch] = useState('');
  const tableRef = useRef(null);
  useTableDragScroll(tableRef);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (auditLogs || []).filter((log) => {
      if (moduleFilter !== 'All' && log.module !== moduleFilter) return false;
      if (!q) return true;
      return [log.actor, log.module, log.action, log.details, log.timestamp]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q));
    });
  }, [auditLogs, moduleFilter, search]);

  const handleExport = () => {
    exportToCsv(
      'advik-krushi-audit-logs',
      ['Timestamp', 'Actor', 'Module', 'Action', 'Details', 'Severity'],
      filtered.map((l) => [l.timestamp, l.actor, l.module, l.action, l.details, l.severity])
    );
    showToast('Audit log CSV downloaded!', 'success');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#173F2A]">Activity & Audit Logs</h1>
          <p className="text-xs sm:text-sm text-[#4A5B51]">
            Tracks every order change, stock update, refund, inquiry, export, and setting save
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

      {/* Filters */}
      <div className="bg-white rounded-2xl p-4 border border-[#173F2A]/10 shadow-card space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5">
            {MODULES.map((mod) => (
              <button
                key={mod}
                type="button"
                onClick={() => setModuleFilter(mod)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors ${
                  moduleFilter === mod
                    ? 'bg-[#173F2A] text-white'
                    : 'bg-[#F5F3E9] text-[#25332B] hover:bg-[#EEF5F0]'
                }`}
              >
                {mod}
              </button>
            ))}
          </div>
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-[#6B7D72] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search actor, order, product..."
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#FCFCF8] border border-[#173F2A]/15 text-xs"
            />
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={History}
          title="No matching activity"
          description="Try clearing your search or switching module filter."
        />
      ) : (
        <div
          ref={tableRef}
          className="bg-white rounded-2xl border border-[#173F2A]/10 shadow-card overflow-x-auto"
        >
          <table className="w-full text-left text-xs sm:text-sm min-w-[680px]">
            <thead className="bg-[#F5F3E9]/70 text-[11px] uppercase text-[#6B7D72] border-b border-[#173F2A]/10">
              <tr>
                <th className="px-4 py-3">Time</th>
                <th className="px-4 py-3">Actor</th>
                <th className="px-4 py-3">Module</th>
                <th className="px-4 py-3">Action</th>
                <th className="px-4 py-3">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#173F2A]/10">
              {filtered.map((log) => (
                <tr key={log.id} className="hover:bg-[#FCFCF8]">
                  <td className="px-4 py-3 font-mono text-[11px] text-[#6B7D72] whitespace-nowrap">
                    {log.timestamp}
                  </td>
                  <td className="px-4 py-3 font-semibold text-[#173F2A] whitespace-nowrap">
                    {log.actor}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <Badge variant="forest">{log.module}</Badge>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <Badge
                      variant={
                        log.severity === 'warning'
                          ? 'gold'
                          : log.severity === 'success'
                          ? 'green'
                          : 'blue'
                      }
                    >
                      {log.action}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-[#25332B]">{log.details}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
