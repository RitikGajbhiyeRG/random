import React from 'react';

const VARIANTS = {
  green: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  gold: 'bg-amber-50 text-amber-800 border-amber-200',
  red: 'bg-red-50 text-red-700 border-red-200',
  blue: 'bg-sky-50 text-sky-800 border-sky-200',
  forest: 'bg-[#EEF5F0] text-[#173F2A] border-[#ABD0B9]',
  neutral: 'bg-stone-100 text-stone-700 border-stone-200',
};

export function Badge({ children, variant = 'neutral', className = '' }) {
  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
        VARIANTS[variant] || VARIANTS.neutral
      } ${className}`}
    >
      {children}
    </span>
  );
}

export function getStatusVariant(status) {
  switch (status) {
    case 'Delivered':
    case 'Paid':
    case 'Active':
    case 'Completed':
      return 'green';
    case 'Confirmed':
    case 'Processing':
    case 'Shipped':
      return 'blue';
    case 'Pending':
    case 'Low Stock':
    case 'Refund Initiated':
      return 'gold';
    case 'Cancelled':
    case 'Out of Stock':
    case 'Inactive':
    case 'Failed':
      return 'red';
    default:
      return 'neutral';
  }
}
