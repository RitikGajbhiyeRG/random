import React, { useState } from 'react';
import { Truck, Store } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useLanguage } from '../../context/LanguageContext';
import { Badge, getStatusVariant } from '../../components/ui/Badge';

const DRIVERS = [
  'Unassigned',
  'Suresh Jadhav (MH-15-TR-4421)',
  'Mahesh Kale (MH-42-AB-1190)',
  'Ganesh Pawar (MH-15-DK-7782)',
  'Counter Pickup',
];

export function AdminDelivery() {
  const { orders, assignDelivery, updateOrderStatus } = useApp();
  const { t } = useLanguage();
  const [typeFilter, setTypeFilter] = useState('All');

  const filtered = orders.filter(
    (o) => typeFilter === 'All' || o.deliveryType === typeFilter
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#173F2A]">{t('adminDelivery')}</h1>
          <p className="text-xs sm:text-sm text-[#4A5B51]">
            Manage home/farm deliveries, store counter pickups, and driver assignments
          </p>
        </div>

        <div className="flex gap-2">
          {['All', 'Home Delivery', 'Store Pickup'].map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setTypeFilter(tab)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold ${
                typeFilter === tab
                  ? 'bg-[#173F2A] text-white'
                  : 'bg-white border border-[#173F2A]/15 text-[#25332B]'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {filtered.map((order) => (
          <div
            key={order.id}
            className="bg-white rounded-2xl p-5 border border-[#173F2A]/10 shadow-card space-y-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono font-bold text-[#173F2A]">{order.id}</span>
                  <Badge variant={order.deliveryType === 'Store Pickup' ? 'forest' : 'blue'}>
                    {order.deliveryType === 'Store Pickup' ? (
                      <Store className="w-3 h-3" />
                    ) : (
                      <Truck className="w-3 h-3" />
                    )}
                    {order.deliveryType}
                  </Badge>
                </div>
                <p className="text-sm font-bold text-[#25332B] mt-1">{order.customerName}</p>
                <p className="text-xs text-[#6B7D72]">{order.mobile}</p>
              </div>
              <Badge variant={getStatusVariant(order.orderStatus)}>{order.orderStatus}</Badge>
            </div>

            <p className="text-xs text-[#4A5B51] bg-[#F5F3E9]/70 p-3 rounded-xl">
              <strong>Address:</strong> {order.address}, {order.village}, {order.district} - {order.pinCode}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div>
                <label className="block text-[11px] font-bold text-[#6B7D72] mb-1">
                  Assign Vehicle / Driver
                </label>
                <select
                  value={order.assignedDriver || 'Unassigned'}
                  onChange={(e) => assignDelivery(order.id, e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[#173F2A]/20 text-xs font-semibold bg-[#FCFCF8]"
                >
                  {DRIVERS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[#6B7D72] mb-1">
                  Delivery Status
                </label>
                <select
                  value={order.orderStatus}
                  onChange={(e) => updateOrderStatus(order.id, e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[#173F2A]/20 text-xs font-semibold bg-[#FCFCF8]"
                >
                  <option value="Pending">Pending</option>
                  <option value="Confirmed">Confirmed</option>
                  <option value="Processing">Packed</option>
                  <option value="Shipped">Out for Delivery</option>
                  <option value="Delivered">Delivered</option>
                </select>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
