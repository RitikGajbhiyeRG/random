import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Package,
  CheckCircle2,
  Truck,
  Store,
  XCircle,
  ChevronDown,
  ChevronUp,
  FileText,
  User,
  MessageCircle,
  RotateCcw,
  KeyRound,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useLanguage } from '../../context/LanguageContext';
import { Badge, getStatusVariant } from '../../components/ui/Badge';
import { EmptyState } from '../../components/ui/EmptyState';
import { ImageWithFallback } from '../../components/ui/ImageWithFallback';
import { InvoiceModal } from '../../components/ui/InvoiceModal';
import { Modal } from '../../components/ui/Modal';

const DELIVERY_STEPS = ['Placed', 'Confirmed', 'Packed', 'Out for Delivery', 'Delivered'];
const PICKUP_STEPS = ['Placed', 'Confirmed', 'Ready for Pickup', 'Collected'];

const CANCEL_REASONS = [
  'Ordered wrong pack size / product',
  'Found better local availability',
  'Crop schedule / spraying postponed',
  'Change in delivery address or pickup plan',
  'Other reason',
];

function getStepIndex(order) {
  const s = order.orderStatus;
  if (order.deliveryType === 'Store Pickup') {
    if (s === 'COD Pending Confirmation' || s === 'Pending') return 0;
    if (s === 'Confirmed' || s === 'Processing') return 1;
    if (s === 'Ready for Pickup') return 2;
    if (s === 'Collected' || s === 'Delivered') return 3;
    return 0;
  }
  if (s === 'COD Pending Confirmation' || s === 'Pending') return 0;
  if (s === 'Confirmed') return 1;
  if (s === 'Packed' || s === 'Processing') return 2;
  if (s === 'Out for Delivery' || s === 'Shipped') return 3;
  if (s === 'Delivered') return 4;
  return 0;
}

export function MyOrdersPage() {
  const navigate = useNavigate();
  const { orders, currentUser, updateOrderStatus, reorderItems, settings } = useApp();
  const { t } = useLanguage();
  const myOrders = currentUser
    ? orders.filter((o) => {
        const uMob = (currentUser.mobile || '').replace(/\D/g, '').slice(-10);
        const oMob = (o.mobile || '').replace(/\D/g, '').slice(-10);
        const uEmail = (currentUser.email || '').trim().toLowerCase();
        const oEmail = (o.email || '').trim().toLowerCase();
        return (uMob.length === 10 && oMob === uMob) || (uEmail && oEmail === uEmail);
      })
    : [];
  const [expandedId, setExpandedId] = useState(myOrders[0]?.id || null);
  const [invoiceOrder, setInvoiceOrder] = useState(null);
  const [cancelOrderId, setCancelOrderId] = useState(null);
  const [cancelReason, setCancelReason] = useState(CANCEL_REASONS[0]);

  if (!currentUser) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16">
        <EmptyState
          icon={User}
          title="Please Sign In to View Your Orders"
          description="Log in with the mobile number used during checkout to track deliveries, view Pickup OTPs, download GST invoices, or cancel orders."
          action={
            <Link to="/account" className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#173F2A] hover:bg-[#1F5638] text-white font-bold text-sm transition-colors">
              <User className="w-4 h-4" strokeWidth={2} />
              {t('login')}
            </Link>
          }
        />
      </div>
    );
  }

  const submitCancel = (e) => {
    e.preventDefault();
    if (!cancelOrderId || !cancelReason.trim()) return;
    updateOrderStatus(cancelOrderId, 'Cancelled', {
      cancelReason: cancelReason.trim(),
      actor: currentUser.name || 'Customer',
    });
    setCancelOrderId(null);
  };

  if (myOrders.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16">
        <EmptyState
          icon={Package}
          title={t('noOrdersTitle')}
          description={t('noOrdersDesc')}
          action={
            <Link to="/products" className="px-6 py-3 rounded-xl bg-[#173F2A] text-white font-bold text-sm">
              {t('continueShopping')}
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#173F2A]">{t('myOrdersTitle')}</h1>
        <p className="text-sm text-[#4A5B51] mt-1">
          Track deliveries or counter pickups, download GST invoices, reorder inputs, or request cancellation
        </p>
      </div>

      <div className="space-y-4">
        {myOrders.map((order) => {
          const isExpanded = expandedId === order.id;
          const isPickup = order.deliveryType === 'Store Pickup';
          const steps = isPickup ? PICKUP_STEPS : DELIVERY_STEPS;
          const stepIndex = getStepIndex(order);
          const canCancel = ['COD Pending Confirmation', 'Pending', 'Confirmed'].includes(order.orderStatus);
          const waQuery = `Namaste ${settings.shopName}, I need help with Order ID: ${order.id}${order.pickupRef ? ` (Pickup Ref: ${order.pickupRef})` : ''}.`;

          return (
            <div
              key={order.id}
              className="bg-[#FAFBF6] rounded-2xl border border-[#173F2A]/15 shadow-card overflow-hidden"
            >
              {/* Header Row */}
              <div
                onClick={() => setExpandedId(isExpanded ? null : order.id)}
                className="p-5 flex flex-wrap items-center justify-between gap-4 cursor-pointer hover:bg-[#E2EFE4]/35 transition-colors"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono font-extrabold text-[#173F2A]">{order.id}</span>
                    <Badge variant={getStatusVariant(order.orderStatus)}>{order.orderStatus}</Badge>
                    <Badge variant={getStatusVariant(order.paymentStatus)}>{order.paymentStatus}</Badge>
                    <Badge variant="forest">
                      {isPickup ? <Store className="w-3 h-3" /> : <Truck className="w-3 h-3" />}
                      {order.deliveryType}
                    </Badge>
                  </div>
                  <p className="text-xs text-[#6B7D72]">
                    {new Date(order.createdAt).toLocaleDateString('en-IN', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                    })}{' '}
                    • {order.customerName} ({order.village}, {order.district})
                  </p>
                </div>

                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <p className="text-lg font-extrabold text-[#173F2A] tabular-nums">
                      ₹{order.total.toLocaleString('en-IN')}
                    </p>
                    <p className="text-[11px] text-[#6B7D72]">{order.paymentMethod}</p>
                  </div>
                  {isExpanded ? (
                    <ChevronUp className="w-5 h-5 text-[#4A5B51]" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-[#4A5B51]" />
                  )}
                </div>
              </div>

              {/* Expanded Details */}
              {isExpanded && (
                <div className="border-t border-[#173F2A]/10 p-5 sm:p-6 bg-[#F3F7EF] space-y-6">
                  {/* Pickup Credentials Banner */}
                  {isPickup && order.pickupRef && order.orderStatus !== 'Cancelled' && (
                    <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-[#FDF6E7] border border-[#D99B35]/40 p-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-[#D99B35]/20 text-[#926015] flex items-center justify-center shrink-0">
                          <KeyRound className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="text-xs font-extrabold uppercase tracking-wider text-[#926015]">
                            Counter Pickup Credentials
                          </p>
                          <p className="text-xs text-[#4A5B51]">
                            Show at Counter #2 (APMC Market Yard, Niphad)
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-5 font-mono">
                        <div>
                          <span className="block text-[10px] text-[#6B7D72] uppercase">Ref</span>
                          <span className="text-base font-extrabold text-[#173F2A]">{order.pickupRef}</span>
                        </div>
                        <div>
                          <span className="block text-[10px] text-[#6B7D72] uppercase">OTP</span>
                          <span className="text-xl font-extrabold text-[#173F2A] tracking-widest">{order.pickupOtp || '—'}</span>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Dual Fulfillment Tracking Timeline */}
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-[#6B7D72] mb-4">
                      {t('orderTimeline')} ({order.deliveryType})
                    </h4>
                    {order.orderStatus === 'Cancelled' ? (
                      <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-800 text-sm font-semibold">
                        <XCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                        <div>
                          <p>This order was cancelled{order.restocked ? ' & reserved stock was automatically restocked.' : '.'}</p>
                          {order.cancelReason && (
                            <p className="text-xs font-normal mt-0.5">Reason: {order.cancelReason}</p>
                          )}
                        </div>
                      </div>
                    ) : (
                      <div className="overflow-x-auto pb-1">
                        <div
                          className={`grid gap-2 min-w-[320px] ${isPickup ? 'grid-cols-4' : 'grid-cols-5'}`}
                        >
                          {steps.map((stepLabel, idx) => {
                            const completed = idx <= stepIndex;
                            return (
                              <div key={stepLabel} className="flex flex-col items-center text-center">
                                <div
                                  className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold border-2 ${
                                    completed
                                      ? 'bg-[#173F2A] border-[#173F2A] text-white'
                                      : 'bg-white border-stone-300 text-stone-400'
                                  }`}
                                >
                                  {completed ? <CheckCircle2 className="w-4 h-4" /> : idx + 1}
                                </div>
                                <span
                                  className={`text-[11px] mt-1.5 font-semibold ${
                                    completed ? 'text-[#173F2A]' : 'text-[#6B7D72]'
                                  }`}
                                >
                                  {stepLabel}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Items */}
                  <div className="space-y-3">
                    {order.items.map((item, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between gap-4 bg-white p-3 rounded-xl border border-[#173F2A]/10"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-12 h-12 rounded-lg overflow-hidden bg-[#E5ECE0] shrink-0">
                            <ImageWithFallback
                              src={item.image}
                              alt={item.name}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-bold text-[#25332B] truncate">{item.name}</p>
                            <p className="text-xs text-[#6B7D72]">
                              {item.packLabel ? `${item.packLabel} • ` : ''}₹{item.price.toLocaleString('en-IN')} × {item.quantity}
                            </p>
                          </div>
                        </div>
                        <span className="text-sm font-bold text-[#173F2A] tabular-nums shrink-0">
                          ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Actions */}
                  <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-[#173F2A]/10 text-xs text-[#4A5B51]">
                    <div className="flex items-center gap-2">
                      {isPickup ? <Store className="w-4 h-4 text-[#D99B35]" /> : <Truck className="w-4 h-4 text-[#D99B35]" />}
                      <span>
                        <strong>{order.deliveryType}:</strong> {order.address}, {order.village}, {order.district} - {order.pinCode}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <a
                        href={`https://wa.me/${settings.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(waQuery)}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold transition-colors"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        WhatsApp Help
                      </a>
                      <button
                        type="button"
                        onClick={() => {
                          if (reorderItems(order) > 0) navigate('/cart');
                        }}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#173F2A]/20 bg-[#E2EFE4] text-[#173F2A] font-bold hover:bg-[#CEE3D2] transition-colors"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        Reorder
                      </button>
                      <button
                        type="button"
                        onClick={() => setInvoiceOrder(order)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#173F2A]/20 bg-white text-[#173F2A] font-bold hover:bg-[#E2EFE4] transition-colors"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        GST Invoice
                      </button>
                      {canCancel && (
                        <button
                          type="button"
                          onClick={() => {
                            setCancelReason(CANCEL_REASONS[0]);
                            setCancelOrderId(order.id);
                          }}
                          className="px-3.5 py-2 rounded-xl border border-red-200 bg-red-50 text-red-700 font-bold hover:bg-red-100 transition-colors"
                        >
                          {t('cancelOrder')}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Mandatory Cancel Reason Modal */}
      <Modal
        isOpen={Boolean(cancelOrderId)}
        onClose={() => setCancelOrderId(null)}
        title={`Cancel Order — ${cancelOrderId || ''}`}
        maxWidth="max-w-md"
      >
        <form onSubmit={submitCancel} className="space-y-4">
          <p className="text-xs text-[#4A5B51]">
            Please select a reason for cancellation. Reserved stock will automatically be restocked to our store ledger.
          </p>
          <div>
            <label className="block text-xs font-bold text-[#173F2A] mb-1.5">Cancellation Reason *</label>
            <select
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#173F2A]/20 bg-white text-sm"
            >
              {CANCEL_REASONS.map((r) => (
                <option key={r} value={r}>{r}</option>
              ))}
            </select>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setCancelOrderId(null)}
              className="px-4 py-2 rounded-xl text-xs font-bold text-[#4A5B51] hover:bg-[#E2EFE4]"
            >
              Keep Order
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold"
            >
              Confirm Cancellation
            </button>
          </div>
        </form>
      </Modal>

      <InvoiceModal order={invoiceOrder} onClose={() => setInvoiceOrder(null)} />
    </div>
  );
}
