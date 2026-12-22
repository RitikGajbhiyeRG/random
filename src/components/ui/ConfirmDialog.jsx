import React from 'react';
import { AlertTriangle } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export function ConfirmDialog() {
  const { confirmState } = useApp();
  if (!confirmState) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-[#0B1F15]/50">
      <div className="w-full max-w-md bg-[#FCFCF8] rounded-2xl shadow-2xl border border-[#173F2A]/10 p-6">
        <div className="flex items-start gap-3.5">
          <div
            className={`p-2.5 rounded-xl shrink-0 ${
              confirmState.danger ? 'bg-red-50 text-red-600' : 'bg-amber-50 text-amber-600'
            }`}
          >
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-base font-bold text-[#25332B]">{confirmState.title}</h4>
            <p className="text-sm text-[#4A5B51] mt-1 leading-relaxed">{confirmState.message}</p>
          </div>
        </div>
        <div className="flex items-center justify-end gap-2.5 mt-6">
          <button
            type="button"
            onClick={confirmState.onCancel}
            className="px-4 py-2 rounded-xl text-sm font-semibold text-[#4A5B51] hover:bg-[#F5F3E9] transition-colors"
          >
            {confirmState.cancelText}
          </button>
          <button
            type="button"
            onClick={confirmState.onConfirm}
            className={`px-4 py-2 rounded-xl text-sm font-semibold text-white transition-colors ${
              confirmState.danger
                ? 'bg-red-600 hover:bg-red-700'
                : 'bg-[#173F2A] hover:bg-[#1F5638]'
            }`}
          >
            {confirmState.confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}
