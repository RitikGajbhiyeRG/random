import React, { useState } from 'react';
import { Calculator, Sprout, FlaskConical, BookOpen, ShoppingCart, CheckCircle2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useLanguage } from '../../context/LanguageContext';
import { Badge, getStatusVariant } from '../../components/ui/Badge';

const CROP_DOSAGES = {
  onion: {
    name: 'Onion (कांदा / प्याज)',
    npkPerAcre: 5,
    nanoUreaPerAcre: 1,
    fungicidePerAcre: 1,
    recommendedIds: ['prod-1', 'prod-2', 'prod-10'],
    notes: 'Apply 5 kg NPK 19:19:19 per acre via drip at 25–40 DAT, plus 500 ml Nano Urea foliar spray at bulb initiation.',
  },
  tomato: {
    name: 'Tomato (टोमॅटो / टमाटर)',
    npkPerAcre: 4,
    nanoUreaPerAcre: 1,
    fungicidePerAcre: 1,
    recommendedIds: ['prod-1', 'prod-4', 'prod-6'],
    notes: 'Use 4 kg NPK 19:19:19 per acre at flowering, and 100g Nativo per acre preventively against early blight.',
  },
  cotton: {
    name: 'Cotton (कापूस / कपास)',
    npkPerAcre: 50,
    nanoUreaPerAcre: 1,
    fungicidePerAcre: 1,
    recommendedIds: ['prod-5', 'prod-3', 'prod-7'],
    notes: 'Basal dose 50 kg DAP per acre at sowing. Spray 60 ml Coragen per acre at square formation for bollworm control.',
  },
  soybean: {
    name: 'Soybean (सोयाबीन)',
    npkPerAcre: 50,
    nanoUreaPerAcre: 1,
    fungicidePerAcre: 1,
    recommendedIds: ['prod-13', 'prod-5', 'prod-2'],
    notes: 'Use 30 kg certified JS-335 seeds per acre with 50 kg DAP basal dose and 1 bottle Nano Urea at 35 days.',
  },
};

const ADVISORY_ARTICLES = [
  {
    tag: 'Pest Management',
    title: 'Preventing Purple Blotch & Thrips in Kharif Onion',
    summary:
      'High humidity triggers Purple Blotch and Thrips simultaneously. Alternate systemic fungicides with sticker-spreader and spray during cool morning hours.',
    crops: 'Onion, Garlic',
  },
  {
    tag: 'Nutrient Science',
    title: 'Why Nano Urea + 19:19:19 Boosts Yield Without Soil Hardening',
    summary:
      'Replacing excessive granular urea with foliar Nano Urea at active tillering improves nitrogen uptake up to 80% and prevents rank vegetative growth.',
    crops: 'Cotton, Wheat, Sugarcane',
  },
  {
    tag: 'Disease Alert',
    title: 'Early Blight & Leaf Curl Virus Control in Hybrid Tomato',
    summary:
      'Install yellow sticky traps (8/acre) from day 10 and maintain balanced Boron + Calcium nutrition to prevent flower drop and fruit cracking.',
    crops: 'Tomato, Chilli',
  },
];

export function AdvisoryPage() {
  const { products, addToCart, soilBookings, addSoilBooking } = useApp();
  const { getLocalized } = useLanguage();

  const [cropKey, setCropKey] = useState('onion');
  const [acres, setAcres] = useState(2);

  const [soilForm, setSoilForm] = useState({
    farmerName: '',
    mobile: '',
    village: '',
    crop: 'Onion',
    acreage: '3 Acres',
    preferredDate: '2026-12-29',
    sampleMode: 'Store Drop-off',
  });

  const selectedCrop = CROP_DOSAGES[cropKey];
  const recommendedProducts = products.filter((p) => selectedCrop.recommendedIds.includes(p.id));

  const handleSoilSubmit = (e) => {
    e.preventDefault();
    if (!soilForm.farmerName.trim() || !soilForm.mobile.trim() || !soilForm.village.trim()) return;
    addSoilBooking(soilForm);
    setSoilForm({
      farmerName: '',
      mobile: '',
      village: '',
      crop: 'Onion',
      acreage: '3 Acres',
      preferredDate: '2026-12-29',
      sampleMode: 'Store Drop-off',
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-10 sm:space-y-14">
      {/* Header */}
      <div className="bg-[#173F2A] text-white rounded-2xl sm:rounded-3xl p-5 sm:p-8 lg:p-10 flex flex-col md:flex-row md:items-center justify-between gap-4 sm:gap-6 shadow-card">
        <div className="max-w-2xl">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#D99B35]/20 text-[#FAE9C6] text-[11px] sm:text-xs font-bold mb-3">
            <Sprout className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#D99B35]" />
            Krushi Doctor • Scientific Agronomy Desk
          </span>
          <h1 className="text-xl sm:text-3xl lg:text-4xl font-extrabold leading-tight">
            Crop Dosage Calculator, Advisory & Soil Testing
          </h1>
          <p className="text-xs sm:text-base text-[#D5E6DB] mt-2">
            Calculate exact fertilizer & medicine quantities per acre, read seasonal crop care guides, or book a soil health test.
          </p>
        </div>
      </div>

      {/* 1. Crop & Dosage Calculator */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white rounded-2xl border border-[#173F2A]/10 p-6 sm:p-8 shadow-card space-y-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#EEF5F0] text-[#173F2A] flex items-center justify-center">
              <Calculator className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-extrabold text-[#173F2A]">Crop & Dosage Calculator</h2>
              <p className="text-xs text-[#6B7D72]">Select your crop and farm area in acres</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-[#25332B] mb-1.5">Select Crop</label>
              <select
                value={cropKey}
                onChange={(e) => setCropKey(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FCFCF8] border border-[#173F2A]/20 text-base sm:text-sm font-semibold"
              >
                {Object.entries(CROP_DOSAGES).map(([key, val]) => (
                  <option key={key} value={key}>
                    {val.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#25332B] mb-1.5">
                Farm Area (Acres): <span className="text-[#173F2A]">{acres} Acres</span>
              </label>
              <input
                type="range"
                min={1}
                max={25}
                value={acres}
                onChange={(e) => setAcres(Number(e.target.value))}
                className="w-full accent-[#173F2A] mt-2"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2.5 sm:gap-4">
            <div className="p-3 sm:p-4 rounded-xl bg-[#F5F3E9] border border-[#173F2A]/10 text-center sm:text-left">
              <p className="text-[10px] sm:text-xs text-[#6B7D72] font-semibold">Fertilizer</p>
              <p className="text-lg sm:text-2xl font-extrabold text-[#173F2A] mt-0.5 tabular-nums">
                {selectedCrop.npkPerAcre * acres} kg
              </p>
            </div>
            <div className="p-3 sm:p-4 rounded-xl bg-[#F5F3E9] border border-[#173F2A]/10 text-center sm:text-left">
              <p className="text-[10px] sm:text-xs text-[#6B7D72] font-semibold">Nano Urea</p>
              <p className="text-lg sm:text-2xl font-extrabold text-[#173F2A] mt-0.5 tabular-nums">
                {selectedCrop.nanoUreaPerAcre * acres} Btl
              </p>
            </div>
            <div className="p-3 sm:p-4 rounded-xl bg-[#F5F3E9] border border-[#173F2A]/10 text-center sm:text-left">
              <p className="text-[10px] sm:text-xs text-[#6B7D72] font-semibold">Protection</p>
              <p className="text-lg sm:text-2xl font-extrabold text-[#173F2A] mt-0.5 tabular-nums">
                {selectedCrop.fungicidePerAcre * acres} Pks
              </p>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[#EEF5F0] border border-[#ABD0B9] text-sm text-[#173F2A]">
            <strong>Agronomist Note:</strong> {selectedCrop.notes}
          </div>
        </div>

        {/* Recommended Inputs */}
        <div className="bg-white rounded-2xl border border-[#173F2A]/10 p-6 shadow-card space-y-4">
          <h3 className="text-base font-extrabold text-[#173F2A]">Recommended Inputs</h3>
          <div className="space-y-3">
            {recommendedProducts.map((p) => (
              <div
                key={p.id}
                className="p-3.5 rounded-xl bg-[#FCFCF8] border border-[#173F2A]/10 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[#25332B] truncate">{getLocalized(p.name)}</p>
                  <p className="text-xs font-extrabold text-[#173F2A] mt-0.5">₹{p.price}</p>
                </div>
                <button
                  type="button"
                  disabled={!p.available || p.stock <= 0}
                  onClick={() => addToCart(p, 1)}
                  className="shrink-0 inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#173F2A] text-white text-xs font-bold hover:bg-[#1F5638] disabled:opacity-40"
                >
                  <ShoppingCart className="w-3.5 h-3.5" /> Add
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 2. Krushi Doctor Advisory Articles */}
      <section className="space-y-6">
        <div className="flex items-center gap-2.5">
          <BookOpen className="w-5 h-5 text-[#D99B35]" />
          <h2 className="text-2xl font-extrabold text-[#173F2A]">Krushi Doctor Field Guides</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {ADVISORY_ARTICLES.map((art) => (
            <div
              key={art.title}
              className="bg-white rounded-2xl p-6 border border-[#173F2A]/10 shadow-card flex flex-col justify-between"
            >
              <div>
                <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#EEF5F0] text-[#173F2A] text-[11px] font-bold">
                  {art.tag}
                </span>
                <h3 className="text-base font-extrabold text-[#173F2A] mt-3">{art.title}</h3>
                <p className="text-sm text-[#4A5B51] mt-2 leading-relaxed">{art.summary}</p>
              </div>
              <p className="text-xs font-semibold text-[#D99B35] mt-4 pt-3 border-t border-[#173F2A]/10">
                Applicable Crops: {art.crops}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Soil Testing Booking */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <form
          onSubmit={handleSoilSubmit}
          className="bg-white rounded-2xl border border-[#173F2A]/10 p-6 sm:p-8 shadow-card space-y-4"
        >
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-[#FDF6E7] text-[#D99B35] flex items-center justify-center">
              <FlaskConical className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-extrabold text-[#173F2A]">
                Book Soil Testing (माती परीक्षण बुकिंग)
              </h2>
              <p className="text-xs text-[#6B7D72]">pH, EC, Organic Carbon & NPK Micronutrient Report</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold mb-1">Farmer Name *</label>
              <input
                required
                type="text"
                autoComplete="name"
                value={soilForm.farmerName}
                onChange={(e) => setSoilForm({ ...soilForm, farmerName: e.target.value })}
                placeholder="Full Name"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#173F2A]/15 text-base sm:text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Mobile Number *</label>
              <input
                required
                type="tel"
                inputMode="numeric"
                autoComplete="tel"
                value={soilForm.mobile}
                onChange={(e) => setSoilForm({ ...soilForm, mobile: e.target.value })}
                placeholder="10-digit mobile"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#173F2A]/15 text-base sm:text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Village / Taluka *</label>
              <input
                required
                type="text"
                value={soilForm.village}
                onChange={(e) => setSoilForm({ ...soilForm, village: e.target.value })}
                placeholder="e.g. Niphad"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#173F2A]/15 text-base sm:text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Next Planned Crop</label>
              <input
                type="text"
                value={soilForm.crop}
                onChange={(e) => setSoilForm({ ...soilForm, crop: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#173F2A]/15 text-base sm:text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Preferred Date</label>
              <input
                type="date"
                value={soilForm.preferredDate}
                onChange={(e) => setSoilForm({ ...soilForm, preferredDate: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#173F2A]/15 text-base sm:text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Sample Mode</label>
              <select
                value={soilForm.sampleMode}
                onChange={(e) => setSoilForm({ ...soilForm, sampleMode: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#173F2A]/15 text-base sm:text-sm"
              >
                <option value="Store Drop-off">Store Drop-off (Niphad)</option>
                <option value="Field Pickup">Field Sample Pickup</option>
              </select>
            </div>
          </div>

          <button
            type="submit"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#173F2A] hover:bg-[#1F5638] text-white font-bold text-sm"
          >
            <CheckCircle2 className="w-4 h-4" />
            Confirm Soil Test Booking (Demo)
          </button>
        </form>

        <div className="bg-white rounded-2xl border border-[#173F2A]/10 p-6 shadow-card space-y-4">
          <h3 className="text-base font-extrabold text-[#173F2A]">Recent Soil Test Bookings</h3>
          <div className="space-y-3">
            {soilBookings.map((b) => (
              <div
                key={b.id}
                className="p-4 rounded-xl bg-[#FCFCF8] border border-[#173F2A]/10 flex flex-wrap items-center justify-between gap-2.5"
              >
                <div className="min-w-0">
                  <p className="font-mono text-xs font-bold text-[#173F2A]">{b.id}</p>
                  <p className="text-sm font-bold text-[#25332B]">
                    {b.farmerName} ({b.village})
                  </p>
                  <p className="text-xs text-[#6B7D72]">
                    {b.crop} • {b.sampleMode} • {b.preferredDate}
                  </p>
                </div>
                <Badge variant={getStatusVariant(b.status === 'Scheduled' ? 'Confirmed' : 'Delivered')}>
                  {b.status}
                </Badge>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
