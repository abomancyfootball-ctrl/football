import React from 'react';
import type { Team } from '../types';

interface Props {
  team?: Team | null;
  size?: number;
  className?: string;
}

export const TeamLogo: React.FC<Props> = ({ team, size = 44, className = '' }) => {
  if (!team) {
    return (
      <div
        style={{ width: size, height: size }}
        className={`rounded-full bg-slate-200/80 dark:bg-white/10 border border-dashed border-slate-400 dark:border-white/25 flex items-center justify-center text-[10px] font-bold text-slate-500 dark:text-slate-400 shrink-0 ${className}`}
      >
        ?
      </div>
    );
  }

  if (team.logoUrl) {
    return (
      <img
        src={team.logoUrl}
        alt={team.nameEn}
        style={{ width: size, height: size }}
        className={`rounded-xl object-cover border border-white/15 shrink-0 ${className}`}
      />
    );
  }

  const primary = team.primaryColor || '#39FF14';
  const secondary = team.secondaryColor || '#0A0E14';
  const code = (team.shortName || 'FC').slice(0, 3).toUpperCase();

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 drop-shadow-md ${className}`}
      aria-label={team.nameEn}
    >
      <path
        d="M32 4L56 12V30C56 44.5 45.6 55.2 32 60C18.4 55.2 8 44.5 8 30V12L32 4Z"
        fill={secondary}
        stroke={primary}
        strokeWidth="3.2"
      />
      <path
        d="M12 16L32 9.5L52 16V21L32 14.5L12 21V16Z"
        fill={primary}
        fillOpacity="0.9"
      />
      <path
        d="M18 46L32 52L46 46L42 42L32 46.5L22 42L18 46Z"
        fill={primary}
        fillOpacity="0.3"
      />
      <text
        x="32"
        y="37"
        textAnchor="middle"
        fill="#FFFFFF"
        fontSize={code.length >= 3 ? '14' : '16'}
        fontWeight="900"
        fontFamily="Barlow Condensed, Inter, sans-serif"
        letterSpacing="1"
      >
        {code}
      </text>
    </svg>
  );
};
