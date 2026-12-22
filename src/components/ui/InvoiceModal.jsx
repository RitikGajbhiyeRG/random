import React from 'react';
import { Printer, Sprout } from 'lucide-react';
import { Modal } from './Modal';
import { useApp } from '../../context/AppContext';
import { computeOrderTaxBreakdown } from '../../utils/complianceAndTax';

export function InvoiceModal({ order, onClose }) {
  const { settings } = useApp();
  if (!order) return null;

  const breakdown = computeOrderTaxBreakdown(
    order,
    settings.storeState || 'Maharashtra',
    Number(settings.gstRate) || 5
  );
  const isCancelled = order.orderStatus === 'Cancelled';
  const invoiceNumber = order.invoiceNo || `INV-${String(order.id || '').replace(/\D/g, '').slice(-5) || '001'}`;

  return (
    <Modal isOpen={Boolean(order)} onClose={onClose} title={`GST Tax Invoice — ${invoiceNumber}`}>
      <div className="space-y-5 text-sm text-[#25332B]">
        {isCancelled && (
          <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-2 text-xs font-extrabold text-red-800 uppercase tracking-wider text-center">
            Cancelled Order • {order.paymentStatus === 'Refund Initiated' ? 'Refund / Credit Note Pending' : 'Void Invoice'}
          </div>
        )}

        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#173F2A]/15 pb-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#173F2A] text-[#D99B35] flex items-center justify-center shrink-0">
              <Sprout className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-[#173F2A]">{settings.shopName}</h3>
              <p className="text-xs text-[#4A5B51] max-w-xs">{settings.address}</p>
              <p className="text-xs text-[#6B7D72] mt-0.5">
                Ph: Pravin Nanhore ({settings.phone}) • GSTIN: <span className="font-mono font-semibold text-[#173F2A]">{settings.gstin || '27AABCA1234F1Z5'}</span>
              </p>
            </div>
          </div>

          <div className="text-right text-xs">
            <p className="font-bold text-[#173F2A]">TAX INVOICE ({breakdown.isIntraState ? 'INTRA-STATE' : 'INTER-STATE'})</p>
            <p className="font-mono font-bold text-[#173F2A] mt-0.5">{invoiceNumber}</p>
            <p className="font-mono text-[#6B7D72]">Order: {order.id}</p>
            <p className="text-[#6B7D72]">
              Date: {new Date(order.createdAt).toLocaleDateString('en-IN')}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-[#F4EDE0] rounded-xl p-4 text-xs">
          <div>
            <p className="font-bold text-[#6B7D72] uppercase">Billed & Delivered To</p>
            <p className="font-bold text-[#173F2A] mt-0.5">{order.customerName}</p>
            <p>{order.address}, {order.village}</p>
            <p>{order.district}, {order.state || settings.storeState} - {order.pinCode}</p>
            <p className="mt-0.5">Mobile: {order.mobile}</p>
          </div>
          <div className="sm:text-right">
            <p className="font-bold text-[#6B7D72] uppercase">Payment & Fulfillment</p>
            <p className="font-semibold mt-0.5">{order.paymentMethod} • {order.paymentStatus}</p>
            <p>{order.deliveryType}{order.pickupRef ? ` (Ref: ${order.pickupRef})` : ''}</p>
            <p className="font-mono text-[11px] text-[#6B7D72]">{order.transactionId}</p>
            <p className="text-[11px] text-[#4A5B51] mt-0.5">Place of Supply: {order.state || settings.storeState}</p>
          </div>
        </div>

        <div className="overflow-x-auto -mx-1 px-1">
          <table className="w-full min-w-[440px] text-left text-xs border border-[#173F2A]/15 rounded-xl overflow-hidden">
            <thead className="bg-[#E2EFE4] text-[#173F2A] font-bold">
              <tr>
                <th className="p-2.5">Item / Pack</th>
                <th className="p-2.5 text-center">HSN</th>
                <th className="p-2.5 text-center">Qty</th>
                <th className="p-2.5 text-right">Rate</th>
                <th className="p-2.5 text-right">GST%</th>
                <th className="p-2.5 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#173F2A]/10 bg-white">
              {breakdown.lines.map((item, idx) => (
                <tr key={idx}>
                  <td className="p-2.5">
                    <span className="font-medium block">{item.name}</span>
                    {item.packLabel && (
                      <span className="text-[10px] text-[#6B7D72]">{item.packLabel}</span>
                    )}
                  </td>
                  <td className="p-2.5 text-center font-mono text-[11px]">{item.hsnCode}</td>
                  <td className="p-2.5 text-center">{item.quantity}</td>
                  <td className="p-2.5 text-right whitespace-nowrap tabular-nums">₹{item.price.toLocaleString('en-IN')}</td>
                  <td className="p-2.5 text-right whitespace-nowrap tabular-nums">{item.gstPercent}%</td>
                  <td className="p-2.5 text-right font-bold whitespace-nowrap tabular-nums">
                    ₹{item.lineGross.toLocaleString('en-IN')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="space-y-1.5 text-xs border-t border-[#173F2A]/15 pt-3 max-w-xs ml-auto">
          <div className="flex justify-between">
            <span className="text-[#6B7D72]">Taxable Value</span>
            <span className="tabular-nums">₹{breakdown.taxableValue.toLocaleString('en-IN')}</span>
          </div>
          {breakdown.isIntraState ? (
            <>
              <div className="flex justify-between">
                <span className="text-[#6B7D72]">CGST</span>
                <span className="tabular-nums">₹{breakdown.cgst.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#6B7D72]">SGST</span>
                <span className="tabular-nums">₹{breakdown.sgst.toLocaleString('en-IN')}</span>
              </div>
            </>
          ) : (
            <div className="flex justify-between">
              <span className="text-[#6B7D72]">IGST</span>
              <span className="tabular-nums">₹{breakdown.igst.toLocaleString('en-IN')}</span>
            </div>
          )}
          {breakdown.discount > 0 && (
            <div className="flex justify-between text-emerald-700 font-semibold">
              <span>Coupon Discount</span>
              <span className="tabular-nums">-₹{breakdown.discount.toLocaleString('en-IN')}</span>
            </div>
          )}
          <div className="flex justify-between">
            <span className="text-[#6B7D72]">Delivery Charge</span>
            <span className="tabular-nums">
              {breakdown.deliveryCharge === 0 ? '₹0 (FREE)' : `₹${breakdown.deliveryCharge.toLocaleString('en-IN')}`}
            </span>
          </div>
          {Math.abs(breakdown.roundOff) > 0 && (
            <div className="flex justify-between text-[#6B7D72]">
              <span>Round Off</span>
              <span className="tabular-nums">
                {breakdown.roundOff > 0 ? `+₹${breakdown.roundOff}` : `-₹${Math.abs(breakdown.roundOff)}`}
              </span>
            </div>
          )}
          <div className="flex justify-between text-sm font-extrabold text-[#173F2A] pt-2 border-t border-[#173F2A]/15">
            <span>Grand Total</span>
            <span className="tabular-nums">₹{breakdown.grandTotal.toLocaleString('en-IN')}</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[#173F2A]/10">
          <span className="text-[11px] text-[#6B7D72]">
            Computer-generated GST tax invoice • Genuine Agri Inputs Guarantee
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
