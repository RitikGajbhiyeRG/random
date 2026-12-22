import React, { useState } from 'react';
import { Phone, Mail, MapPin, Clock, MessageCircle, Send } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export function ContactPage() {
  const { settings, showToast } = useApp();
  const [form, setForm] = useState({ name: '', mobile: '', crop: '', message: '' });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.mobile.trim() || !form.message.trim()) {
      showToast('Please fill in your name, mobile number, and message.', 'error');
      return;
    }
    showToast('Thank you! Our agronomy desk will call you shortly.', 'success');
    setForm({ name: '', mobile: '', crop: '', message: '' });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      <div>
        <h1 className="text-3xl font-extrabold text-[#173F2A]">Contact {settings.shopName}</h1>
        <p className="text-sm text-[#4A5B51] mt-1">
          Reach our agronomy desk for crop advice, bulk fertilizer quotes, or order assistance.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
        <div className="space-y-3 sm:space-y-4">
          <div className="grid grid-cols-2 lg:grid-cols-1 gap-3 sm:gap-4">
            <a
              href={`tel:${settings.phone.replace(/\s+/g, '')}`}
              className="bg-white rounded-2xl p-4 sm:p-5 border border-[#173F2A]/10 shadow-card flex items-start gap-3 hover:border-[#173F2A]/30 transition-colors"
            >
              <Phone className="w-5 h-5 text-[#D99B35] shrink-0 mt-0.5" />
              <div className="min-w-0">
                <h3 className="text-xs sm:text-sm font-bold text-[#173F2A]">Call Us</h3>
                <p className="text-xs font-semibold text-[#25332B] mt-0.5">Pravin Nanhore</p>
                <p className="text-xs sm:text-sm text-[#4A5B51] break-all">{settings.phone}</p>
              </div>
            </a>

            <a
              href={`https://wa.me/${settings.whatsapp.replace(/\D/g, '')}`}
              target="_blank"
              rel="noreferrer"
              className="bg-white rounded-2xl p-4 sm:p-5 border border-[#173F2A]/10 shadow-card flex items-start gap-3 hover:border-emerald-400 transition-colors"
            >
              <MessageCircle className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
              <div className="min-w-0">
                <h3 className="text-xs sm:text-sm font-bold text-[#173F2A]">WhatsApp</h3>
                <p className="text-xs font-semibold text-[#25332B] mt-0.5">Pravin Nanhore</p>
                <p className="text-xs sm:text-sm text-[#4A5B51] break-all">{settings.whatsapp}</p>
                <p className="text-[11px] text-[#6B7D72] mt-1 hidden sm:block">Send leaf/pest photos for quick diagnosis</p>
              </div>
            </a>
          </div>

          <div className="bg-white rounded-2xl p-5 border border-[#173F2A]/10 shadow-card flex items-start gap-3.5">
            <Mail className="w-5 h-5 text-[#D99B35] shrink-0 mt-0.5" />
            <div>
              <h3 className="text-sm font-bold text-[#173F2A]">Email</h3>
              <p className="text-sm text-[#4A5B51] mt-0.5">{settings.email}</p>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-5 border border-[#173F2A]/10 shadow-card flex items-start gap-3.5">
            <MapPin className="w-5 h-5 text-[#D99B35] shrink-0 mt-0.5" />
            <div>
              <h3 className="text-sm font-bold text-[#173F2A]">Store Address</h3>
              <p className="text-sm text-[#4A5B51] mt-0.5">{settings.address}</p>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-5 border border-[#173F2A]/10 shadow-card flex items-start gap-3.5">
            <Clock className="w-5 h-5 text-[#D99B35] shrink-0 mt-0.5" />
            <div>
              <h3 className="text-sm font-bold text-[#173F2A]">Business Hours</h3>
              <p className="text-sm text-[#4A5B51] mt-0.5">{settings.businessHours}</p>
            </div>
          </div>
        </div>

        {/* Contact Form & Map Placeholder */}
        <div className="lg:col-span-2 space-y-6">
          <form
            onSubmit={handleSubmit}
            className="bg-white rounded-2xl p-6 sm:p-8 border border-[#173F2A]/10 shadow-card space-y-4"
          >
            <h2 className="text-xl font-bold text-[#173F2A]">Send a Message</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold mb-1.5">Your Name *</label>
                <input
                  type="text"
                  autoComplete="name"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Farmer / Customer Name"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FCFCF8] border border-[#173F2A]/15 text-base sm:text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1.5">Mobile Number *</label>
                <input
                  type="tel"
                  inputMode="numeric"
                  autoComplete="tel"
                  value={form.mobile}
                  onChange={(e) => setForm({ ...form, mobile: e.target.value })}
                  placeholder="10-digit mobile"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FCFCF8] border border-[#173F2A]/15 text-base sm:text-sm"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold mb-1.5">Crop & Acreage (Optional)</label>
              <input
                type="text"
                value={form.crop}
                onChange={(e) => setForm({ ...form, crop: e.target.value })}
                placeholder="e.g. Onion - 4 Acres, Tomato - 2 Acres"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FCFCF8] border border-[#173F2A]/15 text-base sm:text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1.5">Message / Inquiry *</label>
              <textarea
                rows={4}
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                placeholder="Describe your product requirement or crop issue..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FCFCF8] border border-[#173F2A]/15 text-base sm:text-sm"
              />
            </div>
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#173F2A] hover:bg-[#1F5638] text-white font-bold text-sm"
            >
              <Send className="w-4 h-4" />
              Submit Inquiry
            </button>
          </form>

          <div className="rounded-2xl overflow-hidden border border-[#173F2A]/15 bg-white shadow-card">
            <div className="flex items-center justify-between gap-3 px-4 py-2.5 bg-[#173F2A] text-white">
              <div className="flex items-center gap-2 min-w-0">
                <span className="w-2 h-2 rounded-full bg-[#D99B35] shrink-0" />
                <span className="text-xs font-semibold text-[#F5F3E9] truncate">
                  APMC Market Yard • Niphad, Nashik 422303
                </span>
              </div>
              <a
                href="https://www.google.com/maps/dir/?api=1&destination=20.0797,74.1071"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#D99B35] hover:bg-[#EBB95A] text-[#0B1F15] text-[11px] font-bold shrink-0 transition-colors"
              >
                <MapPin className="w-3 h-3" />
                Directions
              </a>
            </div>
            <div className="relative h-64 sm:h-72 bg-[#EEF5F0]">
              <iframe
                title={`${settings.shopName} Location Map`}
                src="https://maps.google.com/maps?q=20.0797,74.1071+(Advik+Krushi+Kendra,+Niphad,+Nashik)&t=&z=14&ie=UTF8&iwloc=B&output=embed"
                className="w-full h-full border-0"
                style={{ filter: 'saturate(0.8) contrast(1.05) brightness(0.96)' }}
                loading="lazy"
                allowFullScreen
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
