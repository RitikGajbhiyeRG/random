import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, CheckCircle2, ShieldCheck } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useLanguage } from '../../context/LanguageContext';
import heroBannerImg from '../../assets/hero-banner.jpg';
import catMedicinesImg from '../../assets/cat-medicines.jpg';
import catFertilizersImg from '../../assets/cat-fertilizers.jpg';
import catSeedsImg from '../../assets/cat-seeds.jpg';

const CHAPTERS = [
  {
    id: 'origin',
    code: 'CHAPTER 01: ORIGIN',
    shortLabel: {
      en: 'Rooted in Niphad, 2008',
      mr: 'बीज व मातीची नाळ',
      hi: 'बीज और मिट्टी की जड़',
    },
    title: {
      en: 'Started with One Promise to Every Farmer',
      mr: 'विश्वासार्ह शेती, संपन्न शेतकरी',
      hi: 'विश्वसनीय खेती, समृद्ध किसान',
    },
    lead: {
      en: 'Founded near Niphad APMC Market Yard to protect farmers from counterfeit inputs and confusing dosage advice.',
      mr: 'बनावट मालापासून शेतकऱ्यांचे संरक्षण करण्यासाठी आणि अचूक पीक सल्ल्यासाठी २००८ मध्ये स्थापना.',
      hi: 'नकली उत्पादों से किसानों की रक्षा और सही खुराक सलाह के लिए 2008 में निफाड़ में शुरुआत।',
    },
    body: {
      en: 'Led by Pravin Nanhore, Advik Krushi Kendra has grown over 18+ years into a dependable agricultural partner for onion, grape, tomato, cotton, and sugarcane growers across Maharashtra.',
      mr: 'प्रवीण नन्होरे यांच्या मार्गदर्शनाखाली गेली १८+ वर्षे कांदा, द्राक्ष, टोमॅटो, कापूस आणि ऊस उत्पादकांचा विश्वास संपादन केला आहे.',
      hi: 'प्रवीण नन्होरे के नेतृत्व में 18+ वर्षों से प्याज, अंगूर, टमाटर, कपास और गन्ना किसानों का भरोसेमंद केंद्र।',
    },
    metrics: [
      { value: '2008', label: 'Founded' },
      { value: '18+ Yrs', label: 'Field Trust' },
      { value: '12,000+', label: 'Farmers Served' },
    ],
    image: heroBannerImg,
    imageAlt: 'Farmer cradling healthy sprout and soil in sunlight',
    topBadge: { label: 'EST. 2008 • NIPHAD APMC', sub: 'Authorized Regional Dealer' },
    bottomBadge: { title: 'LOCAL HERITAGE', line1: 'Pravin Nanhore', line2: 'Nashik, Maharashtra' },
    cta: { label: 'Explore Products', to: '/products' },
  },
  {
    id: 'verification',
    code: 'CHAPTER 02: VERIFICATION',
    shortLabel: {
      en: 'Verified Genuine Inputs',
      mr: 'प्रमाणित कृषी उत्पादने',
      hi: 'प्रमाणित कृषि उत्पाद',
    },
    title: {
      en: 'Every Pack Checked Before It Reaches You',
      mr: 'प्रत्येक पॅकची बॅच व एक्सपायरी खात्री',
      hi: 'हर पैक की बैच और एक्सपायरी जांच',
    },
    lead: {
      en: 'Direct sourcing from authorized depots of Mahadhan, Bayer, Syngenta, FMC, IFFCO, and Coromandel.',
      mr: 'महाधन, बायर, सिंजेंटा, FMC, इफको व कोरोमंडलच्या अधिकृत डेपोमधून थेट खरेदी.',
      hi: 'महाधन, बायर, सिंजेंटा, FMC, इफको और कोरोमंडल के अधिकृत डिपो से सीधी खरीद।',
    },
    body: {
      en: 'Zero middlemen means zero counterfeit risk. Every fertilizer sack, medicine bottle, and hybrid seed pouch ships with intact company seals, batch traceability, and proper GST billing.',
      mr: 'प्रत्येक खत, कीटकनाशक आणि बियाणे पॅक कंपनी सील, बॅच नंबर आणि GST बिलासह मिळते.',
      hi: 'हर खाद, दवा और बीज पैक कंपनी सील, बैच नंबर और पक्के GST बिल के साथ मिलता है।',
    },
    metrics: [
      { value: '100%', label: 'Genuine Packs' },
      { value: '0%', label: 'Counterfeit Risk' },
      { value: '45+', label: 'Trusted Brands' },
    ],
    image: catMedicinesImg,
    imageAlt: 'Authentic crop protection medicine bottle beside fresh grapevine leaves',
    topBadge: { label: 'BATCH #249A-2026 • CHECKED', sub: 'License Verified Stock' },
    bottomBadge: { title: 'QUALITY AUDIT', line1: 'Seal: Intact', line2: 'Traceability: Confirmed' },
    cta: { label: 'Browse Catalog', to: '/products' },
  },
  {
    id: 'logistics',
    code: 'CHAPTER 03: LOGISTICS',
    shortLabel: {
      en: 'Farm-Gate Delivery',
      mr: 'थेट बांधावर व पिकअप',
      hi: 'सीधे खेत पर डिलीवरी',
    },
    title: {
      en: 'Built for Rural Speed & Zero Wasted Days',
      mr: 'वेळेवर गावात आणि शेतात डिलिव्हरी',
      hi: 'समय पर गाँव और खेत तक डिलीवरी',
    },
    lead: {
      en: 'Order from your phone in two minutes and receive farm-gate dispatch within 24–48 hours or quick counter pickup.',
      mr: 'मोबाईलवरून २ मिनिटांत ऑर्डर करा — २४–४८ तासांत घरपोच किंवा दुकानातून त्वरित पिकअप.',
      hi: 'मोबाइल से 2 मिनट में ऑर्डर करें — 24–48 घंटे में डिलीवरी या दुकान से तुरंत पिकअप।',
    },
    body: {
      en: 'Peak spraying and sowing windows cannot wait. We coordinate local dispatch routes across Nashik, Pune, and Ahilyanagar so your inputs arrive right when your crop needs them.',
      mr: 'फवारणी व पेरणीच्या काळात वेळ महत्त्वाची असते. आम्ही वेळेवर डिस्पॅचची पूर्ण काळजी घेतो.',
      hi: 'बुवाई और छिड़काव के समय में देरी न हो, इसलिए हम तेज़ डिस्पैच सुनिश्चित करते हैं।',
    },
    metrics: [
      { value: '24–48h', label: 'Dispatch' },
      { value: '₹0', label: 'Store Pickup' },
      { value: 'GST', label: 'Digital Invoice' },
    ],
    image: catFertilizersImg,
    imageAlt: 'Balanced NPK fertilizer granules in burlap sack beside green sprout',
    topBadge: { label: 'DISPATCH STATUS • READY', sub: 'Same-Day Packing Desk' },
    bottomBadge: { title: 'COVERAGE', line1: 'Nashik • Pune', line2: 'Ahilyanagar Belt' },
    cta: { label: 'Contact Dispatch', to: '/contact' },
  },
  {
    id: 'impact',
    code: 'CHAPTER 04: IMPACT',
    shortLabel: {
      en: 'Prosperous Harvests',
      mr: 'समृद्ध शेतकरी, उज्ज्वल भविष्य',
      hi: 'समृद्ध किसान, उज्ज्वल भविष्य',
    },
    title: {
      en: 'Bridging Soil Science & Local Care',
      mr: 'आधुनिक कृषी विज्ञान आणि आपुलकीचा सल्ला',
      hi: 'आधुनिक कृषि विज्ञान और भरोसा',
    },
    lead: {
      en: 'We measure our success not by sales volume, but by healthier soil, higher yields, and confident growers.',
      mr: 'केवळ विक्री नाही, तर निरोगी माती आणि भरघोस उत्पन्न हेच आमचे खरे यश आहे.',
      hi: 'सिर्फ बिक्री नहीं, बल्कि स्वस्थ मिट्टी और बेहतर पैदावार ही हमारी असली सफलता है।',
    },
    body: {
      en: 'Through our Krushi Doctor dosage calculator, soil testing desk, and direct WhatsApp guidance in Marathi, Hindi, and English, every grower gets clear answers before spending a rupee.',
      mr: 'कृषी डॉक्टर कॅल्क्युलेटर, माती परीक्षण आणि मराठी-हिंदी-इंग्रजी मार्गदर्शनाद्वारे प्रत्येक शेतकऱ्याला अचूक साथ.',
      hi: 'कृषि डॉक्टर कैलकुलेटर, मिट्टी जांच और सीधा व्हाट्सएप मार्गदर्शन हर किसान के लिए उपलब्ध।',
    },
    metrics: [
      { value: '4.9/5', label: 'Farmer Rating' },
      { value: '95%+', label: 'Seed Germination' },
      { value: '3 Lang', label: 'MR • HI • EN' },
    ],
    image: catSeedsImg,
    imageAlt: 'Certified hybrid seeds in wooden bowls on fertile soil',
    topBadge: { label: 'LAB TESTED • CERTIFIED', sub: 'High-Yield Seed Lots' },
    bottomBadge: { title: 'CROP CARE', line1: 'Moisture: Optimal', line2: 'Purity: 98.5%+' },
    cta: { label: 'Try Krushi Doctor', to: '/advisory' },
  },
];

export function AboutPage() {
  const { settings } = useApp();
  const { language, getLocalized } = useLanguage();
  const [activeIdx, setActiveIdx] = useState(0);

  const active = CHAPTERS[activeIdx];
  const progressPct = (activeIdx / (CHAPTERS.length - 1)) * 100;

  return (
    <div className="bg-[#EAF1E6] pb-12 lg:pb-0 lg:min-h-[calc(100dvh-75px)] lg:flex lg:flex-col lg:justify-center">
      <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pt-6 sm:pt-7 lg:py-3 space-y-5 lg:space-y-4 xl:space-y-6">
        {/* Clean Light-Theme Editorial Header */}
        <header className="text-center max-w-4xl mx-auto space-y-1">
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#D99B35] leading-tight">
            {language === 'mr'
              ? 'आमचा प्रवास आणि ध्येय'
              : language === 'hi'
              ? 'हमारा सफ़र और उद्देश्य'
              : 'Our Founding Story & Mission'}
          </p>
          <h1 className="font-serif text-2xl sm:text-3xl lg:text-[29px] xl:text-[34px] font-semibold text-[#173F2A] leading-tight tracking-tight text-balance">
            {language === 'mr'
              ? 'शेतकऱ्यांच्या विश्वासाचा नवा अध्याय.'
              : language === 'hi'
              ? 'किसानों के भरोसे का नया अध्याय।'
              : 'Building Maharashtra’s Most Trusted Agri-Supply Network.'}
          </h1>
          <p className="text-xs text-[#4A5B51] max-w-xl mx-auto leading-tight">
            {settings.shopName} • Niphad, Nashik • Since 2008
          </p>
        </header>

        {/* Interactive Vertical-Node Timeline (Left) + Content & Photo Card (Right) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-7 items-stretch">
          {/* LEFT: Vertical Nodes Timeline (hover or click to switch) */}
          <aside className="lg:col-span-4 flex flex-col justify-center">
            <div className="relative pl-8 sm:pl-9">
              {/* Background Vertical Track + Animated Active Progress Fill */}
              <div
                aria-hidden="true"
                className="absolute left-[11px] top-[28px] bottom-[28px] w-[2px] rounded-full bg-[#173F2A]/15 overflow-hidden"
              >
                <div
                  className="w-full rounded-full bg-[#173F2A] transition-all duration-300"
                  style={{ height: `${progressPct}%` }}
                />
              </div>

              <div className="flex flex-col gap-2">
                {CHAPTERS.map((chap, idx) => {
                  const isActive = idx === activeIdx;
                  const isPast = idx < activeIdx;
                  return (
                    <button
                      key={chap.id}
                      type="button"
                      aria-pressed={isActive}
                      onMouseEnter={() => setActiveIdx(idx)}
                      onFocus={() => setActiveIdx(idx)}
                      onClick={() => setActiveIdx(idx)}
                      className={`relative w-full text-left rounded-2xl px-4 py-2.5 transition-all border cursor-pointer ${
                        isActive
                          ? 'bg-[#FAFBF6] border-[#173F2A]/20 shadow-card'
                          : 'bg-transparent border-transparent hover:bg-[#DFE9DA]/80'
                      }`}
                    >
                      {/* Timeline Node Dot */}
                      <span
                        aria-hidden="true"
                        className={`absolute -left-[29px] sm:-left-[33px] top-1/2 -translate-y-1/2 w-4 h-4 rounded-full border-2 flex items-center justify-center transition-all ${
                          isActive
                            ? 'bg-[#173F2A] border-[#D99B35] ring-4 ring-[#D99B35]/25 scale-110'
                            : isPast
                            ? 'bg-[#173F2A] border-[#173F2A]'
                            : 'bg-[#EAF1E6] border-[#173F2A]/30'
                        }`}
                      >
                        {isActive && <span className="w-1.5 h-1.5 rounded-full bg-[#FAE9C6]" />}
                      </span>

                      <span
                        className={`block text-[10px] font-extrabold uppercase tracking-[0.14em] leading-tight ${
                          isActive ? 'text-[#D99B35]' : 'text-[#6B7D72]'
                        }`}
                      >
                        {chap.code}
                      </span>
                      <span
                        className={`block text-[13px] sm:text-sm mt-0.5 leading-snug ${
                          isActive
                            ? 'font-bold text-[#173F2A]'
                            : 'font-semibold text-[#4A5B51]'
                        }`}
                      >
                        {getLocalized(chap.shortLabel)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </aside>

          {/* RIGHT: Active Chapter Content Card + Visual Card */}
          <div className="lg:col-span-8 flex flex-col justify-center">
            <AnimatePresence mode="wait">
              <motion.div
                key={active.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2, ease: 'easeOut' }}
                className="grid grid-cols-1 md:grid-cols-12 gap-4 items-stretch"
              >
                {/* Story & Metrics Card */}
                <div className="md:col-span-7 bg-white rounded-3xl border border-[#173F2A]/10 shadow-card p-5 flex flex-col justify-between lg:min-h-[320px] xl:min-h-[355px]">
                  <div>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EEF5F0] px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#173F2A]">
                      <ShieldCheck className="w-3 h-3 text-[#D99B35]" />
                      {active.code}
                    </span>

                    <h2 className="font-serif text-lg sm:text-xl lg:text-[22px] font-semibold text-[#173F2A] leading-snug mt-2.5">
                      {getLocalized(active.title)}
                    </h2>

                    <p className="text-[13px] font-semibold text-[#25332B] leading-snug mt-2">
                      {getLocalized(active.lead)}
                    </p>

                    <p className="text-xs text-[#4A5B51] leading-relaxed mt-1.5">
                      {getLocalized(active.body)}
                    </p>
                  </div>

                  <div className="mt-3.5 space-y-3">
                    <div className="grid grid-cols-3 gap-2">
                      {active.metrics.map((m) => (
                        <div
                          key={m.label}
                          className="rounded-xl bg-[#F5F3E9] border border-[#173F2A]/5 px-2 py-2 text-center"
                        >
                          <div className="text-sm sm:text-[15px] font-extrabold text-[#173F2A] leading-tight">
                            {m.value}
                          </div>
                          <div className="text-[10px] font-medium text-[#6B7D72] mt-0.5 leading-tight">
                            {m.label}
                          </div>
                        </div>
                      ))}
                    </div>

                    <Link
                      to={active.cta.to}
                      className="inline-flex items-center gap-2 rounded-full border border-[#173F2A]/20 bg-[#173F2A] hover:bg-[#1F5638] text-white px-4 py-2 text-xs font-bold transition-colors active:scale-95"
                    >
                      {active.cta.label}
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>

                {/* Photo Proof Card with Subtle Overlay Badges */}
                <div className="md:col-span-5 relative rounded-3xl overflow-hidden border border-[#173F2A]/10 shadow-card bg-[#F5F3E9] min-h-[240px] md:min-h-full">
                  <img
                    src={active.image}
                    alt={active.imageAlt}
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 pointer-events-none"
                    style={{
                      background:
                        'linear-gradient(180deg, rgba(11,31,21,0.22) 0%, rgba(11,31,21,0) 40%, rgba(11,31,21,0.48) 100%)',
                    }}
                  />

                  {/* Top Floating Verification Pill */}
                  <div className="relative z-10 m-3 rounded-2xl bg-white/95 backdrop-blur-md border border-[#173F2A]/10 px-3 py-2 shadow-md max-w-[92%] ml-auto">
                    <div className="flex items-center gap-1.5 text-[10px] font-extrabold tracking-wide text-[#173F2A]">
                      <CheckCircle2 className="w-3 h-3 text-emerald-700 shrink-0" />
                      <span className="truncate">{active.topBadge.label}</span>
                    </div>
                    <p className="text-[10px] font-medium text-[#4A5B51] mt-0.5 leading-tight">
                      {active.topBadge.sub}
                    </p>
                  </div>

                  {/* Bottom Floating Audit Pill */}
                  <div className="absolute bottom-3 left-3 right-3 sm:right-auto z-10 rounded-2xl bg-white/95 backdrop-blur-md border border-[#173F2A]/10 px-3 py-2 shadow-md sm:min-w-[155px]">
                    <div className="text-[9px] font-extrabold uppercase tracking-[0.12em] text-[#D99B35]">
                      {active.bottomBadge.title}
                    </div>
                    <div className="text-xs font-bold text-[#173F2A] leading-tight mt-0.5">
                      {active.bottomBadge.line1}
                    </div>
                    <div className="text-[10px] text-[#4A5B51] leading-tight">
                      {active.bottomBadge.line2}
                    </div>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}
