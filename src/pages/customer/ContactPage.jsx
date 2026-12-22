import React, { useState } from 'react';
import { Phone, Mail, MapPin, MessageCircle, Send } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useLanguage } from '../../context/LanguageContext';

export function ContactPage() {
  const { settings, showToast, addInquiry } = useApp();
  const { language, t } = useLanguage();
  const [form, setForm] = useState({ name: '', mobile: '', crop: '', message: '' });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.mobile.trim() || !form.message.trim()) {
      showToast(
        language === 'mr'
          ? 'कृपया नाव, मोबाईल नंबर आणि संदेश भरा.'
          : language === 'hi'
          ? 'कृपया नाम, मोबाइल नंबर और संदेश भरें।'
          : 'Please fill in your name, mobile number, and message.',
        'error'
      );
      return;
    }
    addInquiry(form);
    showToast(
      language === 'mr'
        ? 'धन्यवाद! आमची टीम लवकरच तुम्हाला कॉल करेल.'
        : language === 'hi'
        ? 'धन्यवाद! हमारी टीम जल्द ही आपको कॉल करेगी।'
        : 'Thank you! Our agronomy desk will call you shortly.',
      'success'
    );
    setForm({ name: '', mobile: '', crop: '', message: '' });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      <div>
        <h1 className="text-3xl font-extrabold text-[#173F2A]">
          {t('navContact')} — {settings.shopName}
        </h1>
        <p className="text-sm text-[#4A5B51] mt-1">
          {language === 'mr'
            ? 'पीक सल्ला, घाऊक खत दर किंवा ऑर्डर मदतीसाठी थेट संपर्क साधा.'
            : language === 'hi'
            ? 'फसल सलाह, थोक खाद दर या ऑर्डर मदद के लिए सीधे संपर्क करें।'
            : 'Reach our agronomy desk for crop advice, bulk fertilizer quotes, or order assistance.'}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
        <div className="space-y-3 sm:space-y-4">
          <div className="grid grid-cols-2 lg:grid-cols-1 gap-3 sm:gap-4">
            <a
              href={`tel:${settings.phone.replace(/\s+/g, '')}`}
              className="bg-[#FDF8EB] rounded-2xl p-4 sm:p-5 border border-[#D99B35]/25 shadow-card flex items-start gap-3 hover:border-[#D99B35]/60 transition-colors"
            >
              <Phone className="w-5 h-5 text-[#D99B35] shrink-0 mt-0.5" />
              <div className="min-w-0">
                <h3 className="text-xs sm:text-sm font-bold text-[#173F2A]">
                  {language === 'mr' ? 'कॉल करा' : language === 'hi' ? 'कॉल करें' : 'Call Us'}
                </h3>
                <p className="text-xs font-semibold text-[#25332B] mt-0.5">Pravin Nanhore</p>
                <p className="text-xs sm:text-sm text-[#4A5B51] break-all">{settings.phone}</p>
              </div>
            </a>

            <a
              href={`https://wa.me/${settings.whatsapp.replace(/\D/g, '')}`}
              target="_blank"
              rel="noreferrer"
              className="bg-[#ECF7F0] rounded-2xl p-4 sm:p-5 border border-emerald-200 shadow-card flex items-start gap-3 hover:border-emerald-400 transition-colors"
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

          <div className="bg-[#FAFBF6] rounded-2xl p-5 border border-[#173F2A]/15 shadow-card flex items-start gap-3.5">
            <Mail className="w-5 h-5 text-[#D99B35] shrink-0 mt-0.5" />
            <div>
              <h3 className="text-sm font-bold text-[#173F2A]">
                {language === 'mr' ? 'ईमेल' : language === 'hi' ? 'ईमेल' : 'Email'}
              </h3>
              <p className="text-sm text-[#4A5B51] mt-0.5">{settings.email}</p>
            </div>
          </div>

          <div className="bg-[#FAFBF6] rounded-2xl p-5 border border-[#173F2A]/15 shadow-card flex items-start gap-3.5">
            <MapPin className="w-5 h-5 text-[#D99B35] shrink-0 mt-0.5" />
            <div>
              <h3 className="text-sm font-bold text-[#173F2A]">
                {language === 'mr' ? 'दुकानाचा पत्ता' : language === 'hi' ? 'दुकान का पता' : 'Store Address'}
              </h3>
              <p className="text-sm text-[#4A5B51] mt-0.5">{settings.address}</p>
            </div>
          </div>
        </div>

        {/* Contact Form */}
        <div className="lg:col-span-2">
          <form
            onSubmit={handleSubmit}
            className="bg-[#FAFBF6] rounded-2xl p-6 sm:p-8 border border-[#173F2A]/15 shadow-card space-y-4"
          >
            <h2 className="text-xl font-bold text-[#173F2A]">
              {language === 'mr' ? 'संदेश पाठवा' : language === 'hi' ? 'संदेश भेजें' : 'Send a Message'}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold mb-1.5">
                  {language === 'mr' ? 'तुमचे नाव *' : language === 'hi' ? 'आपका नाम *' : 'Your Name *'}
                </label>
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
                <label className="block text-xs font-bold mb-1.5">
                  {language === 'mr' ? 'मोबाईल नंबर *' : language === 'hi' ? 'मोबाइल नंबर *' : 'Mobile Number *'}
                </label>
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
              <label className="block text-xs font-bold mb-1.5">
                {language === 'mr' ? 'पीक व क्षेत्र (ऐच्छिक)' : language === 'hi' ? 'फसल व रकबा (वैकल्पिक)' : 'Crop & Acreage (Optional)'}
              </label>
              <input
                type="text"
                value={form.crop}
                onChange={(e) => setForm({ ...form, crop: e.target.value })}
                placeholder="e.g. Onion - 4 Acres, Tomato - 2 Acres"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FCFCF8] border border-[#173F2A]/15 text-base sm:text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1.5">
                {language === 'mr' ? 'संदेश / चौकशी *' : language === 'hi' ? 'संदेश / पूछताछ *' : 'Message / Inquiry *'}
              </label>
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
              {language === 'mr' ? 'चौकशी पाठवा' : language === 'hi' ? 'पूछताछ भेजें' : 'Submit Inquiry'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
