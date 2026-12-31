import React from 'react';
import { useLocation } from 'react-router-dom';

export const AnimatedBackground: React.FC = () => {
  const { pathname } = useLocation();
  const isHome = pathname === '/';

  return (
    <div
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-[#030A0F]"
      aria-hidden="true"
    >
      {/* Full-bleed background on all inner pages (HomePage Hero renders it crisply full-bleed on top) */}
      {!isHome && (
        <>
          <img
            src="./images/site-bg.jpg"
            alt=""
            className="h-full w-full object-cover object-top opacity-45 dark:opacity-50"
          />
          <div className="absolute inset-0 bg-[#F4F6F9]/65 dark:bg-[#030A0F]/60 transition-colors duration-300" />
        </>
      )}

      {/* Subtle stadium glow orbs */}
      <div className="absolute -top-24 -start-24 h-[26rem] w-[26rem] rounded-full bg-cyan-500/12 blur-[120px] animate-orb-drift" />
      <div className="absolute bottom-[-8rem] end-[-6rem] h-[28rem] w-[28rem] rounded-full bg-neon/10 blur-[130px] animate-orb-drift-reverse" />
    </div>
  );
};
