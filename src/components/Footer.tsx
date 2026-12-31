import React from 'react';

export const Footer: React.FC = () => {
  return (
    <footer className="border-t border-slate-200/70 dark:border-white/10 bg-white/80 dark:bg-pitch-950/80 backdrop-blur-xl mt-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 text-center">
        <p
          dir="ltr"
          className="text-xs sm:text-sm font-semibold tracking-wide text-slate-600 dark:text-slate-300"
        >
          Programmed by{' '}
          <span className="text-emerald-700 dark:text-neon font-bold">
            Eng. Abdullah Jalal
          </span>
        </p>
      </div>
    </footer>
  );
};
