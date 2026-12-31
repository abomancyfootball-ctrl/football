import React, { useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import {
  Bell,
  Globe,
  Menu,
  Moon,
  Search,
  ShieldCheck,
  Sun,
  X,
  Radio,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { pick } from '../lib/i18n';
import { TournamentLogo } from './TournamentLogo';

export const Navbar: React.FC = () => {
  const { lang, toggleLang, t, dark, toggleDark, state, setSearchOpen, isAdmin } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [dismissedIds, setDismissedIds] = useState<string[]>([]);
  const location = useLocation();

  const liveMatchCount = state.matches.filter((m) => m.status === 'LIVE').length;
  const activeNotifs = state.notifications.filter(
    (n) => n.active && !dismissedIds.includes(n.id),
  );

  const links = [
    { to: '/', label: t.nav.home },
    { to: '/teams', label: t.nav.teams },
    { to: '/matches', label: t.nav.matches, live: liveMatchCount > 0 },
    { to: '/standings', label: t.nav.standings },
    { to: '/bracket', label: t.nav.bracket },
    { to: '/players', label: t.nav.players },
    { to: '/news', label: t.nav.news },
  ];

  const isHomeHero = location.pathname === '/';

  return (
    <header
      className={`sticky top-0 z-40 border-b transition-colors duration-300 ${
        isHomeHero
          ? 'bg-pitch-950/80 border-white/10 backdrop-blur-xl text-white'
          : 'bg-white/85 dark:bg-pitch-950/85 border-slate-200 dark:border-white/10 backdrop-blur-xl'
      }`}
    >
      <div className="mx-auto max-w-7xl px-3 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-2">
          {/* Brand */}
          <Link
            to="/"
            className="flex items-center gap-2 min-w-0 shrink group"
            onClick={() => setMobileOpen(false)}
          >
            <TournamentLogo size={32} className="sm:w-[38px] sm:h-[38px] shrink-0 transition-transform duration-300 group-hover:scale-105" />
            <div className="leading-none min-w-0">
              <div className="font-display text-base sm:text-xl font-extrabold tracking-wide uppercase truncate">
                {lang === 'ar' ? (
                  <span className="text-neon">{t.brand}</span>
                ) : (
                  <>
                    ABU MANSI <span className="text-neon">CUP</span>
                  </>
                )}
              </div>
              <div
                className={`hidden sm:block text-[10px] font-semibold uppercase tracking-[0.18em] ${
                  isHomeHero ? 'text-slate-400' : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                {t.brandSub} • {state.settings.season}
              </div>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-1">
            {links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                className={({ isActive }) =>
                  `relative inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold uppercase tracking-wide transition-all whitespace-nowrap ${
                    isActive
                      ? 'text-neon bg-neon/10'
                      : isHomeHero
                      ? 'text-slate-200 hover:text-neon hover:bg-white/5'
                      : 'text-slate-700 dark:text-slate-200 hover:text-emerald-700 dark:hover:text-neon hover:bg-slate-100 dark:hover:bg-white/5'
                  }`
                }
              >
                {link.label}
                {link.live && (
                  <span className="h-2 w-2 rounded-full bg-rose-500 animate-pulse-live" />
                )}
              </NavLink>
            ))}
          </nav>

          {/* Action icons */}
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            {/* Search button */}
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search"
              className={`inline-flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-xl border transition ${
                isHomeHero
                  ? 'border-white/15 bg-white/5 text-slate-200 hover:border-neon/60 hover:text-neon'
                  : 'border-slate-200 dark:border-white/15 bg-slate-100/80 dark:bg-white/5 text-slate-700 dark:text-slate-200 hover:border-neon/60 hover:text-neon'
              }`}
            >
              <Search className="w-4 h-4" />
            </button>

            {/* Notifications */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((o) => !o)}
                aria-label={t.common.notifications}
                className={`relative inline-flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-xl border transition ${
                  isHomeHero
                    ? 'border-white/15 bg-white/5 text-slate-200 hover:border-neon/60 hover:text-neon'
                    : 'border-slate-200 dark:border-white/15 bg-slate-100/80 dark:bg-white/5 text-slate-700 dark:text-slate-200 hover:border-neon/60 hover:text-neon'
                }`}
              >
                <Bell className="w-4 h-4" />
                {activeNotifs.length > 0 && (
                  <span className="absolute -top-1 -end-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white">
                    {activeNotifs.length}
                  </span>
                )}
              </button>

              {notifOpen && (
                <>
                  <div className="fixed inset-0 z-30" onClick={() => setNotifOpen(false)} />
                  <div className="absolute end-0 top-12 z-40 w-80 max-w-[90vw] glass-panel rounded-2xl p-4 shadow-2xl text-slate-900 dark:text-white">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="font-bold text-sm">{t.common.notifications}</h4>
                      {activeNotifs.length > 0 && (
                        <button
                          type="button"
                          onClick={() => setDismissedIds(state.notifications.map((n) => n.id))}
                          className="text-xs text-emerald-700 dark:text-neon hover:underline"
                        >
                          {t.common.markAllRead}
                        </button>
                      )}
                    </div>
                    {activeNotifs.length === 0 ? (
                      <p className="text-xs text-slate-500 dark:text-slate-400 py-4 text-center">
                        {t.common.noData}
                      </p>
                    ) : (
                      <div className="space-y-2.5 max-h-72 overflow-y-auto pe-1">
                        {activeNotifs.map((n) => (
                          <div
                            key={n.id}
                            className="rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-pitch-950/70 p-3"
                          >
                            <div className="flex items-center gap-1.5 mb-1">
                              {n.level === 'LIVE' ? (
                                <span className="badge-live text-[10px]">
                                  <Radio className="w-2.5 h-2.5 animate-pulse-live" />
                                  LIVE
                                </span>
                              ) : (
                                <span className="badge-neon text-[10px]">{n.level}</span>
                              )}
                            </div>
                            <p className="text-xs font-bold leading-snug">
                              {pick(lang, n.titleEn, n.titleAr)}
                            </p>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                              {pick(lang, n.messageEn, n.messageAr)}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>

            {/* Language switch */}
            <button
              type="button"
              onClick={toggleLang}
              className={`inline-flex h-8 sm:h-9 items-center gap-1 rounded-xl border px-2 sm:px-2.5 text-[11px] sm:text-xs font-bold transition ${
                isHomeHero
                  ? 'border-white/15 bg-white/5 text-slate-200 hover:border-neon/60 hover:text-neon'
                  : 'border-slate-200 dark:border-white/15 bg-slate-100/80 dark:bg-white/5 text-slate-700 dark:text-slate-200 hover:border-neon/60 hover:text-neon'
              }`}
              title="Switch language"
            >
              <Globe className="w-3.5 h-3.5" />
              <span>{lang === 'en' ? 'AR' : 'EN'}</span>
            </button>

            {/* Theme toggle */}
            <button
              type="button"
              onClick={toggleDark}
              aria-label="Toggle theme"
              className={`hidden sm:inline-flex h-9 w-9 items-center justify-center rounded-xl border transition ${
                isHomeHero
                  ? 'border-white/15 bg-white/5 text-slate-200 hover:border-neon/60 hover:text-neon'
                  : 'border-slate-200 dark:border-white/15 bg-slate-100/80 dark:bg-white/5 text-slate-700 dark:text-slate-200 hover:border-neon/60 hover:text-neon'
              }`}
            >
              {dark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {/* Admin pill */}
            <Link
              to="/admin"
              className={`hidden sm:inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold uppercase tracking-wide transition ${
                isAdmin
                  ? 'border-neon bg-neon/15 text-neon'
                  : 'border-neon/50 text-emerald-700 dark:text-neon hover:bg-neon hover:text-pitch-950'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              {t.nav.admin}
            </Link>

            {/* Mobile toggle */}
            <button
              type="button"
              onClick={() => setMobileOpen((m) => !m)}
              className={`lg:hidden inline-flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-xl border transition ${
                isHomeHero
                  ? 'border-white/15 bg-white/5 text-white'
                  : 'border-slate-200 dark:border-white/15 bg-slate-100 dark:bg-white/5'
              }`}
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-white/10 bg-pitch-950/95 backdrop-blur-xl text-white">
          <div className="mx-auto max-w-7xl px-4 py-4 grid grid-cols-2 gap-2">
            {links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                    isActive
                      ? 'bg-neon/15 text-neon border border-neon/40'
                      : 'bg-white/5 text-slate-200 border border-white/5 hover:border-white/20'
                  }`
                }
              >
                <span>{link.label}</span>
                {link.live && (
                  <span className="h-2 w-2 rounded-full bg-rose-500 animate-pulse-live" />
                )}
              </NavLink>
            ))}
            <Link
              to="/admin"
              onClick={() => setMobileOpen(false)}
              className="col-span-2 mt-1 flex items-center justify-center gap-2 rounded-xl bg-neon px-4 py-2.5 text-sm font-bold text-pitch-950"
            >
              <ShieldCheck className="w-4 h-4" />
              {t.nav.admin}
            </Link>
          </div>
        </div>
      )}
    </header>
  );
};
