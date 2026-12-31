import React from 'react';

interface Props {
  size?: number;
  className?: string;
}

export const TournamentLogo: React.FC<Props> = ({ size = 40, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-label="ABU MANSI CUP Logo"
  >
    <defs>
      <linearGradient id="amc-bg" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#121B24" />
        <stop offset="100%" stopColor="#05070A" />
      </linearGradient>
      <linearGradient id="amc-neon" x1="12" y1="8" x2="52" y2="56" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#9BFF00" />
        <stop offset="55%" stopColor="#39FF14" />
        <stop offset="100%" stopColor="#16A34A" />
      </linearGradient>
    </defs>
    {/* Shield base */}
    <path
      d="M32 4L56 12V31C56 45.2 45.8 55.6 32 60C18.2 55.6 8 45.2 8 31V12L32 4Z"
      fill="url(#amc-bg)"
      stroke="url(#amc-neon)"
      strokeWidth="2.8"
    />
    {/* Inner accent line */}
    <path
      d="M32 9L51 15.5V30.5C51 41.8 43 50.2 32 54C21 50.2 13 41.8 13 30.5V15.5L32 9Z"
      stroke="#39FF14"
      strokeOpacity="0.25"
      strokeWidth="1.2"
    />
    {/* Stylized Cup / Trophy */}
    <path
      d="M22 19H42V26C42 31.8 37.5 36.2 32 36.2C26.5 36.2 22 31.8 22 26V19Z"
      fill="url(#amc-neon)"
    />
    <path
      d="M22 22H18C18 27 20.3 30 23.2 30.5M42 22H46C46 27 43.7 30 40.8 30.5"
      stroke="url(#amc-neon)"
      strokeWidth="2.5"
      strokeLinecap="round"
    />
    <rect x="29.5" y="36" width="5" height="6.5" rx="1" fill="url(#amc-neon)" />
    <path d="M24 43.5H40L41.5 47H22.5L24 43.5Z" fill="#FFFFFF" />
    {/* Crown Star */}
    <polygon points="32,22.5 33.4,26 37,26.2 34.2,28.5 35.1,32 32,30 28.9,32 29.8,28.5 27,26.2 30.6,26" fill="#05070A" />
  </svg>
);
