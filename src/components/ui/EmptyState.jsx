import React from 'react';
import { Sprout } from 'lucide-react';

export function EmptyState({ icon: Icon = Sprout, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-16 px-6 bg-[#F5F3E9]/50 rounded-2xl border border-dashed border-[#173F2A]/20">
      <div className="w-14 h-14 rounded-2xl bg-[#EEF5F0] text-[#173F2A] flex items-center justify-center mb-4">
        <Icon className="w-7 h-7" />
      </div>
      <h3 className="text-lg font-bold text-[#173F2A]">{title}</h3>
      {description && <p className="text-sm text-[#4A5B51] max-w-md mt-1.5">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
