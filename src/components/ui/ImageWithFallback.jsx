import React, { useState } from 'react';
import { Sprout } from 'lucide-react';

export function ImageWithFallback({ src, alt, className = '' }) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[#EEF5F0] text-[#173F2A]/50 ${className}`}
        aria-label={alt}
      >
        <Sprout className="w-8 h-8 mb-1 opacity-60" />
        <span className="text-[11px] font-medium px-2 text-center line-clamp-1">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
