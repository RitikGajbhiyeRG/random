import React, { useState } from 'react';
import { ShoppingCart, CheckCircle2, Minus, Plus } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useLanguage } from '../../context/LanguageContext';

const CROP_DOSAGES = {
  onion: {
    label: 'Onion',
    local: 'कांदा',
    npkPerAcre: 5,
    nanoUreaPerAcre: 1,
    fungicidePerAcre: 1,
    recommendedIds: ['prod-1', 'prod-2', 'prod-10'],
    notes: '5 kg NPK 19:19:19 via drip at 25–40 days + 500 ml Nano Urea spray.',
  },
  tomato: {
    label: 'Tomato',
    local: 'टोमॅटो',
    npkPerAcre: 4,
    nanoUreaPerAcre: 1,
    fungicidePerAcre: 1,
    recommendedIds: ['prod-1', 'prod-4', 'prod-6'],
    notes: '4 kg NPK 19:19:19 at flowering + preventive Nativo spray.',
  },
  cotton: {
    label: 'Cotton',
    local: 'कापूस',
    npkPerAcre: 50,
    nanoUreaPerAcre: 1,
    fungicidePerAcre: 1,
    recommendedIds: ['prod-5', 'prod-3', 'prod-7'],
    notes: '50 kg DAP basal dose at sowing + 60 ml Coragen for bollworm.',
  },
  soybean: {
    label: 'Soybean',
    local: 'सोयाबीन',
    npkPerAcre: 50,
    nanoUreaPerAcre: 1,
    fungicidePerAcre: 1,
    recommendedIds: ['prod-13', 'prod-5', 'prod-2'],
    notes: '30 kg JS-335 seeds + 50 kg DAP basal dose + Nano Urea at 35 days.',
  },
};

function DosageIllustration() {
  return (
    <svg viewBox="0 0 120 88" className="w-24 h-[70px] sm:w-28 sm:h-20 shrink-0" aria-hidden="true">
      <rect width="120" height="88" rx="18" fill="#EEF5F0" />
      <circle cx="94" cy="22" r="14" fill="#D99B35" opacity="0.28" />
      {/* Fertilizer Sack */}
      <rect x="16" y="28" width="38" height="44" rx="8" fill="#173F2A" />
      <path d="M18 35 H52" stroke="#D99B35" strokeWidth="2.5" strokeDasharray="4 3" />
      <rect x="23" y="42" width="24" height="18" rx="4" fill="#FCFCF8" />
      <text x="35" y="54" textAnchor="middle" fill="#173F2A" fontSize="8" fontWeight="800">
        NPK
      </text>
      {/* Measuring Bottle */}
      <rect x="64" y="20" width="14" height="9" rx="3" fill="#D99B35" />
      <rect x="60" y="29" width="22" height="43" rx="6" fill="#2E754D" />
      <rect x="64" y="40" width="14" height="18" rx="3" fill="#FCFCF8" />
      <path d="M67 49 H75 M67 53 H72" stroke="#173F2A" strokeWidth="1.5" strokeLinecap="round" />
      {/* Sprout */}
      <path d="M97 72 V48" stroke="#173F2A" strokeWidth="3" strokeLinecap="round" />
      <path d="M97 58 C88 58 84 50 86 44 C93 45 97 51 97 58Z" fill="#2E754D" />
      <path d="M97 52 C105 51 110 44 108 38 C101 39 97 45 97 52Z" fill="#D99B35" />
    </svg>
  );
}

function SoilTestIllustration() {
  return (
    <svg viewBox="0 0 120 88" className="w-24 h-[70px] sm:w-28 sm:h-20 shrink-0" aria-hidden="true">
      <rect width="120" height="88" rx="18" fill="#FDF6E7" />
      <circle cx="28" cy="22" r="14" fill="#2E754D" opacity="0.14" />
      {/* Soil mound */}
      <ellipse cx="60" cy="74" rx="44" ry="8" fill="#173F2A" opacity="0.12" />
      {/* Lab Flask */}
      <path
        d="M49 20 H71 V35 L86 64 C88 68 85 72 80 72 H40 C35 72 32 68 34 64 L49 35 Z"
        fill="#FFFFFF"
        stroke="#173F2A"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path d="M40 58 H80 L84 65 C85 68 83 70 79 70 H41 C37 70 35 68 36 65 Z" fill="#D99B35" opacity="0.85" />
      <rect x="46" y="16" width="28" height="6" rx="3" fill="#173F2A" />
      {/* Bubbles */}
      <circle cx="56" cy="50" r="3" fill="#2E754D" />
      <circle cx="65" cy="45" r="2.2" fill="#D99B35" />
      {/* Check badge */}
      <circle cx="88" cy="28" r="11" fill="#173F2A" />
      <path d="M83 28 L86.5 31.5 L93 25" fill="none" stroke="#FAE9C6" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function SackIcon() {
  return (
    <svg viewBox="0 0 32 32" className="w-7 h-7 mx-auto mb-1" aria-hidden="true">
      <rect x="7" y="7" width="18" height="21" rx="4" fill="#173F2A" />
      <path d="M9 11 H23" stroke="#D99B35" strokeWidth="2" strokeDasharray="3 2" />
      <rect x="11" y="15" width="10" height="8" rx="2" fill="#FCFCF8" />
    </svg>
  );
}

function BottleIcon() {
  return (
    <svg viewBox="0 0 32 32" className="w-7 h-7 mx-auto mb-1" aria-hidden="true">
      <rect x="12" y="4" width="8" height="4" rx="1.5" fill="#D99B35" />
      <rect x="9" y="8" width="14" height="20" rx="4" fill="#2E754D" />
      <rect x="12" y="14" width="8" height="8" rx="2" fill="#FCFCF8" />
    </svg>
  );
}

function ShieldPouchIcon() {
  return (
    <svg viewBox="0 0 32 32" className="w-7 h-7 mx-auto mb-1" aria-hidden="true">
      <path d="M8 6 H24 L26 26 H6 Z" fill="#173F2A" />
      <rect x="8" y="6" width="16" height="4" fill="#D99B35" />
      <path d="M16 14 L20 16 V19.5 C20 22 18 23.5 16 24 C14 23.5 12 22 12 19.5 V16 Z" fill="#FCFCF8" />
    </svg>
  );
}

export function AdvisoryPage() {
  const { products, addToCart, addSoilBooking } = useApp();
  const { language, getLocalized } = useLanguage();

  const [cropKey, setCropKey] = useState('onion');
  const [acres, setAcres] = useState(2);
  const [bookedId, setBookedId] = useState('');

  const [soilForm, setSoilForm] = useState({
    farmerName: '',
    mobile: '',
    village: '',
    crop: 'Onion',
    preferredDate: '2026-12-29',
    sampleMode: 'Store Drop-off',
  });

  const selectedCrop = CROP_DOSAGES[cropKey];
  const recommendedProducts = products.filter((p) => selectedCrop.recommendedIds.includes(p.id));

  const handleSoilSubmit = (e) => {
    e.preventDefault();
    if (!soilForm.farmerName.trim() || !soilForm.mobile.trim() || !soilForm.village.trim()) return;
    const created = addSoilBooking({ ...soilForm, acreage: `${acres} Acres` });
    setBookedId(created?.id || 'BOOKED');
    setSoilForm({
      farmerName: '',
      mobile: '',
      village: '',
      crop: 'Onion',
      preferredDate: '2026-12-29',
      sampleMode: 'Store Drop-off',
    });
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-6 sm:space-y-8">
      {/* Compact Header */}
      <div className="bg-[#173F2A] text-white rounded-2xl p-5 sm:p-7 flex items-center justify-between gap-4 shadow-card">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-semibold">
            {language === 'mr' ? 'कृषी डॉक्टर' : language === 'hi' ? 'कृषि डॉक्टर' : 'Krushi Doctor'}
          </h1>
          <p className="text-xs sm:text-sm text-[#D5E6DB] mt-1">
            {language === 'mr'
              ? 'प्रत्येक एकरासाठी अचूक डोस काढा किंवा माती परीक्षण बुक करा.'
              : language === 'hi'
              ? 'प्रति एकड़ सही खुराक जानें या मिट्टी जांच बुक करें।'
              : 'Calculate exact dose per acre or book a soil test.'}
          </p>
        </div>
        <svg viewBox="0 0 64 64" className="w-12 h-12 sm:w-14 sm:h-14 shrink-0" aria-hidden="true">
          <circle cx="32" cy="32" r="30" fill="#FFFFFF" fillOpacity="0.1" />
          <path d="M32 48 V26" stroke="#FAE9C6" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M32 36 C21 36 16 27 19 19 C28 20 32 27 32 36Z" fill="#2E754D" />
          <path d="M32 30 C42 29 47 21 44 14 C36 15 32 22 32 30Z" fill="#D99B35" />
        </svg>
      </div>

      {/* Block 1: Dosage Calculator */}
      <section className="bg-[#FAFBF6] rounded-2xl border border-[#173F2A]/15 p-5 sm:p-7 shadow-card space-y-5">
        <div className="flex items-center gap-4">
          <DosageIllustration />
          <div>
            <h2 className="text-lg sm:text-xl font-extrabold text-[#173F2A]">
              {language === 'mr' ? '१. डोस कॅल्क्युलेटर' : language === 'hi' ? '1. खुराक कैलकुलेटर' : '1. Dose Calculator'}
            </h2>
            <p className="text-xs sm:text-sm text-[#6B7D72]">
              {language === 'mr'
                ? 'पीक आणि एकर निवडा → अचूक प्रमाण मिळवा.'
                : language === 'hi'
                ? 'फसल और एकड़ चुनें → सही मात्रा पाएं।'
                : 'Pick crop & acres → get exact quantities.'}
            </p>
          </div>
        </div>

        {/* Crop Pill Selector + Acres Stepper */}
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
          <div className="sm:col-span-8 flex flex-wrap gap-2">
            {Object.entries(CROP_DOSAGES).map(([key, val]) => {
              const active = cropKey === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setCropKey(key)}
                  className={`px-3.5 py-2 rounded-full text-xs sm:text-sm font-bold transition-colors border ${
                    active
                      ? 'bg-[#173F2A] text-white border-[#173F2A]'
                      : 'bg-[#F5F3E9] text-[#25332B] border-transparent hover:border-[#173F2A]/20'
                  }`}
                >
                  {val.label} <span className="opacity-75 font-medium">({val.local})</span>
                </button>
              );
            })}
          </div>

          <div className="sm:col-span-4 flex items-center justify-between sm:justify-end gap-3 bg-[#F5F3E9] rounded-full px-3 py-1.5 w-fit">
            <button
              type="button"
              onClick={() => setAcres((a) => Math.max(1, a - 1))}
              className="w-8 h-8 rounded-full bg-white text-[#173F2A] flex items-center justify-center shadow-sm active:scale-95"
              aria-label="Decrease acres"
            >
              <Minus className="w-4 h-4" />
            </button>
            <span className="text-sm font-extrabold text-[#173F2A] min-w-[68px] text-center tabular-nums">
              {acres} {acres === 1 ? 'Acre' : 'Acres'}
            </span>
            <button
              type="button"
              onClick={() => setAcres((a) => Math.min(25, a + 1))}
              className="w-8 h-8 rounded-full bg-white text-[#173F2A] flex items-center justify-center shadow-sm active:scale-95"
              aria-label="Increase acres"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Visual Output Tiles */}
        <div className="grid grid-cols-3 gap-2.5 sm:gap-4">
          <div className="p-3 sm:p-4 rounded-2xl bg-[#EEF5F0] text-center">
            <SackIcon />
            <p className="text-[11px] font-semibold text-[#4A5B51]">
              {language === 'mr' ? 'खते' : language === 'hi' ? 'खाद' : 'Fertilizer'}
            </p>
            <p className="text-lg sm:text-2xl font-extrabold text-[#173F2A] tabular-nums">
              {selectedCrop.npkPerAcre * acres} kg
            </p>
          </div>
          <div className="p-3 sm:p-4 rounded-2xl bg-[#EEF5F0] text-center">
            <BottleIcon />
            <p className="text-[11px] font-semibold text-[#4A5B51]">
              {language === 'mr' ? 'नॅनो युरिया' : language === 'hi' ? 'नैनो यूरिया' : 'Nano Urea'}
            </p>
            <p className="text-lg sm:text-2xl font-extrabold text-[#173F2A] tabular-nums">
              {selectedCrop.nanoUreaPerAcre * acres} Btl
            </p>
          </div>
          <div className="p-3 sm:p-4 rounded-2xl bg-[#EEF5F0] text-center">
            <ShieldPouchIcon />
            <p className="text-[11px] font-semibold text-[#4A5B51]">
              {language === 'mr' ? 'पीक संरक्षण' : language === 'hi' ? 'फसल सुरक्षा' : 'Protection'}
            </p>
            <p className="text-lg sm:text-2xl font-extrabold text-[#173F2A] tabular-nums">
              {selectedCrop.fungicidePerAcre * acres} Pks
            </p>
          </div>
        </div>

        <p className="text-xs sm:text-sm text-[#173F2A] bg-[#FCFCF8] border border-[#173F2A]/10 rounded-xl px-4 py-2.5">
          <strong>Tip:</strong> {selectedCrop.notes}
        </p>

        {/* Quick Recommended Products */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {recommendedProducts.map((p) => (
            <div
              key={p.id}
              className="p-3 rounded-xl bg-[#FCFCF8] border border-[#173F2A]/10 flex items-center justify-between gap-2"
            >
              <div className="min-w-0">
                <p className="text-xs font-bold text-[#25332B] truncate">{getLocalized(p.name)}</p>
                <p className="text-xs font-extrabold text-[#173F2A]">₹{p.price}</p>
              </div>
              <button
                type="button"
                disabled={!p.available || p.stock <= 0}
                onClick={() => addToCart(p, 1)}
                className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-[#173F2A] text-white text-[11px] font-bold hover:bg-[#1F5638] disabled:opacity-40"
              >
                <ShoppingCart className="w-3 h-3" /> Add
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Block 2: Soil Testing Booking */}
      <form
        onSubmit={handleSoilSubmit}
        className="bg-[#FDF9EE] rounded-2xl border border-[#D99B35]/20 p-5 sm:p-7 shadow-card space-y-4"
      >
        <div className="flex items-center gap-4">
          <SoilTestIllustration />
          <div>
            <h2 className="text-lg sm:text-xl font-extrabold text-[#173F2A]">
              {language === 'mr' ? '२. माती परीक्षण बुक करा' : language === 'hi' ? '2. मिट्टी जांच बुक करें' : '2. Book Soil Test'}
            </h2>
            <p className="text-xs sm:text-sm text-[#6B7D72]">
              {language === 'mr'
                ? 'नमुना दुकानात जमा करा किंवा शेतातून पिकअप मागवा.'
                : language === 'hi'
                ? 'नमूना दुकान पर दें या खेत से पिकअप मंगवाएं।'
                : 'Drop sample at shop or request field pickup.'}
            </p>
          </div>
        </div>

        {bookedId && (
          <div className="flex items-center gap-2 rounded-xl bg-[#EEF5F0] border border-[#173F2A]/15 px-4 py-3 text-xs sm:text-sm font-bold text-[#173F2A]">
            <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
            Soil test booked! Ref ID: <span className="font-mono">{bookedId}</span>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input
            required
            type="text"
            autoComplete="name"
            value={soilForm.farmerName}
            onChange={(e) => setSoilForm({ ...soilForm, farmerName: e.target.value })}
            placeholder="Farmer Name *"
            className="px-3.5 py-2.5 rounded-xl bg-[#FCFCF8] border border-[#173F2A]/15 text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#173F2A]/20"
          />
          <input
            required
            type="tel"
            inputMode="numeric"
            autoComplete="tel"
            value={soilForm.mobile}
            onChange={(e) => setSoilForm({ ...soilForm, mobile: e.target.value })}
            placeholder="Mobile Number *"
            className="px-3.5 py-2.5 rounded-xl bg-[#FCFCF8] border border-[#173F2A]/15 text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#173F2A]/20"
          />
          <input
            required
            type="text"
            value={soilForm.village}
            onChange={(e) => setSoilForm({ ...soilForm, village: e.target.value })}
            placeholder="Village / Taluka *"
            className="px-3.5 py-2.5 rounded-xl bg-[#FCFCF8] border border-[#173F2A]/15 text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#173F2A]/20"
          />
          <input
            type="text"
            value={soilForm.crop}
            onChange={(e) => setSoilForm({ ...soilForm, crop: e.target.value })}
            placeholder="Crop"
            className="px-3.5 py-2.5 rounded-xl bg-[#FCFCF8] border border-[#173F2A]/15 text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#173F2A]/20"
          />
          <input
            type="date"
            value={soilForm.preferredDate}
            onChange={(e) => setSoilForm({ ...soilForm, preferredDate: e.target.value })}
            className="px-3.5 py-2.5 rounded-xl bg-[#FCFCF8] border border-[#173F2A]/15 text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#173F2A]/20"
          />
          <select
            value={soilForm.sampleMode}
            onChange={(e) => setSoilForm({ ...soilForm, sampleMode: e.target.value })}
            className="px-3.5 py-2.5 rounded-xl bg-[#FCFCF8] border border-[#173F2A]/15 text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#173F2A]/20"
          >
            <option value="Store Drop-off">Shop Drop-off (Niphad)</option>
            <option value="Field Pickup">Field Sample Pickup</option>
          </select>
        </div>

        <button
          type="submit"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#173F2A] hover:bg-[#1F5638] text-white font-bold text-sm transition-colors active:scale-95"
        >
          <CheckCircle2 className="w-4 h-4" />
          {language === 'mr' ? 'माती परीक्षण बुक करा' : language === 'hi' ? 'मिट्टी जांच बुक करें' : 'Book Soil Test'}
        </button>
      </form>
    </div>
  );
}
