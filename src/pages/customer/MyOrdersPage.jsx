import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Package, CheckCircle2, Truck, XCircle, ChevronDown, ChevronUp, FileText, User } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useLanguage } from '../../context/LanguageContext';
import { Badge, getStatusVariant } from '../../components/ui/Badge';
import { EmptyState } from '../../components/ui/EmptyState';
import { ImageWithFallback } from '../../components/ui/ImageWithFallback';
import { InvoiceModal } from '../../components/ui/InvoiceModal';

const STEPS = ['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered'];

export function MyOrdersPage() {
  const { orders, currentUser, updateOrderStatus, confirm } = useApp();
  const { t } = useLanguage();
  const myOrders = currentUser
    ? orders.filter((o) =>
        (o.mobile || '').replace(/\D/g, '').endsWith(currentUser.mobile.replace(/\D/g, '').slice(-10))
      )
    : [];
  const [expandedId, setExpandedId] = useState(myOrders[0]?.id || null);
  const [invoiceOrder, setInvoiceOrder] = useState(null);

  if (!currentUser) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16">
        <EmptyState
          icon={User}
          title="Please Sign In to View Your Orders"
          description="Log in with the mobile number used during checkout to track deliveries, download GST invoices, or cancel orders."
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

  const handleCancelOrder = async (orderId) => {
    const ok = await confirm({
      title: 'Cancel Order?',
      message: `Are you sure you want to cancel order ${orderId}? This action cannot be undone.`,
      confirmText: 'Yes, Cancel Order',
      danger: true,
    });
    if (ok) {
      updateOrderStatus(orderId, 'Cancelled');
    }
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
          Track your agricultural input orders and view delivery updates
        </p>
      </div>

      <div className="space-y-4">
        {myOrders.map((order) => {
          const isExpanded = expandedId === order.id;
          const canCancel = ['Pending', 'Confirmed'].includes(order.orderStatus);
          const stepIndex = STEPS.indexOf(order.orderStatus);

          return (
            <div
              key={order.id}
              className="bg-white rounded-2xl border border-[#173F2A]/10 shadow-card overflow-hidden"
            >
              {/* Header Row */}
              <div
                onClick={() => setExpandedId(isExpanded ? null : order.id)}
                className="p-5 flex flex-wrap items-center justify-between gap-4 cursor-pointer hover:bg-[#F5F3E9]/40 transition-colors"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono font-extrabold text-[#173F2A]">{order.id}</span>
                    <Badge variant={getStatusVariant(order.orderStatus)}>{order.orderStatus}</Badge>
                    <Badge variant={getStatusVariant(order.paymentStatus)}>{order.paymentStatus}</Badge>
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
                    <p className="text-lg font-extrabold text-[#173F2A]">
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
                <div className="border-t border-[#173F2A]/10 p-5 sm:p-6 bg-[#FCFCF8] space-y-6">
                  {/* Tracking Timeline */}
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-[#6B7D72] mb-4">
                      {t('orderTimeline')}
                    </h4>
                    {order.orderStatus === 'Cancelled' ? (
                      <div className="flex items-center gap-2.5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-800 text-sm font-semibold">
                        <XCircle className="w-5 h-5 text-red-600" />
                        This order was cancelled.
                      </div>
                    ) : (
                      <div className="overflow-x-auto pb-1">
                        <div className="grid grid-cols-5 gap-2 min-w-[340px]">
                        {STEPS.map((step, idx) => {
                          const completed = idx <= stepIndex;
                          return (
                            <div key={step} className="flex flex-col items-center text-center">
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
                                {step}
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
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 rounded-lg overflow-hidden bg-[#F5F3E9] shrink-0">
                            <ImageWithFallback
                              src={item.image}
                              alt={item.name}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div>
                            <p className="text-sm font-bold text-[#25332B]">{item.name}</p>
                            <p className="text-xs text-[#6B7D72]">
                              ₹{item.price.toLocaleString('en-IN')} × {item.quantity}
                            </p>
                          </div>
                        </div>
                        <span className="text-sm font-bold text-[#173F2A]">
                          ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Address & Cancel Action */}
                  <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-[#173F2A]/10 text-xs text-[#4A5B51]">
                    <div className="flex items-center gap-2">
                      <Truck className="w-4 h-4 text-[#D99B35]" />
                      <span>
                        <strong>{order.deliveryType}:</strong> {order.address}, {order.village}, {order.district} - {order.pinCode}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setInvoiceOrder(order)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-[#173F2A]/20 bg-white text-[#173F2A] font-bold hover:bg-[#EEF5F0] transition-colors"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        GST Invoice
                      </button>
                      {canCancel && (
                        <button
                          type="button"
                          onClick={() => handleCancelOrder(order.id)}
                          className="px-4 py-2 rounded-xl border border-red-200 bg-red-50 text-red-700 font-bold hover:bg-red-100 transition-colors"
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

      <InvoiceModal order={invoiceOrder} onClose={() => setInvoiceOrder(null)} />
    </div>
  );
}
