import React, { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { gsap, prefersReducedMotion } from '../../utils/gsap';
import splashFarmerImg from '../../assets/splash-farmer.png';

export function SplashScreen() {
  const { pathname } = useLocation();
  const isAdminRoute = pathname.startsWith('/admin');

  const [visible, setVisible] = useState(() => {
    if (typeof window === 'undefined') return false;
    return !window.location.pathname.startsWith('/admin');
  });

  const rootRef = useRef(null);
  const finishedRef = useRef(false);

  const dismiss = () => {
    if (finishedRef.current) return;
    finishedRef.current = true;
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
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';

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
        // Center exact farmer emblem entrance
        .fromTo(
          '[data-splash="logo"]',
          { scale: 0.72, y: 18, opacity: 0 },
          { scale: 1, y: 0, opacity: 1, duration: 0.65, ease: 'back.out(1.7)' },
          0.1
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
      document.documentElement.style.overflow = prevHtmlOverflow;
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
      {/* Top-Centered Overlay Brand Identity Block (always above hills, farmer optically centered) */}
      <div className="absolute inset-x-0 top-0 z-20 flex flex-col items-center justify-center text-center px-6 pt-6 sm:pt-8 md:pt-10 pb-4">
        <div data-splash="logo" className="mb-1.5 sm:mb-2 w-full flex justify-center">
          <img
            src={splashFarmerImg}
            alt="Advik Krushi Kendra Farmer Emblem"
            className="w-36 sm:w-44 md:w-48 h-auto object-contain block -translate-x-[1.8%] drop-shadow-sm"
          />
        </div>

        <h1
          data-splash="title-mr"
          className="text-3xl sm:text-4xl font-extrabold text-[#173F2A] tracking-tight leading-tight"
        >
          अद्विक कृषी केंद्र
        </h1>

        <p
          data-splash="title-en"
          className="text-sm sm:text-base font-bold text-[#173F2A]/90 mt-1 tracking-wide"
        >
          Advik Krushi Kendra
        </p>

        <p
          data-splash="tagline"
          className="text-xs sm:text-sm font-medium text-[#4A5B51] mt-1"
        >
          आपला विश्वास, आमची सेवा
        </p>

        {/* Subtle Progress Hairline */}
        <div className="mt-4 w-36 sm:w-44 h-[3px] rounded-full bg-[#173F2A]/10 overflow-hidden">
          <div
            data-splash="bar"
            className="h-full w-full origin-left rounded-full"
            style={{
              background: 'linear-gradient(90deg, #173F2A 0%, #2E754D 65%, #D99B35 100%)',
            }}
          />
        </div>
      </div>

      {/* Bottom Watercolor-Style Rolling Green Hills & Farmhouse Illustration (never clipped) */}
      <div className="relative z-10 w-full h-[220px] sm:h-[260px] lg:h-[300px] mt-auto shrink-0 pointer-events-none">
        <svg
          viewBox="0 0 1440 340"
          preserveAspectRatio="xMidYMax slice"
          className="w-full h-full block"
          style={{ overflow: 'visible' }}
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
