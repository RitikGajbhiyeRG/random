import React, { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { gsap, prefersReducedMotion } from '../../utils/gsap';

function FarmerCircleEmblem() {
  return (
    <svg
      viewBox="0 0 180 156"
      className="w-36 h-32 sm:w-44 sm:h-36 md:w-48 md:h-40 mx-auto block"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="emblemHalo" cx="50%" cy="52%" r="48%">
          <stop offset="0%" stopColor="#FDF6E7" />
          <stop offset="70%" stopColor="#EEF5F0" />
          <stop offset="100%" stopColor="#FCFCF8" stopOpacity="0" />
        </radialGradient>
        <clipPath id="farmerCircleClip">
          <circle cx="90" cy="82" r="49" />
        </clipPath>
      </defs>

      {/* Soft ambient circular glow */}
      <circle cx="90" cy="82" r="62" fill="url(#emblemHalo)" />

      {/* Left Lush Leafy Branch */}
      <g data-splash="leaf-left" style={{ transformOrigin: '54px 104px' }}>
        <path
          d="M58 118 Q26 88 26 42"
          fill="none"
          stroke="#173F2A"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <path d="M26 42 Q12 36 16 24 Q30 28 26 42 Z" fill="#1E6B3A" />
        <path d="M30 58 Q10 56 12 44 Q28 44 30 58 Z" fill="#2E8A4A" />
        <path d="M32 54 Q44 38 40 26 Q28 36 32 54 Z" fill="#3B9B54" />
        <path d="M38 78 Q18 78 20 66 Q34 65 38 78 Z" fill="#267A42" />
        <path d="M40 76 Q54 64 52 52 Q38 58 40 76 Z" fill="#4BA85C" />
        <path d="M48 98 Q30 98 32 86 Q45 86 48 98 Z" fill="#1E6B3A" />
      </g>

      {/* Right Lush Leafy Branch */}
      <g data-splash="leaf-right" style={{ transformOrigin: '126px 104px' }}>
        <path
          d="M122 118 Q154 88 154 42"
          fill="none"
          stroke="#173F2A"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <path d="M154 42 Q168 36 164 24 Q150 28 154 42 Z" fill="#1E6B3A" />
        <path d="M150 58 Q170 56 168 44 Q152 44 150 58 Z" fill="#2E8A4A" />
        <path d="M148 54 Q136 38 140 26 Q152 36 148 54 Z" fill="#3B9B54" />
        <path d="M142 78 Q162 78 160 66 Q146 65 142 78 Z" fill="#267A42" />
        <path d="M140 76 Q126 64 128 52 Q142 58 140 76 Z" fill="#4BA85C" />
        <path d="M132 98 Q150 98 148 86 Q135 86 132 98 Z" fill="#1E6B3A" />
      </g>

      {/* Circular Frame Ring */}
      <circle cx="90" cy="82" r="51" fill="#FCFCF8" stroke="#173F2A" strokeWidth="2.8" />
      <circle cx="90" cy="82" r="49" fill="#F4F9F2" />

      {/* Clipped Friendly Farmer Portrait inside Circle */}
      <g clipPath="url(#farmerCircleClip)">
        {/* Subtle sunlit backdrop inside circle */}
        <circle cx="90" cy="70" r="32" fill="#FDF3D7" opacity="0.85" />

        {/* White Kurta Shoulders & Torso */}
        <path
          d="M46 134 C48 106 65 94 90 94 C115 94 132 106 134 134 Z"
          fill="#FFFFFF"
          stroke="#173F2A"
          strokeWidth="2.2"
        />

        {/* Forest-Green Farmer Apron / Overalls */}
        <path
          d="M66 96 L72 96 L74 114 L106 114 L108 96 L114 96 L118 134 L62 134 Z"
          fill="#267A42"
          stroke="#173F2A"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <rect x="74" y="109" width="32" height="26" rx="4" fill="#1E6B3A" stroke="#173F2A" strokeWidth="1.8" />
        {/* Brass buttons */}
        <circle cx="77" cy="113" r="2.2" fill="#EBB95A" />
        <circle cx="103" cy="113" r="2.2" fill="#EBB95A" />
        {/* Warm golden harvest pocket / wheat accent */}
        <path
          d="M84 126 Q90 116 96 126"
          fill="none"
          stroke="#EBB95A"
          strokeWidth="2.6"
          strokeLinecap="round"
        />

        {/* Neck */}
        <rect x="82" y="84" width="16" height="15" rx="6" fill="#E2AC7F" stroke="#173F2A" strokeWidth="1.8" />

        {/* Ears */}
        <circle cx="67" cy="69" r="5" fill="#E2AC7F" stroke="#173F2A" strokeWidth="1.8" />
        <circle cx="113" cy="69" r="5" fill="#E2AC7F" stroke="#173F2A" strokeWidth="1.8" />

        {/* Friendly Face */}
        <ellipse cx="90" cy="69" rx="22" ry="23" fill="#EDBB8F" stroke="#173F2A" strokeWidth="2.2" />

        {/* Eyes & Eyebrows */}
        <path d="M77 62 Q82 59 86 62" fill="none" stroke="#3D2616" strokeWidth="2" strokeLinecap="round" />
        <path d="M94 62 Q98 59 103 62" fill="none" stroke="#3D2616" strokeWidth="2" strokeLinecap="round" />
        <circle cx="82" cy="67" r="2.4" fill="#2B1B10" />
        <circle cx="98" cy="67" r="2.4" fill="#2B1B10" />
        {/* Warm rosy cheeks */}
        <ellipse cx="75" cy="74" rx="4" ry="2.2" fill="#E89A7B" opacity="0.55" />
        <ellipse cx="105" cy="74" rx="4" ry="2.2" fill="#E89A7B" opacity="0.55" />
        {/* Nose */}
        <path d="M90 68 Q92 73 88 74" fill="none" stroke="#9C6B43" strokeWidth="1.6" strokeLinecap="round" />
        {/* Friendly Indian Mustache & Smile */}
        <path
          d="M79 79 Q85 75 90 79 Q95 75 101 79"
          fill="none"
          stroke="#3D2616"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
        <path
          d="M83 83 Q90 88 97 83"
          fill="none"
          stroke="#7A3A24"
          strokeWidth="2"
          strokeLinecap="round"
        />

        {/* Sunlit Golden-Straw Hat */}
        <ellipse cx="90" cy="49" rx="34" ry="10.5" fill="#F0BA52" stroke="#173F2A" strokeWidth="2.2" />
        <path
          d="M68 48 C68 30 78 24 90 24 C102 24 112 30 112 48 Z"
          fill="#E5A23A"
          stroke="#173F2A"
          strokeWidth="2.2"
        />
        {/* Forest Green Hat Band */}
        <path
          d="M68 44 Q90 50 112 44"
          fill="none"
          stroke="#173F2A"
          strokeWidth="5"
          strokeLinecap="round"
        />
      </g>

      {/* Crisp Outer Accent Ring */}
      <circle cx="90" cy="82" r="51" fill="none" stroke="#173F2A" strokeWidth="2.8" />
    </svg>
  );
}

const SPLASH_KEY = 'akk_splash_seen';

export function SplashScreen() {
  const { pathname } = useLocation();
  const isAdminRoute = pathname.startsWith('/admin');

  const [visible, setVisible] = useState(() => {
    if (typeof window === 'undefined') return false;
    if (window.location.pathname.startsWith('/admin')) return false;
    try {
      return !sessionStorage.getItem(SPLASH_KEY);
    } catch {
      return true;
    }
  });

  const rootRef = useRef(null);
  const finishedRef = useRef(false);

  const dismiss = () => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    try {
      sessionStorage.setItem(SPLASH_KEY, '1');
    } catch {
      // ignore storage errors
    }
    if (!rootRef.current || prefersReducedMotion()) {
      setVisible(false);
      return;
    }
    gsap.to(rootRef.current, {
      opacity: 0,
      scale: 1.02,
      duration: 0.48,
      ease: 'power2.inOut',
      onComplete: () => setVisible(false),
    });
  };

  useEffect(() => {
    if (!visible || isAdminRoute || !rootRef.current) return undefined;

    if (prefersReducedMotion()) {
      dismiss();
      return undefined;
    }

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        onComplete: () => {
          dismiss();
        },
      });

      // Gentle misty hills rise with layered parallax depth
      tl.fromTo(
        '[data-splash="hill-far"]',
        { y: 40, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.65, ease: 'power3.out' },
        0
      )
        .fromTo(
          '[data-splash="hill-mid"]',
          { y: 55, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.65, ease: 'power3.out' },
          0.1
        )
        .fromTo(
          '[data-splash="hill-front"]',
          { y: 65, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.65, ease: 'power3.out' },
          0.18
        )
        // Center circular farmer emblem entrance + gentle leaf unfurl
        .fromTo(
          '[data-splash="logo"]',
          { scale: 0.72, y: 18, opacity: 0 },
          { scale: 1, y: 0, opacity: 1, duration: 0.65, ease: 'back.out(1.7)' },
          0.1
        )
        .fromTo(
          '[data-splash="leaf-left"]',
          { rotate: 14, scale: 0.85, opacity: 0 },
          { rotate: 0, scale: 1, opacity: 1, duration: 0.6, ease: 'back.out(1.4)' },
          0.26
        )
        .fromTo(
          '[data-splash="leaf-right"]',
          { rotate: -14, scale: 0.85, opacity: 0 },
          { rotate: 0, scale: 1, opacity: 1, duration: 0.6, ease: 'back.out(1.4)' },
          0.26
        )
        // Marathi & English brand titles stagger up smoothly
        .fromTo(
          '[data-splash="title-mr"]',
          { y: 16, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.48, ease: 'power2.out' },
          0.34
        )
        .fromTo(
          '[data-splash="title-en"]',
          { y: 12, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.42, ease: 'power2.out' },
          0.46
        )
        .fromTo(
          '[data-splash="tagline"]',
          { y: 10, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.4, ease: 'power2.out' },
          0.56
        )
        // Sleek loading hairline fills steadily across ~2.1s
        .fromTo(
          '[data-splash="bar"]',
          { scaleX: 0 },
          { scaleX: 1, duration: 2.1, ease: 'power1.inOut' },
          0.35
        )
        // Brief poised hold before smooth curtain fade-out (~2.8s total before exit)
        .to({}, { duration: 0.35 });
    }, rootRef);

    return () => {
      document.body.style.overflow = prevOverflow;
      ctx.revert();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible, isAdminRoute]);

  if (!visible || isAdminRoute) return null;

  return (
    <div
      ref={rootRef}
      role="status"
      aria-label="Loading Advik Krushi Kendra"
      onClick={dismiss}
      className="fixed inset-0 z-[100] flex flex-col justify-between overflow-hidden select-none cursor-pointer"
      style={{
        background: 'linear-gradient(180deg, #FFFFFF 0%, #FCFCF8 56%, #EEF5F0 100%)',
      }}
    >
      {/* Top Safe Spacer */}
      <div className="h-[10vh] sm:h-[12vh] shrink-0" />

      {/* Center Brand Identity Block */}
      <div className="relative z-10 flex flex-col items-center justify-center text-center px-6 -mt-6 sm:-mt-8">
        <div data-splash="logo" className="mb-2 sm:mb-3">
          <FarmerCircleEmblem />
        </div>

        <h1
          data-splash="title-mr"
          className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-[#173F2A] tracking-tight leading-tight"
        >
          अद्विक कृषी केंद्र
        </h1>

        <p
          data-splash="title-en"
          className="text-sm sm:text-base md:text-lg font-bold text-[#173F2A]/90 mt-1.5 tracking-wide"
        >
          Advik Krushi Kendra
        </p>

        <p
          data-splash="tagline"
          className="text-xs sm:text-sm font-medium text-[#4A5B51] mt-2"
        >
          आपला विश्वास, आमची सेवा
        </p>

        {/* Subtle Progress Hairline */}
        <div className="mt-6 w-36 sm:w-44 h-[3px] rounded-full bg-[#173F2A]/10 overflow-hidden">
          <div
            data-splash="bar"
            className="h-full w-full origin-left rounded-full"
            style={{
              background: 'linear-gradient(90deg, #173F2A 0%, #2E754D 65%, #D99B35 100%)',
            }}
          />
        </div>
      </div>

      {/* Bottom Watercolor-Style Rolling Green Hills & Farmhouse Illustration */}
      <div className="relative w-full h-[30vh] min-h-[190px] max-h-[300px] shrink-0 pointer-events-none">
        <svg
          viewBox="0 0 1440 340"
          preserveAspectRatio="xMidYMax slice"
          className="w-full h-full block"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="spHillFar" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#DCECE1" stopOpacity="0.95" />
              <stop offset="100%" stopColor="#B8D8C2" />
            </linearGradient>
            <linearGradient id="spHillMid" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#8EC27E" />
              <stop offset="100%" stopColor="#5D9E52" />
            </linearGradient>
            <linearGradient id="spFieldFront" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#6DAF4C" />
              <stop offset="55%" stopColor="#45853B" />
              <stop offset="100%" stopColor="#1D542E" />
            </linearGradient>
            <linearGradient id="spRoof" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#D67C46" />
              <stop offset="100%" stopColor="#A85227" />
            </linearGradient>
          </defs>

          {/* Layer 1: Soft Misty Distant Hills */}
          <path
            data-splash="hill-far"
            d="M0 120 Q220 35 460 112 Q740 165 1020 75 Q1250 18 1440 88 L1440 340 L0 340 Z"
            fill="url(#spHillFar)"
          />

          {/* Layer 2: Rolling Green Hills + Trees + Farmhouse */}
          <g data-splash="hill-mid">
            <path
              d="M0 165 Q280 98 580 168 Q860 225 1180 128 Q1340 85 1440 132 L1440 340 L0 340 Z"
              fill="url(#spHillMid)"
            />

            {/* Soft Left Grove */}
            <circle cx="95" cy="148" r="36" fill="#468542" opacity="0.92" />
            <circle cx="148" cy="162" r="28" fill="#5A9A4E" opacity="0.9" />
            <circle cx="52" cy="165" r="26" fill="#3B7237" opacity="0.9" />

            {/* Mid-right Trees */}
            <circle cx="910" cy="158" r="26" fill="#3C7639" opacity="0.9" />
            <circle cx="952" cy="168" r="20" fill="#4E8E46" opacity="0.9" />
            <circle cx="1290" cy="126" r="32" fill="#3C7639" opacity="0.92" />
            <circle cx="1340" cy="138" r="24" fill="#529248" opacity="0.88" />

            {/* Small Warm Farmhouse (Right Side like Reference) */}
            <g transform="translate(1035, 118)">
              <rect x="10" y="34" width="96" height="52" rx="4" fill="#FAF0D7" stroke="#8C6E48" strokeWidth="2" />
              <polygon points="0,38 58,2 116,38" fill="url(#spRoof)" stroke="#7F3C1C" strokeWidth="2" strokeLinejoin="round" />
              <rect x="46" y="54" width="20" height="32" rx="2" fill="#6F4728" />
              <rect x="20" y="48" width="16" height="16" rx="2" fill="#F2C86B" opacity="0.85" />
              <rect x="76" y="48" width="16" height="16" rx="2" fill="#F2C86B" opacity="0.85" />
              <rect x="86" y="10" width="10" height="18" fill="#B66335" />
            </g>
          </g>

          {/* Layer 3: Lush Curved Crop Rows Foreground */}
          <g data-splash="hill-front">
            <path
              d="M0 218 Q360 158 760 228 Q1120 282 1440 198 L1440 340 L0 340 Z"
              fill="url(#spFieldFront)"
            />
            {/* Sunlit Curved Furrow Stripes */}
            <g fill="none" strokeLinecap="round">
              <path d="M0 248 Q380 185 820 262 Q1150 315 1440 232" stroke="#8FD064" strokeWidth="6" opacity="0.45" />
              <path d="M0 278 Q420 216 880 296 Q1180 342 1440 266" stroke="#A6DD74" strokeWidth="5" opacity="0.35" />
              <path d="M0 308 Q440 250 920 326 Q1200 360 1440 298" stroke="#D9F09C" strokeWidth="4" opacity="0.25" />
            </g>
            {/* Foreground Subtle Botanical Leaves (Left corner depth) */}
            <g fill="#173F2A" opacity="0.45">
              <path d="M24 340 Q48 258 96 242 Q76 292 44 340 Z" />
              <path d="M72 340 Q108 268 158 262 Q132 308 92 340 Z" />
              <path d="M1380 340 Q1352 268 1300 252 Q1328 302 1358 340 Z" />
            </g>
          </g>
        </svg>
      </div>
    </div>
  );
}
