import React from 'react';
import { useApp } from '../../context/AppContext';

export function LegalPage({ type }) {
  const { settings } = useApp();
  const isPrivacy = type === 'privacy';

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="bg-white rounded-2xl border border-[#173F2A]/10 p-6 sm:p-10 shadow-card space-y-6">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#2E754D]">
            {settings.shopName} • Legal Documentation
          </span>
          <h1 className="text-3xl font-extrabold text-[#173F2A] mt-1">
            {isPrivacy ? 'Privacy Policy' : 'Terms & Conditions'}
          </h1>
          <p className="text-xs text-[#6B7D72] mt-1">Last updated: December 2026</p>
        </div>

        {isPrivacy ? (
          <div className="space-y-5 text-sm text-[#4A5B51] leading-relaxed">
            <section>
              <h2 className="text-base font-bold text-[#173F2A] mb-1.5">1. Information We Collect</h2>
              <p>
                When you place a demo order or submit an inquiry on {settings.shopName}, we collect your name, mobile number, email address, and farm/village delivery address solely to simulate order fulfillment in this frontend prototype.
              </p>
            </section>
            <section>
              <h2 className="text-base font-bold text-[#173F2A] mb-1.5">2. LocalStorage Persistence</h2>
              <p>
                This application operates entirely in your browser using LocalStorage for demonstration purposes. No personal or payment data is transmitted to external servers.
              </p>
            </section>
            <section>
              <h2 className="text-base font-bold text-[#173F2A] mb-1.5">3. Contact for Privacy Queries</h2>
              <p>
                For any questions regarding your data, reach us at {settings.email} or call Pravin Nanhore ({settings.phone}).
              </p>
            </section>
          </div>
        ) : (
          <div className="space-y-5 text-sm text-[#4A5B51] leading-relaxed">
            <section>
              <h2 className="text-base font-bold text-[#173F2A] mb-1.5">1. Agricultural Input Usage</h2>
              <p>
                All fertilizers, pesticides, fungicides, and seeds listed on {settings.shopName} must be used strictly in accordance with manufacturer label instructions and recommended agricultural dosages.
              </p>
            </section>
            <section>
              <h2 className="text-base font-bold text-[#173F2A] mb-1.5">2. Demo Prototype Disclaimer</h2>
              <p>
                Online payments, order confirmations, and delivery tracking in this platform are frontend demonstrations. No real financial transactions or physical dispatches occur.
              </p>
            </section>
            <section>
              <h2 className="text-base font-bold text-[#173F2A] mb-1.5">3. Cancellations & Returns</h2>
              <p>
                Orders in Pending or Confirmed status may be cancelled directly from the My Orders page. Sealed, unopened agricultural packs are eligible for return within 7 days of delivery.
              </p>
            </section>
          </div>
        )}
      </div>
    </div>
  );
}
