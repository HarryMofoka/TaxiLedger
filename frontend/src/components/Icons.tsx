import React from 'react';

export const TaxiMark: React.FC<{ className?: string }> = ({ className = 'w-8 h-8' }) => (
  <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
    <rect x="2" y="2" width="36" height="36" rx="10" fill="url(#taxiLogoGrad)" fillOpacity="0.18" stroke="#5EE79C" strokeWidth="1.6" />
    {/* Taxi roof sign */}
    <rect x="15.5" y="7.5" width="9" height="3.2" rx="1.4" fill="#9AF5B4" />
    {/* Van body */}
    <path
      d="M9.5 16.5C9.5 13.6 11.7 11.5 14.5 11.5H25.5C28.3 11.5 30.5 13.6 30.5 16.5V26.5C30.5 27.6 29.6 28.5 28.5 28.5H27.2V30.3C27.2 31.2 26.5 31.9 25.6 31.9H24.2C23.3 31.9 22.6 31.2 22.6 30.3V28.5H17.4V30.3C17.4 31.2 16.7 31.9 15.8 31.9H14.4C13.5 31.9 12.8 31.2 12.8 30.3V28.5H11.5C10.4 28.5 9.5 27.6 9.5 26.5V16.5Z"
      fill="#9AF5B4"
    />
    {/* Windshield */}
    <path d="M12.2 15.2C12.4 13.9 13.4 13.2 14.7 13.2H25.3C26.6 13.2 27.6 13.9 27.8 15.2L28.4 19.2H11.6L12.2 15.2Z" fill="#071C15" />
    {/* Grille & Headlights */}
    <circle cx="13.4" cy="23.4" r="1.7" fill="#071C15" />
    <circle cx="26.6" cy="23.4" r="1.7" fill="#071C15" />
    <rect x="16.8" y="22.4" width="6.4" height="2" rx="1" fill="#071C15" />
    <defs>
      <linearGradient id="taxiLogoGrad" x1="2" y1="2" x2="38" y2="38" gradientUnits="userSpaceOnUse">
        <stop stopColor="#9AF5B4" />
        <stop offset="1" stopColor="#169C5D" />
      </linearGradient>
    </defs>
  </svg>
);

export const AvalancheLogo: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M12.02 3.2C11.35 3.2 10.74 3.55 10.4 4.12L2.65 17.55C2.12 18.47 2.78 19.62 3.85 19.62H8.1C8.82 19.62 9.48 19.24 9.84 18.61L13.75 11.82C14.11 11.19 14.11 10.42 13.75 9.79L12.02 6.8L10.4 4.12"
      fill="#E84142"
    />
    <path
      d="M16.15 11.95C15.79 11.33 14.9 11.33 14.54 11.95L11.83 16.66C11.47 17.28 11.92 18.06 12.64 18.06H19.65C20.37 18.06 20.82 17.28 20.46 16.66L16.15 11.95Z"
      fill="#E84142"
    />
    <circle cx="12" cy="12" r="11" stroke="#E84142" strokeOpacity="0.22" strokeWidth="1.2" />
  </svg>
);

export const SouthAfricaFlag: React.FC<{ className?: string }> = ({ className = 'w-5 h-3.5 rounded-[2px]' }) => (
  <svg viewBox="0 0 24 16" className={className} aria-hidden="true">
    <rect width="24" height="16" fill="#001489" />
    <rect width="24" height="5.33" fill="#E03C31" />
    <path d="M0 0L10.5 8L0 16V0Z" fill="#000000" />
    <path d="M0 0L12.2 8L0 16" stroke="#FFB81C" strokeWidth="1.8" fill="none" />
    <path d="M0 1.4L10.6 8L0 14.6" stroke="#007749" strokeWidth="3.2" fill="none" />
    <path d="M9.6 8H24" stroke="#FFFFFF" strokeWidth="5" />
    <path d="M9.6 8H24" stroke="#007749" strokeWidth="3.2" />
  </svg>
);

export const CardWaveOverlay: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    viewBox="0 0 400 120"
    preserveAspectRatio="none"
    className={`pointer-events-none select-none ${className}`}
    aria-hidden="true"
  >
    <path
      d="M0,78 C95,112 195,38 300,72 C345,86 378,76 400,62 L400,120 L0,120 Z"
      fill="url(#cardWaveGrad1)"
    />
    <path
      d="M0,96 C115,62 225,118 400,82 L400,120 L0,120 Z"
      fill="url(#cardWaveGrad2)"
    />
    <defs>
      <linearGradient id="cardWaveGrad1" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#34D399" stopOpacity="0.16" />
        <stop offset="100%" stopColor="#10B981" stopOpacity="0.04" />
      </linearGradient>
      <linearGradient id="cardWaveGrad2" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stopColor="#6EE7B7" stopOpacity="0.1" />
        <stop offset="100%" stopColor="#059669" stopOpacity="0.22" />
      </linearGradient>
    </defs>
  </svg>
);
