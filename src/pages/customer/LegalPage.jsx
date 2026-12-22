import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, ArrowLeft } from 'lucide-react';
import { useApp } from '../../context/AppContext';

const FAQ_ITEMS = [
  {
    q: 'Are all fertilizers, seeds, and medicines genuine?',
    a: 'Yes. Every pack is sourced directly from authorized depots of Mahadhan, Bayer, Syngenta, FMC, IFFCO, Coromandel, BASF, and UPL with verified batch numbers, expiry dates, and GST billing.',
  },
  {
    q: 'How does Store Counter Pickup (₹0) work?',
    a: 'Select "Store Pickup" during checkout to waive delivery charges completely. Once placed, you receive a unique Pickup Reference and 4-digit OTP. Show them at Counter #2 (APMC Market Yard, Niphad) to collect your order.',
  },
  {
    q: 'Why is my Cash on Delivery (COD) order marked "COD Pending Confirmation"?',
    a: 'For COD orders, our team briefly verifies availability and address over phone before unlocking packing and dispatch. Online demo orders are confirmed immediately.',
  },
  {
    q: 'Which PIN codes support Home / Farm Delivery?',
    a: 'Enter your 6-digit PIN code on any product page or checkout screen to check instant serviceability. If your village is outside our current delivery belt, you can always select free Store Pickup.',
  },
  {
    q: 'Can I cancel my order and get stock/refund handled?',
    a: 'Orders can be cancelled before dispatch or pickup from the My Orders page by selecting a cancellation reason. Reserved inventory is automatically restocked and eligible paid orders move to refund tracking.',
  },
  {
    q: 'How do I get a GST Tax Invoice?',
    a: 'Every order generates a GST invoice containing HSN codes, CGST/SGST (Maharashtra) or IGST (inter-state), discount, delivery charge, and round-off. Open it from My Orders or Order Confirmation and click Print / Save PDF.',
  },
];

export function LegalPage({ type }) {
  const { settings } = useApp();
  const [openFaq, setOpenFaq] = useState(0);

  const metaMap = {
    privacy: { title: 'Privacy Policy', badge: 'Legal Documentation' },
    terms: { title: 'Terms & Conditions', badge: 'Legal Documentation' },
    shipping: { title: 'Shipping & Delivery Policy', badge: 'Fulfillment Policy' },
    refund: { title: 'Return & Refund Policy', badge: 'Reverse Logistics Policy' },
    faq: { title: 'Frequently Asked Questions', badge: 'Help Center' },
  };
  const meta = metaMap[type] || metaMap.privacy;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
      <Link
        to="/"
        className="inline-flex items-center gap-1.5 text-xs font-bold text-[#173F2A] hover:text-[#D99B35] mb-4"
      >
        <ArrowLeft className="w-3.5 h-3.5" /> Back to Home
      </Link>

      <div className="bg-[#FAFBF6] rounded-2xl border border-[#173F2A]/15 p-6 sm:p-10 shadow-card space-y-6">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#2E754D]">
            {settings.shopName} • {meta.badge}
          </span>
          <h1 className="text-3xl font-extrabold text-[#173F2A] mt-1">{meta.title}</h1>
          <p className="text-xs text-[#6B7D72] mt-1">Last updated: December 2026</p>
        </div>

        {type === 'privacy' && (
          <div className="space-y-5 text-sm text-[#4A5B51] leading-relaxed">
            <section>
              <h2 className="text-base font-bold text-[#173F2A] mb-1.5">1. Information We Collect</h2>
              <p>
                When you place an order or submit an inquiry on {settings.shopName}, we collect your name, mobile number, optional email address, and farm/village delivery address to coordinate delivery or counter pickup.
              </p>
            </section>
            <section>
              <h2 className="text-base font-bold text-[#173F2A] mb-1.5">2. LocalStorage Demonstration Mode</h2>
              <p>
                In this frontend preview, orders, addresses, and cart states persist locally in your browser via LocalStorage. No sensitive payment card data is stored or transmitted.
              </p>
            </section>
            <section>
              <h2 className="text-base font-bold text-[#173F2A] mb-1.5">3. Contact for Privacy Queries</h2>
              <p>
                For any questions regarding your data, reach us at {settings.email} or call Pravin Nanhore ({settings.phone}).
              </p>
            </section>
          </div>
        )}

        {type === 'terms' && (
          <div className="space-y-5 text-sm text-[#4A5B51] leading-relaxed">
            <section>
              <h2 className="text-base font-bold text-[#173F2A] mb-1.5">1. Agricultural Input Usage</h2>
              <p>
                All fertilizers, pesticides, fungicides, herbicides, and seeds listed on {settings.shopName} must be used strictly according to manufacturer label instructions and CIB&RC / FCO guidelines.
              </p>
            </section>
            <section>
              <h2 className="text-base font-bold text-[#173F2A] mb-1.5">2. Compliance & Pricing</h2>
              <p>
                Products remain hidden from the public catalog until compliance metadata (manufacturer, batch, expiry, registration, warnings) is verified by our store team. Displayed prices include applicable GST where noted.
              </p>
            </section>
            <section>
              <h2 className="text-base font-bold text-[#173F2A] mb-1.5">3. Demo Payment Notice</h2>
              <p>
                Online payment verification in this preview simulates gateway success/failure and retry workflows. Live Razorpay charges occur only when production backend credentials are enabled.
              </p>
            </section>
          </div>
        )}

        {type === 'shipping' && (
          <div className="space-y-5 text-sm text-[#4A5B51] leading-relaxed">
            <section>
              <h2 className="text-base font-bold text-[#173F2A] mb-1.5">1. Home / Farm-Gate Delivery</h2>
              <p>
                Serviceable PIN codes across our Nashik, Niphad, Lasalgaon, Pune, and Ahilyanagar belt qualify for local dispatch within 24–48 hours. Standard delivery charge is ₹{settings.standardDeliveryCharge}, waived automatically above ₹{settings.freeDeliveryThreshold.toLocaleString('en-IN')}.
              </p>
            </section>
            <section>
              <h2 className="text-base font-bold text-[#173F2A] mb-1.5">2. Store Counter Pickup (₹0 Fee)</h2>
              <p>
                Orders marked Store Pickup incur zero delivery fee regardless of order value. Show your Pickup Reference (e.g., PKP-XXXX) and 4-digit OTP at {settings.address}.
              </p>
            </section>
            <section>
              <h2 className="text-base font-bold text-[#173F2A] mb-1.5">3. Non-Serviceable PIN Codes</h2>
              <p>
                If your PIN code is outside our active delivery routes, Home Delivery is blocked automatically during checkout and Store Pickup is suggested immediately.
              </p>
            </section>
          </div>
        )}

        {type === 'refund' && (
          <div className="space-y-5 text-sm text-[#4A5B51] leading-relaxed">
            <section>
              <h2 className="text-base font-bold text-[#173F2A] mb-1.5">1. Order Cancellation Window</h2>
              <p>
                Customers can cancel orders directly from My Orders before the order is Packed, Dispatched, or Ready for Pickup. A cancellation reason is mandatory so we can improve service and auto-restock reserved units.
              </p>
            </section>
            <section>
              <h2 className="text-base font-bold text-[#173F2A] mb-1.5">2. Return Eligibility</h2>
              <p>
                Only sealed, unopened, undamaged agricultural packs with intact batch labels and original GST invoice are eligible for return within 7 days of delivery or counter pickup. Opened chemical bottles or seed tins cannot be returned.
              </p>
            </section>
            <section>
              <h2 className="text-base font-bold text-[#173F2A] mb-1.5">3. Refund Timeline</h2>
              <p>
                Paid cancelled orders enter Refund Initiated status and are tracked inside our Payments Ledger. For urgent return support, contact Pravin Nanhore ({settings.phone}) with your Order ID.
              </p>
            </section>
          </div>
        )}

        {type === 'faq' && (
          <div className="divide-y divide-[#173F2A]/10">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q} className="py-3.5">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    className="w-full flex items-center justify-between gap-4 text-left"
                  >
                    <span className="text-sm sm:text-base font-bold text-[#173F2A]">{item.q}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-[#D99B35] shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`}
                    />
                  </button>
                  {isOpen && (
                    <p className="text-sm text-[#4A5B51] leading-relaxed mt-2 pr-6">{item.a}</p>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
