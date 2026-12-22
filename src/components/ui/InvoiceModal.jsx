import React from 'react';
import { Printer, Sprout } from 'lucide-react';
import { Modal } from './Modal';
import { useApp } from '../../context/AppContext';

export function InvoiceModal({ order, onClose }) {
  const { settings } = useApp();
  if (!order) return null;

  const gstRate = Number(settings.gstRate) || 5;
  const taxableValue = Math.round((order.total / (1 + gstRate / 100)) * 100) / 100;
  const totalGst = Math.round((order.total - taxableValue) * 100) / 100;
  const halfGst = Math.round((totalGst / 2) * 100) / 100;

  return (
    <Modal isOpen={Boolean(order)} onClose={onClose} title={`Tax Invoice — ${order.id}`}>
      <div className="space-y-6 text-sm text-[#25332B]">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#173F2A]/15 pb-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#173F2A] text-[#D99B35] flex items-center justify-center shrink-0">
              <Sprout className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-[#173F2A]">{settings.shopName}</h3>
              <p className="text-xs text-[#4A5B51] max-w-xs">{settings.address}</p>
              <p className="text-xs text-[#6B7D72] mt-0.5">
                Ph: Pravin Nanhore ({settings.phone}) • Demo GSTIN: 27AABCA1234F1Z5
              </p>
            </div>
          </div>

          <div className="text-right text-xs">
            <p className="font-bold text-[#173F2A]">TAX INVOICE (DEMO)</p>
            <p className="font-mono mt-0.5">{order.id}</p>
            <p className="text-[#6B7D72]">
              Date: {new Date(order.createdAt).toLocaleDateString('en-IN')}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-[#F5F3E9]/70 rounded-xl p-4 text-xs">
          <div>
            <p className="font-bold text-[#6B7D72] uppercase">Billed To</p>
            <p className="font-bold text-[#173F2A] mt-0.5">{order.customerName}</p>
            <p>{order.address}, {order.village}</p>
            <p>{order.district}, {order.state} - {order.pinCode}</p>
            <p className="mt-0.5">Mobile: {order.mobile}</p>
          </div>
          <div className="sm:text-right">
            <p className="font-bold text-[#6B7D72] uppercase">Payment Info</p>
            <p className="font-semibold mt-0.5">{order.paymentMethod}</p>
            <p>Status: {order.paymentStatus}</p>
            <p className="font-mono text-[11px] text-[#6B7D72]">{order.transactionId}</p>
          </div>
        </div>

        <div className="overflow-x-auto -mx-1 px-1">
          <table className="w-full min-w-[300px] text-left text-xs border border-[#173F2A]/15 rounded-xl overflow-hidden">
            <thead className="bg-[#EEF5F0] text-[#173F2A] font-bold">
              <tr>
                <th className="p-2.5">Item</th>
                <th className="p-2.5 text-center">Qty</th>
                <th className="p-2.5 text-right">Rate</th>
                <th className="p-2.5 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#173F2A]/10">
              {order.items.map((item, idx) => (
                <tr key={idx}>
                  <td className="p-2.5 font-medium">{item.name}</td>
                  <td className="p-2.5 text-center">{item.quantity}</td>
                  <td className="p-2.5 text-right whitespace-nowrap">₹{item.price.toLocaleString('en-IN')}</td>
                  <td className="p-2.5 text-right font-bold whitespace-nowrap">
                    ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="space-y-1.5 text-xs border-t border-[#173F2A]/15 pt-3 max-w-xs ml-auto">
          <div className="flex justify-between">
            <span className="text-[#6B7D72]">Taxable Value</span>
            <span>₹{taxableValue.toLocaleString('en-IN')}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#6B7D72]">CGST ({gstRate / 2}%)</span>
            <span>₹{halfGst.toLocaleString('en-IN')}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#6B7D72]">SGST ({gstRate / 2}%)</span>
            <span>₹{halfGst.toLocaleString('en-IN')}</span>
          </div>
          {order.discount > 0 && (
            <div className="flex justify-between text-emerald-700">
              <span>Discount</span>
              <span>-₹{order.discount.toLocaleString('en-IN')}</span>
            </div>
          )}
          <div className="flex justify-between text-sm font-extrabold text-[#173F2A] pt-2 border-t border-[#173F2A]/15">
            <span>Invoice Total</span>
            <span>₹{order.total.toLocaleString('en-IN')}</span>
          </div>
        </div>

        <div className="flex items-center justify-between pt-3 border-t border-[#173F2A]/10">
          <span className="text-[11px] text-[#6B7D72]">
            Computer-generated demo GST invoice • Genuine Agri Inputs Guarantee
          </span>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#173F2A] text-white text-xs font-bold hover:bg-[#1F5638]"
          >
            <Printer className="w-4 h-4" />
            Print / Save PDF
          </button>
        </div>
      </div>
    </Modal>
  );
}
