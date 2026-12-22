import React from 'react';

// Hand-crafted Studio Ghibli-inspired sunlit Indian farmland landscape background
// featuring blue sky, fluffy cumulus clouds, Sahyadri hills, lush green fields,
// an Indian farmer ploughing with two white oxen & wooden hal, and a farmer tending crops.
export function GhibliFarmlandBg() {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 w-full h-full overflow-hidden pointer-events-none select-none z-0"
    >
      <svg
        viewBox="0 0 1600 900"
        preserveAspectRatio="xMidYMax slice"
        className="w-full h-full block"
      >
        <defs>
          {/* Bright Ghibli cerulean sky */}
          <linearGradient id="ghibliSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#3B9AE1" />
            <stop offset="40%" stopColor="#6EC1F5" />
            <stop offset="72%" stopColor="#BCE6FB" />
            <stop offset="100%" stopColor="#FFF6D6" />
          </linearGradient>

          {/* Soft golden sun glow */}
          <radialGradient id="ghibliSun" cx="76%" cy="22%" r="28%">
            <stop offset="0%" stopColor="#FFFCE6" stopOpacity="0.95" />
            <stop offset="28%" stopColor="#FFEFA8" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#FFEFA8" stopOpacity="0" />
          </radialGradient>

          {/* Cloud shading */}
          <linearGradient id="cloudGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="75%" stopColor="#F2F8FC" />
            <stop offset="100%" stopColor="#C9E1F2" />
          </linearGradient>

          {/* Sahyadri mountain & meadow layers */}
          <linearGradient id="hillFar" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#6DA98C" />
            <stop offset="100%" stopColor="#4A8A6E" />
          </linearGradient>
          <linearGradient id="hillMid" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#69B356" />
            <stop offset="100%" stopColor="#3E8242" />
          </linearGradient>
          <linearGradient id="fieldLeft" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#86C84D" />
            <stop offset="100%" stopColor="#4C9638" />
          </linearGradient>
          <linearGradient id="fieldSoil" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#A57B52" />
            <stop offset="100%" stopColor="#7C5636" />
          </linearGradient>
          <linearGradient id="fieldRight" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#7CC248" />
            <stop offset="55%" stopColor="#4D9B3B" />
            <stop offset="100%" stopColor="#2F6E2E" />
          </linearGradient>
          <linearGradient id="foregroundGrass" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#468B35" />
            <stop offset="100%" stopColor="#1D4D28" />
          </linearGradient>
        </defs>

        {/* SKY */}
        <rect x="0" y="0" width="1600" height="900" fill="url(#ghibliSky)" />
        <rect x="0" y="0" width="1600" height="620" fill="url(#ghibliSun)" />

        {/* Soft Sun Disc */}
        <circle cx="1215" cy="195" r="46" fill="#FFFDF0" opacity="0.92" />

        {/* Towering Fluffy Ghibli Cumulus Clouds — Left Cluster */}
        <g opacity="0.96">
          <ellipse cx="140" cy="245" rx="125" ry="52" fill="url(#cloudGrad)" />
          <circle cx="120" cy="195" r="68" fill="#FFFFFF" />
          <circle cx="200" cy="165" r="82" fill="#FFFFFF" />
          <circle cx="285" cy="210" r="64" fill="#FFFFFF" />
          <circle cx="345" cy="245" r="44" fill="url(#cloudGrad)" />
          <ellipse cx="220" cy="260" rx="165" ry="38" fill="url(#cloudGrad)" />
        </g>

        {/* Fluffy Cumulus Clouds — Right Cluster */}
        <g opacity="0.92">
          <circle cx="1310" cy="285" r="56" fill="#FFFFFF" />
          <circle cx="1390" cy="238" r="78" fill="#FFFFFF" />
          <circle cx="1485" cy="272" r="66" fill="#FFFFFF" />
          <circle cx="1555" cy="308" r="52" fill="url(#cloudGrad)" />
          <ellipse cx="1430" cy="316" rx="170" ry="34" fill="url(#cloudGrad)" />
        </g>

        {/* High Wispy Center Clouds */}
        <g opacity="0.72">
          <ellipse cx="640" cy="128" rx="95" ry="20" fill="#FFFFFF" />
          <circle cx="620" cy="116" r="24" fill="#FFFFFF" />
          <circle cx="670" cy="112" r="28" fill="#FFFFFF" />
          <ellipse cx="965" cy="152" rx="75" ry="15" fill="#FFFFFF" />
          <circle cx="955" cy="142" r="20" fill="#FFFFFF" />
        </g>

        {/* Distant Tiny Birds */}
        <g stroke="#2C5E80" strokeWidth="2.2" fill="none" strokeLinecap="round" opacity="0.65">
          <path d="M510 210 Q520 198 530 210 Q540 198 550 210" />
          <path d="M555 188 Q563 179 571 188 Q579 179 587 188" />
          <path d="M1040 222 Q1048 213 1056 222 Q1064 213 1072 222" />
        </g>

        {/* Distant Sahyadri Hills */}
        <path
          d="M0 545 Q180 420 380 485 Q620 400 840 495 Q1070 415 1300 475 Q1480 425 1600 470 L1600 900 L0 900 Z"
          fill="url(#hillFar)"
        />
        {/* Soft Sunlit Rim on Distant Hills */}
        <path
          d="M0 545 Q180 420 380 485 Q620 400 840 495 Q1070 415 1300 475 Q1480 425 1600 470"
          fill="none"
          stroke="#A8D9B0"
          strokeWidth="3"
          opacity="0.45"
        />

        {/* Mid Rolling Emerald Hills */}
        <path
          d="M0 570 Q240 500 500 548 Q800 595 1100 525 Q1380 485 1600 538 L1600 900 L0 900 Z"
          fill="url(#hillMid)"
        />

        {/* Small Terracotta-Roofed Village Farmhouse (Right Midground) */}
        <g transform="translate(1288, 492)">
          <rect x="0" y="20" width="54" height="32" rx="2" fill="#FBF1DC" stroke="#8C6E4E" strokeWidth="1.5" />
          <polygon points="-8,22 27,-2 62,22" fill="#C9593B" stroke="#7A2F1C" strokeWidth="1.5" />
          <rect x="20" y="34" width="12" height="18" fill="#6D4428" />
          <rect x="6" y="28" width="9" height="9" fill="#5D92B0" />
          <rect x="38" y="28" width="9" height="9" fill="#5D92B0" />
        </g>

        {/* Lush Neem & Coconut Trees (Framing Left & Right) */}
        {/* Left Tree Cluster */}
        <g>
          <path d="M92 590 Q88 530 98 485" stroke="#5A3A22" strokeWidth="11" strokeLinecap="round" />
          <circle cx="96" cy="465" r="46" fill="#2F6F36" />
          <circle cx="62" cy="482" r="32" fill="#3B873F" />
          <circle cx="132" cy="480" r="30" fill="#469943" />
          <circle cx="88" cy="442" r="28" fill="#69B54E" opacity="0.85" />
          <circle cx="115" cy="452" r="22" fill="#8DD05A" opacity="0.7" />
        </g>
        <g transform="translate(-18, 28)">
          <path d="M46 600 Q44 555 52 515" stroke="#5A3A22" strokeWidth="8" strokeLinecap="round" />
          <circle cx="50" cy="498" r="34" fill="#27602E" />
          <circle cx="72" cy="508" r="26" fill="#3D893F" />
          <circle cx="42" cy="482" r="20" fill="#6BB64F" opacity="0.85" />
        </g>

        {/* Right Coconut Palm + Neem */}
        <g>
          <path d="M1440 560 Q1455 480 1425 405" stroke="#6E4A2C" strokeWidth="11" fill="none" strokeLinecap="round" />
          <g fill="#2F7A38" stroke="#1E5426" strokeWidth="1">
            <path d="M1425 405 Q1375 385 1335 420 Q1380 402 1425 408 Z" />
            <path d="M1425 405 Q1385 352 1345 365 Q1390 368 1425 405 Z" />
            <path d="M1425 405 Q1435 340 1478 345 Q1445 365 1425 405 Z" />
            <path d="M1425 405 Q1482 372 1525 398 Q1475 392 1425 405 Z" />
            <path d="M1425 405 Q1475 418 1502 452 Q1460 426 1425 405 Z" />
          </g>
        </g>
        <g>
          <path d="M1535 588 Q1530 532 1540 490" stroke="#5A3A22" strokeWidth="12" strokeLinecap="round" />
          <circle cx="1538" cy="472" r="52" fill="#2A6531" />
          <circle cx="1495" cy="488" r="34" fill="#3B873F" />
          <circle cx="1528" cy="445" r="30" fill="#6BB64F" opacity="0.82" />
        </g>

        {/* Sunlit Curved Agricultural Fields */}
        <path
          d="M0 605 Q360 560 760 600 Q1180 640 1600 578 L1600 900 L0 900 Z"
          fill="url(#fieldRight)"
        />

        {/* Winding Dirt Path */}
        <path
          d="M680 900 Q720 760 780 680 Q855 590 1280 545 L1305 550 Q885 598 820 685 Q770 760 755 900 Z"
          fill="#E5CB9A"
          opacity="0.72"
        />

        {/* Left Ploughed Soil Plot (where farmer with hal & oxen works) */}
        <path
          d="M0 650 Q280 615 580 660 Q630 760 520 900 L0 900 Z"
          fill="url(#fieldSoil)"
        />
        {/* Fresh Furrow Lines */}
        <g stroke="#5E3E24" strokeWidth="4" fill="none" opacity="0.45" strokeLinecap="round">
          <path d="M0 688 Q260 660 560 698" />
          <path d="M0 722 Q270 695 570 732" />
          <path d="M0 758 Q280 732 560 770" />
          <path d="M0 796 Q290 772 540 812" />
          <path d="M0 838 Q270 815 505 855" />
          <path d="M0 878 Q250 860 465 896" />
        </g>

        {/* Right Lush Crop Rows */}
        <g fill="#2F6E2E" opacity="0.55">
          {Array.from({ length: 6 }).map((_, r) => {
            const y = 655 + r * 38;
            return (
              <path
                key={r}
                d={`M${950 - r * 35} ${y} Q1260 ${y - 22} 1600 ${y + 12} L1600 ${y + 18} Q1260 ${y - 12} ${950 - r * 35} ${y + 8} Z`}
              />
            );
          })}
        </g>

        {/* === LEFT HERO SUBJECT: Indian Farmer Ploughing with Pair of White Oxen & Wooden Hal === */}
        <g transform="translate(88, 608)">
          {/* Ground Shadows */}
          <ellipse cx="268" cy="158" rx="68" ry="12" fill="#3D2816" opacity="0.35" />
          <ellipse cx="182" cy="164" rx="62" ry="11" fill="#3D2816" opacity="0.32" />
          <ellipse cx="66" cy="172" rx="34" ry="8" fill="#3D2816" opacity="0.35" />

          {/* Back Ox (slightly offset behind) */}
          <g transform="translate(215, 28) scale(0.96)">
            <ellipse cx="52" cy="64" rx="48" ry="26" fill="#EDEAE0" stroke="#A69F8E" strokeWidth="1.5" />
            {/* Hump */}
            <ellipse cx="82" cy="40" rx="16" ry="14" fill="#E8E4D8" />
            {/* Neck & Head */}
            <path d="M84 44 L112 36 L124 46 L118 60 L96 60 Z" fill="#EFECE2" stroke="#A69F8E" strokeWidth="1.5" />
            {/* Horns */}
            <path d="M108 37 Q114 14 128 18" stroke="#6E5840" strokeWidth="4" fill="none" strokeLinecap="round" />
            <path d="M102 38 Q98 16 112 14" stroke="#6E5840" strokeWidth="3.5" fill="none" strokeLinecap="round" />
            {/* Legs */}
            <path d="M18 82 L12 128 M36 85 L34 128 M72 84 L68 128 M88 80 L94 128" stroke="#DDD8CB" strokeWidth="9" strokeLinecap="round" />
            <path d="M12 128 L12 132 M34 128 L34 132 M68 128 L68 132 M94 128 L94 132" stroke="#5A4634" strokeWidth="8" strokeLinecap="round" />
            {/* Tail */}
            <path d="M6 56 Q-10 78 -4 102" stroke="#A69F8E" strokeWidth="3" fill="none" />
          </g>

          {/* Front Ox */}
          <g transform="translate(158, 36)">
            <ellipse cx="56" cy="66" rx="52" ry="28" fill="#FAF8F2" stroke="#B5AD9B" strokeWidth="1.5" />
            <ellipse cx="88" cy="40" rx="18" ry="15" fill="#F7F4EC" stroke="#C7C0AF" strokeWidth="1" />
            <path d="M90 46 L122 36 L136 48 L128 64 L102 64 Z" fill="#FAF8F2" stroke="#B5AD9B" strokeWidth="1.5" />
            {/* Ear & Eye */}
            <ellipse cx="102" cy="48" rx="7" ry="3.5" transform="rotate(-25 102 48)" fill="#E3D9C6" />
            <circle cx="118" cy="46" r="2.2" fill="#2A2018" />
            {/* Graceful Curved Horns */}
            <path d="M116 37 Q122 10 138 14" stroke="#6E5840" strokeWidth="4.5" fill="none" strokeLinecap="round" />
            <path d="M110 38 Q104 12 120 10" stroke="#6E5840" strokeWidth="4" fill="none" strokeLinecap="round" />
            {/* Colored festive neck ribbon */}
            <path d="M94 50 Q100 66 92 78" stroke="#D95338" strokeWidth="4" fill="none" strokeLinecap="round" />
            <circle cx="93" cy="79" r="3.5" fill="#EBB95A" />
            {/* Legs */}
            <path d="M22 86 L14 134 M40 89 L38 134 M76 88 L72 134 M94 84 L102 134" stroke="#F0ECE2" strokeWidth="10" strokeLinecap="round" />
            <path d="M14 134 L14 138 M38 134 L38 138 M72 134 L72 138 M102 134 L102 138" stroke="#5A4634" strokeWidth="9" strokeLinecap="round" />
            {/* Tail */}
            <path d="M4 58 Q-12 82 -6 108" stroke="#B5AD9B" strokeWidth="3.5" fill="none" />
          </g>

          {/* Traditional Wooden Yoke & Beam (Hal) */}
          <path d="M248 64 L310 56" stroke="#7A4C24" strokeWidth="7" strokeLinecap="round" />
          <path d="M266 64 L104 136" stroke="#7A4C24" strokeWidth="7" strokeLinecap="round" />
          {/* Wooden Plough Share / Hal cutting soil */}
          <path d="M90 120 L114 156 L142 152" stroke="#5C3618" strokeWidth="8" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M90 120 L74 86" stroke="#6E431E" strokeWidth="6.5" strokeLinecap="round" />
          <path d="M114 156 L148 158 L124 146 Z" fill="#4E585E" />

          {/* Indian Farmer (White Kurta, Dhoti, Saffron Pagdi / Turban) */}
          <g transform="translate(26, 20)">
            {/* Legs & Dhoti */}
            <path d="M36 96 L28 148 M52 96 L64 148" stroke="#F4EFE2" strokeWidth="14" strokeLinecap="round" />
            <path d="M26 148 L36 148 M60 148 L72 148" stroke="#7A4E2A" strokeWidth="6" strokeLinecap="round" />
            {/* Kurta Body */}
            <path d="M26 52 Q44 46 62 54 L66 104 Q44 108 22 102 Z" fill="#FAF6EB" stroke="#CEC4AE" strokeWidth="1.5" />
            {/* Scarf / Gamcha on Shoulder */}
            <path d="M30 56 Q44 72 58 58" stroke="#267346" strokeWidth="5" fill="none" strokeLinecap="round" />
            {/* Head */}
            <circle cx="48" cy="34" r="14" fill="#B5754A" />
            {/* Turban (Pagdi) */}
            <path d="M30 30 Q46 10 64 26 Q62 36 32 34 Z" fill="#E68A2E" stroke="#A65614" strokeWidth="1.2" />
            <path d="M33 24 Q47 16 61 24" stroke="#F4B254" strokeWidth="2.5" fill="none" />
            {/* Arms holding Hal handle + stick */}
            <path d="M56 60 Q72 78 52 84" stroke="#FAF6EB" strokeWidth="11" fill="none" strokeLinecap="round" />
            <path d="M54 62 Q76 74 96 68" stroke="#B5754A" strokeWidth="7" fill="none" strokeLinecap="round" />
            {/* Guiding stick */}
            <path d="M96 68 L175 26" stroke="#6E431E" strokeWidth="3" strokeLinecap="round" />
          </g>
        </g>

        {/* === RIGHT HERO SUBJECT: Indian Woman Farmer Tending Lush Crops === */}
        <g transform="translate(1215, 622)">
          <ellipse cx="115" cy="148" rx="44" ry="10" fill="#1E4D24" opacity="0.35" />
          {/* Woven Harvest Basket */}
          <g transform="translate(18, 98)">
            <path d="M6 16 L46 16 L40 42 L12 42 Z" fill="#C4904F" stroke="#7A5226" strokeWidth="1.5" />
            <ellipse cx="26" cy="16" rx="20" ry="6" fill="#D9A968" stroke="#7A5226" strokeWidth="1.2" />
            {/* Fresh green leafy produce in basket */}
            <circle cx="18" cy="12" r="7" fill="#3D9141" />
            <circle cx="29" cy="10" r="8" fill="#52AD4E" />
            <circle cx="36" cy="13" r="6" fill="#2E7534" />
          </g>

          {/* Woman Farmer in Green & Gold Saree */}
          <g transform="translate(76, 8)">
            {/* Saree Skirt */}
            <path d="M18 76 L58 76 L68 136 L6 136 Z" fill="#E05A2B" stroke="#9C3816" strokeWidth="1.5" />
            <path d="M14 128 L64 128" stroke="#EBB95A" strokeWidth="4" />
            {/* Blouse & Saree Pallu */}
            <path d="M22 44 Q38 40 54 46 L56 78 L20 78 Z" fill="#1F6F42" />
            <path d="M52 44 Q36 58 22 76" stroke="#EBB95A" strokeWidth="6" fill="none" strokeLinecap="round" />
            {/* Arms reaching toward plants */}
            <path d="M24 52 Q2 72 6 96" stroke="#B5754A" strokeWidth="7" fill="none" strokeLinecap="round" />
            {/* Head & Hair Bun */}
            <circle cx="38" cy="28" r="13" fill="#B5754A" />
            <path d="M25 25 Q38 11 51 24 Q42 20 25 25 Z" fill="#231B16" />
            <circle cx="52" cy="28" r="6.5" fill="#231B16" />
            <circle cx="52" cy="26" r="2.2" fill="#F2C94C" />
          </g>

          {/* Lush Foreground Crop Plants */}
          <g fill="#2F7A38" stroke="#1E5426" strokeWidth="1">
            <path d="M68 140 Q56 116 42 122 Q56 126 68 140 Z" />
            <path d="M68 140 Q74 106 88 112 Q78 124 68 140 Z" />
            <path d="M192 142 Q178 112 162 118 Q178 124 192 142 Z" />
            <path d="M192 142 Q204 108 220 116 Q206 124 192 142 Z" />
          </g>
        </g>

        {/* Foreground Soft Meadow Edge & Wildflowers */}
        <path
          d="M0 848 Q260 818 540 852 Q840 882 1140 844 Q1400 822 1600 848 L1600 900 L0 900 Z"
          fill="url(#foregroundGrass)"
        />
        <g>
          <circle cx="96" cy="862" r="4" fill="#FFE885" />
          <circle cx="152" cy="872" r="3.5" fill="#FFFFFF" />
          <circle cx="290" cy="856" r="4" fill="#FFE885" />
          <circle cx="1310" cy="860" r="4" fill="#FFFFFF" />
          <circle cx="1415" cy="872" r="4.5" fill="#FFE885" />
          <circle cx="1495" cy="855" r="3.5" fill="#FFCE91" />
        </g>
      </svg>
    </div>
  );
}
