import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Award,
  Calendar,
  ChevronRight,
  Flame,
  GitBranch,
  Newspaper,
  Radio,
  Shield,
  Trophy,
  Users,
  BarChart3,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { Match } from '../types';
import { pick } from '../lib/i18n';
import { assetUrl } from '../lib/asset';
import { computeGroupStandings, formatMatchDate, formatMatchTime } from '../lib/standings';
import { TeamLogo } from '../components/TeamLogo';
import { TournamentLogo } from '../components/TournamentLogo';
import { MatchCard } from '../components/MatchCard';
import { MatchDetailModal } from '../components/MatchDetailModal';

function useCountdown(targetIso: string) {
  const calc = () => {
    const diff = Math.max(0, new Date(targetIso).getTime() - Date.now());
    return {
      days: Math.floor(diff / 86400000),
      hours: Math.floor((diff % 86400000) / 3600000),
      mins: Math.floor((diff % 3600000) / 60000),
      secs: Math.floor((diff % 60000) / 1000),
    };
  };
  const [time, setTime] = useState(calc);
  useEffect(() => {
    const id = window.setInterval(() => setTime(calc()), 1000);
    return () => window.clearInterval(id);
  }, [targetIso]);
  return time;
}

export const HomePage: React.FC = () => {
  const { lang, t, state, getTeamById } = useApp();
  const [selectedMatch, setSelectedMatch] = useState<Match | null>(null);
  const countdown = useCountdown(state.settings.kickoffDate);

  const liveMatches = useMemo(() => state.matches.filter((m) => m.status === 'LIVE'), [state.matches]);
  const upcomingMatches = useMemo(
    () =>
      state.matches
        .filter((m) => m.status === 'UPCOMING' && m.homeTeamId && m.awayTeamId)
        .sort((a, b) => new Date(a.kickoffAt).getTime() - new Date(b.kickoffAt).getTime()),
    [state.matches],
  );
  const completedMatches = useMemo(
    () =>
      state.matches
        .filter((m) => m.status === 'COMPLETED')
        .sort((a, b) => new Date(b.kickoffAt).getTime() - new Date(a.kickoffAt).getTime()),
    [state.matches],
  );

  const featuredMatch = useMemo(
    () =>
      liveMatches[0] ||
      state.matches.find((m) => m.featured && m.status === 'UPCOMING') ||
      upcomingMatches[0] ||
      state.matches[0],
    [liveMatches, upcomingMatches, state.matches],
  );

  const featuredGroupRows = useMemo(
    () => computeGroupStandings(state.teams, state.matches, 'A'),
    [state.teams, state.matches],
  );

  const totalGoals = useMemo(
    () =>
      state.matches.reduce(
        (sum, m) => sum + (Number(m.homeScore) || 0) + (Number(m.awayScore) || 0),
        0,
      ),
    [state.matches],
  );

  const topScorers = useMemo(
    () => [...state.players].sort((a, b) => b.goals - a.goals || b.assists - a.assists).slice(0, 6),
    [state.players],
  );

  const showcaseMatches = useMemo(
    () => [...liveMatches, ...upcomingMatches.slice(0, 2), ...completedMatches.slice(0, 3)].slice(0, 6),
    [liveMatches, upcomingMatches, completedMatches],
  );

  const featuredHome = getTeamById(featuredMatch?.homeTeamId);
  const featuredAway = getTeamById(featuredMatch?.awayTeamId);

  const tickerItems = useMemo(
    () => [
      ...liveMatches.map(
        (m) =>
          `${t.common.live} ${m.minute}' • ${pick(lang, getTeamById(m.homeTeamId)?.nameEn, getTeamById(m.homeTeamId)?.nameAr)} ${m.homeScore ?? 0}-${m.awayScore ?? 0} ${pick(lang, getTeamById(m.awayTeamId)?.nameEn, getTeamById(m.awayTeamId)?.nameAr)}`,
      ),
      ...state.news.map((n) => pick(lang, n.titleEn, n.titleAr)),
      `#${state.settings.season} • ${pick(lang, state.settings.subtitleEn, state.settings.subtitleAr)}`,
    ],
    [liveMatches, state.news, state.settings, lang, t.common.live, getTeamById],
  );

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-clip">
      {/* ===== FULL-BLEED PLAYER HERO (100% BACKGROUND, VIVID & COMPLETE) ===== */}
      <section className="relative w-full overflow-hidden bg-[#030A0F] text-white">
        {/* Full-bleed edge-to-edge player photo anchored cleanly so head, body, ball & trail are all visible */}
        <div className="relative w-full min-h-[calc(100vh-4rem)] flex flex-col justify-between">
          <img
            src="./images/site-bg.jpg"
            alt="Abu Mansi Cup Background"
            className="pointer-events-none select-none absolute inset-0 h-full w-full object-cover object-[50%_18%] animate-ken-burns"
          />

          {/* Balanced mobile scrim so text is crystal clear on phones; narrow edge fade on desktop */}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#030A0F]/90 via-[#030A0F]/45 to-[#030A0F]/35 lg:hidden" />
          <div
            className={`pointer-events-none absolute inset-0 hidden lg:block ${
              lang === 'ar'
                ? 'bg-[linear-gradient(270deg,rgba(3,10,15,0.88)_0%,rgba(3,10,15,0.52)_34%,rgba(3,10,15,0.0)_60%)]'
                : 'bg-[linear-gradient(90deg,rgba(3,10,15,0.88)_0%,rgba(3,10,15,0.52)_34%,rgba(3,10,15,0.0)_60%)]'
            }`}
          />
          {/* Subtle bottom fade only at the very bottom edge to blend smoothly into the ticker */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#030A0F] to-transparent" />

          {/* Ambient energy streaks & floating sparks over the open background */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden opacity-40">
            <span className="energy-streak top-[20%]" style={{ animationDelay: '0s' }} />
            <span className="energy-streak top-[58%]" style={{ animationDelay: '3.5s' }} />
          </div>

          {/* Text overlay cleanly positioned on the side (leaves center player unobstructed) */}
          <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 pt-8 sm:pt-14 pb-8 flex-1 flex items-center">
            <div className="w-full max-w-xl">
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45 }}
                className="flex flex-wrap items-center gap-2 mb-4"
              >
                <span className="inline-flex items-center gap-2 rounded-full border border-neon/40 bg-pitch-950/70 backdrop-blur-md px-3 py-1 text-[11px] sm:text-xs font-bold uppercase tracking-wider text-neon max-w-full">
                  <TournamentLogo size={18} className="shrink-0" />
                  <span className="truncate">{t.hero.badge}</span>
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/40 bg-pitch-950/70 backdrop-blur-md px-3 py-1 text-[11px] sm:text-xs font-bold uppercase tracking-wider text-cyan-200 max-w-full">
                  {state.settings.playersPerTeam ?? 5}v{state.settings.playersPerTeam ?? 5} • {t.rules.subs}:{' '}
                  {state.settings.subsTbd ? t.rules.subsTbd : state.settings.maxSubstitutes ?? 0}
                </span>
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.06 }}
                className="font-display text-4xl sm:text-6xl xl:text-[5.25rem] font-extrabold uppercase leading-[0.98] tracking-tight break-words drop-shadow-[0_4px_24px_rgba(0,0,0,0.85)]"
              >
                {lang === 'ar' ? (
                  <>
                    <span className="block">{state.settings.tournamentNameAr}</span>
                    <span className="block text-neon mt-1">{state.settings.season}</span>
                  </>
                ) : (
                  <>
                    <span className="block">ABU MANSI</span>
                    <span className="block text-neon drop-shadow-[0_0_24px_rgba(57,255,20,0.45)]">
                      CUP {state.settings.season}
                    </span>
                  </>
                )}
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.12 }}
                className="mt-4 font-display text-xl sm:text-2xl font-bold uppercase tracking-wide text-white drop-shadow-[0_2px_12px_rgba(0,0,0,0.85)]"
              >
                {pick(lang, state.settings.subtitleEn, state.settings.subtitleAr)}
              </motion.p>

              <motion.p
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.18 }}
                className="mt-2.5 max-w-md text-sm sm:text-base text-slate-200 leading-relaxed drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)]"
              >
                {t.hero.desc}
              </motion.p>

              {/* Countdown Timer */}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.24 }}
                className="mt-6"
              >
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-neon mb-2">
                  {t.hero.countdownTitle}
                </p>
                <div className="flex w-full max-w-xs sm:w-auto sm:inline-flex items-center justify-between gap-1 sm:gap-3 rounded-2xl border border-white/15 bg-black/55 backdrop-blur-md px-3 sm:px-4 py-2.5">
                  {[
                    { label: t.hero.days, value: countdown.days },
                    { label: t.hero.hours, value: countdown.hours },
                    { label: t.hero.mins, value: countdown.mins },
                    { label: t.hero.secs, value: countdown.secs },
                  ].map((unit, idx) => (
                    <React.Fragment key={unit.label}>
                      <div className="text-center flex-1 sm:flex-none min-w-[38px] sm:min-w-[54px]">
                        <div className="font-display text-xl sm:text-3xl font-extrabold text-white tabular-nums leading-none">
                          {String(unit.value).padStart(2, '0')}
                        </div>
                        <div className="text-[9px] sm:text-[10px] font-semibold uppercase tracking-wider text-slate-300 mt-1">
                          {unit.label}
                        </div>
                      </div>
                      {idx < 3 && <span className="text-neon/60 font-bold text-base sm:text-xl pb-3">:</span>}
                    </React.Fragment>
                  ))}
                </div>
              </motion.div>

              {/* CTA buttons */}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.3 }}
                className="mt-7 flex flex-wrap items-center gap-3"
              >
                <Link to="/matches" className="btn-primary btn-glow-pulse text-base px-6 py-3">
                  {t.common.viewFixtures}
                  <ArrowRight className={`w-4 h-4 ${lang === 'ar' ? 'rotate-180' : ''}`} />
                </Link>
                <Link
                  to="/teams"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-black/45 backdrop-blur-md px-6 py-3 text-base font-semibold text-white transition hover:border-neon hover:text-neon"
                >
                  {t.common.exploreTeams}
                </Link>
              </motion.div>
            </div>
          </div>
        </div>

        {/* ===== 3-COLUMN GLASS CARDS PLACED CLEANLY BELOW THE FULL PLAYER IMAGE ===== */}
        <div className="relative z-10 bg-gradient-to-b from-[#030A0F] via-pitch-950/95 to-pitch-950 pb-12 pt-4">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {/* Card 1: Featured Match */}
            {featuredMatch && (
              <div
                onClick={() => setSelectedMatch(featuredMatch)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => e.key === 'Enter' && setSelectedMatch(featuredMatch)}
                className="cursor-pointer rounded-2xl border border-white/15 bg-pitch-900/75 backdrop-blur-xl p-5 hover:border-neon/50 transition"
              >
                <div className="flex items-center justify-between mb-4">
                  <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-neon">
                    {t.hero.nextMatch}
                  </span>
                  {featuredMatch.status === 'LIVE' ? (
                    <span className="badge-live">
                      <Radio className="w-3 h-3 animate-pulse-live" />
                      {t.common.live} {featuredMatch.minute}'
                    </span>
                  ) : (
                    <span className="text-[11px] text-slate-300 font-semibold">
                      {formatMatchDate(featuredMatch.kickoffAt, lang)}
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
                  <div className="flex flex-col items-center text-center gap-1.5">
                    <TeamLogo team={featuredHome} size={48} />
                    <span className="text-xs font-bold line-clamp-1">
                      {featuredHome ? pick(lang, featuredHome.nameEn, featuredHome.nameAr) : t.common.tbd}
                    </span>
                  </div>
                  <div className="text-center px-3 py-1.5 rounded-xl bg-black/50 border border-white/10">
                    {featuredMatch.status === 'LIVE' || featuredMatch.status === 'COMPLETED' ? (
                      <div className="font-display text-2xl font-extrabold text-neon">
                        {featuredMatch.homeScore ?? 0} - {featuredMatch.awayScore ?? 0}
                      </div>
                    ) : (
                      <div className="font-display text-xl font-bold text-white">
                        {t.common.vs}
                      </div>
                    )}
                  </div>
                  <div className="flex flex-col items-center text-center gap-1.5">
                    <TeamLogo team={featuredAway} size={48} />
                    <span className="text-xs font-bold line-clamp-1">
                      {featuredAway ? pick(lang, featuredAway.nameEn, featuredAway.nameAr) : t.common.tbd}
                    </span>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between text-[11px] text-slate-300">
                  <span className="truncate">{pick(lang, featuredMatch.stadiumEn, featuredMatch.stadiumAr)}</span>
                  <span className="font-semibold text-neon shrink-0 ms-2">
                    {formatMatchTime(featuredMatch.kickoffAt, lang)}
                  </span>
                </div>
              </div>
            )}

            {/* Card 2: Tournament Overview */}
            <div className="rounded-2xl border border-white/15 bg-pitch-900/75 backdrop-blur-xl p-5 flex flex-col justify-between">
              <div className="text-[11px] font-bold uppercase tracking-[0.18em] text-neon mb-4">
                {t.hero.overview}
              </div>
              <div className="grid grid-cols-4 gap-2 text-center">
                {[
                  { icon: Shield, value: state.teams.length, label: t.hero.teamsLabel },
                  { icon: Calendar, value: state.matches.length, label: t.hero.matchesLabel },
                  { icon: Flame, value: totalGoals, label: t.hero.goalsLabel },
                  { icon: Trophy, value: state.settings.season, label: t.hero.prizeLabel },
                ].map((item) => (
                  <div key={item.label} className="rounded-xl bg-black/35 border border-white/10 py-3 px-1">
                    <item.icon className="w-4 h-4 text-neon mx-auto mb-1.5" />
                    <div className="font-display text-2xl font-extrabold leading-none text-white">
                      {item.value}
                    </div>
                    <div className="text-[10px] font-semibold uppercase text-slate-400 mt-1">
                      {item.label}
                    </div>
                  </div>
                ))}
              </div>
              <p className="mt-3 text-[11px] text-center text-slate-300">
                {pick(lang, state.settings.stadiumEn, state.settings.stadiumAr)}
              </p>
            </div>

            {/* Card 3: Featured Group A */}
            <div className="rounded-2xl border border-white/15 bg-pitch-900/75 backdrop-blur-xl p-5">
              <div className="flex items-center justify-between mb-3">
                <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-neon">
                  {t.hero.featuredGroup} • {t.common.group} A
                </span>
                <Link to="/standings" className="text-[11px] font-semibold text-slate-300 hover:text-neon">
                  {t.common.viewAll}
                </Link>
              </div>
              <div className="space-y-1.5">
                <div className="grid grid-cols-[20px_1fr_32px_36px] text-[10px] font-bold uppercase text-slate-400 px-1.5">
                  <span>#</span>
                  <span>{t.standings.team}</span>
                  <span className="text-center">{t.standings.p}</span>
                  <span className="text-end">{t.standings.pts}</span>
                </div>
                {featuredGroupRows.slice(0, 4).map((row, idx) => (
                  <Link
                    key={row.team.id}
                    to={`/teams/${row.team.id}`}
                    className="grid grid-cols-[20px_1fr_32px_36px] items-center rounded-lg px-1.5 py-1.5 text-xs hover:bg-white/10 transition"
                  >
                    <span className={`font-bold ${idx < 2 ? 'text-neon' : 'text-slate-400'}`}>{idx + 1}</span>
                    <span className="flex items-center gap-2 min-w-0">
                      <TeamLogo team={row.team} size={20} />
                      <span className="font-semibold truncate">{pick(lang, row.team.nameEn, row.team.nameAr)}</span>
                    </span>
                    <span className="text-center text-slate-300">{row.played}</span>
                    <span className="text-end font-extrabold text-white">{row.points}</span>
                  </Link>
                ))}
              </div>
            </div>
          </div>
          </div>
        </div>
      </section>

      {/* ===== LIVE TICKER STRIP (Natural direction for EN & Arabic RTL) ===== */}
      <div className="w-full max-w-full overflow-hidden border-y border-neon/25 bg-neon text-pitch-950 py-2">
        <div
          className={`flex whitespace-nowrap w-max ${
            lang === 'ar' ? 'animate-ticker-rtl' : 'animate-ticker'
          }`}
        >
          {[...tickerItems, ...tickerItems].map((item, idx) => (
            <span
              key={idx}
              className="mx-6 inline-flex items-center gap-2 font-display text-sm sm:text-base font-extrabold uppercase tracking-wider"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-pitch-950 shrink-0" />
              {item}
            </span>
          ))}
        </div>
      </div>

      {/* ===== LIVE & RECENT MATCHES ===== */}
      <motion.section
        initial={{ opacity: 0, y: 26 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-14"
      >
        <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-700 dark:text-neon mb-1">
              {t.sections.liveSub}
            </p>
            <h2 className="section-title">{t.sections.liveTitle}</h2>
          </div>
          <Link to="/matches" className="btn-secondary">
            {t.common.viewAll}
            <ChevronRight className={`w-4 h-4 ${lang === 'ar' ? 'rotate-180' : ''}`} />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {showcaseMatches.map((m, idx) => (
            <motion.div
              key={m.id}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: idx * 0.06 }}
            >
              <MatchCard match={m} onSelect={setSelectedMatch} />
            </motion.div>
          ))}
        </div>
      </motion.section>

      {/* ===== QUICK NAVIGATION BENTO ===== */}
      <motion.section
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.5 }}
        className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-14"
      >
        <h2 className="section-title mb-6">{t.sections.quickNav}</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3.5">
          {[
            { to: '/teams', icon: Shield, label: t.nav.teams, sub: `${state.teams.length} ${t.hero.teamsLabel}`, color: 'from-emerald-500/20 to-neon/5' },
            { to: '/matches', icon: Calendar, label: t.nav.matches, sub: `${state.matches.length} ${t.hero.matchesLabel}`, color: 'from-sky-500/20 to-sky-500/5' },
            { to: '/standings', icon: BarChart3, label: t.nav.standings, sub: lang === 'ar' ? 'تحديث تلقائي' : 'Auto Ranked', color: 'from-amber-500/20 to-amber-500/5' },
            { to: '/bracket', icon: GitBranch, label: t.nav.bracket, sub: lang === 'ar' ? 'الأدوار الإقصائية' : 'Knockout Path', color: 'from-purple-500/20 to-purple-500/5' },
            { to: '/players', icon: Award, label: t.nav.players, sub: `${state.players.length} ${t.common.playersCount}`, color: 'from-rose-500/20 to-rose-500/5' },
            { to: '/news', icon: Newspaper, label: t.nav.news, sub: `${state.news.length} ${lang === 'ar' ? 'أخبار' : 'Stories'}`, color: 'from-cyan-500/20 to-cyan-500/5' },
          ].map((tile) => (
            <Link
              key={tile.to}
              to={tile.to}
              className={`group rounded-2xl border border-slate-200 dark:border-white/10 bg-gradient-to-br ${tile.color} bg-white dark:bg-pitch-900/70 p-4 transition hover:-translate-y-1 hover:border-neon/60`}
            >
              <tile.icon className="w-6 h-6 text-emerald-700 dark:text-neon mb-3 transition-transform group-hover:scale-110" />
              <div className="font-bold text-sm text-slate-900 dark:text-white">{tile.label}</div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">{tile.sub}</div>
            </Link>
          ))}
        </div>
      </motion.section>

      {/* ===== TOP PLAYERS STRIP (Jersey Number Cards) ===== */}
      <motion.section
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.5 }}
        className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-14"
      >
        <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-700 dark:text-neon mb-1">
              {t.stats.topScorers}
            </p>
            <h2 className="section-title">{t.sections.playersTitle}</h2>
          </div>
          <Link to="/players" className="btn-secondary">
            {t.common.viewAll}
            <ChevronRight className={`w-4 h-4 ${lang === 'ar' ? 'rotate-180' : ''}`} />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {topScorers.map((p, idx) => {
            const tm = getTeamById(p.teamId);
            return (
              <Link
                key={p.id}
                to="/players"
                className="group relative overflow-hidden glass-card rounded-2xl p-4 transition hover:-translate-y-1 hover:border-neon/60"
              >
                <div
                  className="absolute -top-6 -end-6 h-24 w-24 rounded-full blur-2xl opacity-25 transition group-hover:opacity-45"
                  style={{ background: tm?.primaryColor || '#39FF14' }}
                />
                <div className="flex items-start justify-between mb-6 relative z-10">
                  <span className="font-display text-4xl font-extrabold text-slate-300 dark:text-white/25 leading-none">
                    {String(p.number).padStart(2, '0')}
                  </span>
                  {idx === 0 ? (
                    <span className="rounded-full bg-amber-500/20 border border-amber-400/50 px-2 py-0.5 text-[10px] font-bold text-amber-400">
                      #1
                    </span>
                  ) : (
                    <TeamLogo team={tm} size={26} />
                  )}
                </div>
                <div className="relative z-10">
                  <p className="font-bold text-sm truncate text-slate-900 dark:text-white">
                    {pick(lang, p.nameEn, p.nameAr)}
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                    {tm ? pick(lang, tm.nameEn, tm.nameAr) : ''}
                  </p>
                  <div className="mt-3 pt-2.5 border-t border-slate-200 dark:border-white/10 flex items-center justify-between text-xs font-bold">
                    <span className="text-emerald-700 dark:text-neon">{p.goals} {t.stats.goals}</span>
                    <span className="text-slate-500 dark:text-slate-400">{p.assists}A</span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </motion.section>

      {/* ===== TROPHY PROMO & LATEST NEWS ===== */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Trophy Feature Banner */}
          <div className="lg:col-span-5 relative overflow-hidden rounded-3xl border border-neon/30 bg-pitch-950 text-white min-h-[340px] flex flex-col justify-end p-6 sm:p-8">
            <img
              src="./images/trophy-banner.jpg"
              alt="Abu Mansi Cup Trophy"
              className="absolute inset-0 h-full w-full object-cover opacity-85"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-pitch-950 via-pitch-950/60 to-transparent" />
            <div className="relative z-10">
              <span className="badge-neon mb-3">{t.stages.FINAL}</span>
              <h3 className="font-display text-3xl sm:text-4xl font-extrabold uppercase leading-tight">
                {lang === 'ar' ? 'طريق المجد نحو الكأس الذهبية' : 'Road to the Golden Cup'}
              </h3>
              <p className="mt-2 text-sm text-slate-300">
                {lang === 'ar' ? 'الكأس الذهبية — دورة قرية أبو منسي' : 'The Golden Cup — Abu Mansi Village'}
              </p>
              <Link to="/bracket" className="btn-primary mt-5">
                <GitBranch className="w-4 h-4" />
                {t.nav.bracket}
              </Link>
            </div>
          </div>

          {/* Latest News list */}
          <div className="lg:col-span-7 flex flex-col">
            <div className="flex items-end justify-between mb-4">
              <h2 className="section-title text-2xl sm:text-3xl">{t.sections.newsTitle}</h2>
              <Link to="/news" className="text-xs font-bold uppercase text-emerald-700 dark:text-neon hover:underline">
                {t.common.viewAll}
              </Link>
            </div>
            <div className="grid sm:grid-cols-2 gap-4 flex-1">
              {state.news.slice(0, 4).map((article) => (
                <Link
                  key={article.id}
                  to="/news"
                  className="group glass-card rounded-2xl overflow-hidden flex flex-col hover:border-neon/50 transition"
                >
                  <div className="h-32 overflow-hidden bg-pitch-900 relative">
                    <img
                      src={assetUrl(article.imageUrl) || './images/match-action-1.jpg'}
                      alt={pick(lang, article.titleEn, article.titleAr)}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <span className="absolute top-2.5 start-2.5 rounded-full bg-black/75 backdrop-blur px-2.5 py-0.5 text-[10px] font-bold uppercase text-neon">
                      {article.type}
                    </span>
                  </div>
                  <div className="p-4 flex-1 flex flex-col justify-between">
                    <h4 className="font-bold text-sm leading-snug line-clamp-2 text-slate-900 dark:text-white">
                      {pick(lang, article.titleEn, article.titleAr)}
                    </h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 line-clamp-2">
                      {pick(lang, article.summaryEn, article.summaryAr)}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      <MatchDetailModal match={selectedMatch} onClose={() => setSelectedMatch(null)} />
    </div>
  );
};
