import { useState } from 'react';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_CLASSES = {
  sm: 'w-8 h-8 rounded-lg',
  md: 'w-11 h-11 rounded-xl',
  lg: 'w-16 h-16 rounded-xl',
};

export function BrandLogo({ size = 'sm', className = '' }: BrandLogoProps) {
  const [imgFailed, setImgFailed] = useState(false);

  if (imgFailed) {
    return (
      <span
        className={`inline-flex items-center justify-center bg-white border border-slate-200 overflow-hidden shrink-0 ${SIZE_CLASSES[size]} ${className}`}
      >
        <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
          <rect width="64" height="64" rx="14" fill="#FFFFFF" />
          <path
            d="M19 20.5L32 13.5L45 20.5V27.5H39.5V23.8L32 19.6L24.5 23.8V26.2L37.5 32.8C40.5 34.4 42.5 37.3 42.5 40.9C42.5 46.8 36.2 50.8 32 52.5C27.8 50.8 19 46.2 19 37.5H24.8C24.8 42.6 29.2 45.2 32 46.4C34.8 45.2 37 43.2 37 40.7C37 38.8 35.8 37.6 33.7 36.5L21.5 30.3C19.8 29.4 19 27.9 19 26V20.5Z"
            fill="#0F172A"
          />
          <path
            d="M32 13.5L45 20.5V27.5H39.5V23.8L32 19.6V13.5ZM45 33.5V40.8C45 45.5 40.4 49.4 35.4 51.6L33.5 46.2C36.8 44.8 39.5 42.5 39.5 39.2V33.5H45Z"
            fill="#1D4ED8"
          />
        </svg>
      </span>
    );
  }

  return (
    <img
      src="/src/assets/images/staffcraft_logo_1796327469056.jpg"
      alt="RecruitReady logo"
      referrerPolicy="no-referrer"
      onError={() => setImgFailed(true)}
      className={`object-cover border border-slate-200 bg-white shrink-0 ${SIZE_CLASSES[size]} ${className}`}
    />
  );
}
