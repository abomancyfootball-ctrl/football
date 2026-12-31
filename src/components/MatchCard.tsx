import React from 'react';
import { Calendar, MapPin, Radio, ChevronRight } from 'lucide-react';
import type { Match } from '../types';
import { useApp } from '../context/AppContext';
import { pick } from '../lib/i18n';
import { formatMatchDate, formatMatchTime } from '../lib/standings';
import { TeamLogo } from './TeamLogo';

interface Props {
  match: Match;
  onSelect?: (match: Match) => void;
  compact?: boolean;
}

export const MatchCard: React.FC<Props> = ({ match, onSelect, compact = false }) => {
  const { lang, t, getTeamById } = useApp();
  const home = getTeamById(match.homeTeamId);
  const away = getTeamById(match.awayTeamId);

  const isLive = match.status === 'LIVE';
  const isCompleted = match.status === 'COMPLETED';
  const stageLabel =
    match.stage === 'GROUP' && match.group
      ? `${t.common.group} ${match.group} • ${t.common.matchday} ${match.matchday}`
      : t.stages[match.stage];

  return (
    <button
      type="button"
      onClick={() => onSelect?.(match)}
      className={`group w-full text-start glass-card rounded-2xl transition-all duration-200 hover:-translate-y-0.5 hover:border-neon/50 ${
        isLive ? 'border-rose-500/50 shadow-[0_0_24px_rgba(244,63,94,0.18)]' : ''
      } ${compact ? 'p-3.5 sm:p-4' : 'p-3.5 sm:p-5'}`}
    >
      {/* Top meta row */}
      <div className="flex items-center justify-between gap-2 mb-4">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 truncate">
          {stageLabel}
        </span>

        {isLive ? (
          <span className="badge-live">
            <Radio className="w-3 h-3 animate-pulse-live" />
            {t.common.live} {match.minute}'
          </span>
        ) : isCompleted ? (
          <span className="rounded-full bg-slate-200 dark:bg-white/10 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
            {t.common.completed}
          </span>
        ) : (
          <span className="badge-neon">
            {t.common.upcoming}
          </span>
        )}
      </div>

      {/* Teams + Score */}
      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 sm:gap-3">
        {/* Home */}
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <TeamLogo team={home} size={32} className="sm:w-11 sm:h-11" />
          <div className="min-w-0">
            <p className="font-bold text-xs sm:text-base text-slate-900 dark:text-white truncate">
              {home ? pick(lang, home.nameEn, home.nameAr) : pick(lang, match.homePlaceholderEn, match.homePlaceholderAr) || t.common.tbd}
            </p>
            {home && (
              <p className="text-[11px] text-slate-500 dark:text-slate-400 uppercase font-medium">
                {home.shortName}
              </p>
            )}
          </div>
        </div>

        {/* Center Score / Time */}
        <div className="text-center px-2 sm:px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-pitch-950/90 border border-slate-200 dark:border-white/10 min-w-[60px] sm:min-w-[78px]">
          {isLive || isCompleted ? (
            <>
              <div
                className={`font-display text-2xl sm:text-3xl font-extrabold tracking-wider leading-none ${
                  isLive ? 'text-rose-500' : 'text-slate-900 dark:text-neon'
                }`}
              >
                {match.homeScore ?? 0} <span className="opacity-40 text-lg">-</span> {match.awayScore ?? 0}
              </div>
              {match.homePenalties !== null &&
                match.homePenalties !== undefined &&
                match.awayPenalties !== null &&
                match.awayPenalties !== undefined && (
                  <p className="text-[10px] font-bold text-amber-500 mt-0.5">
                    PEN {match.homePenalties}-{match.awayPenalties}
                  </p>
                )}
            </>
          ) : (
            <div className="leading-tight">
              <div className="font-display text-lg font-bold text-emerald-700 dark:text-neon">
                {formatMatchTime(match.kickoffAt, lang)}
              </div>
              <div className="text-[10px] font-semibold uppercase text-slate-500 dark:text-slate-400">
                {t.common.vs}
              </div>
            </div>
          )}
        </div>

        {/* Away */}
        <div className="flex items-center justify-end gap-2 sm:gap-3 min-w-0 text-end">
          <div className="min-w-0">
            <p className="font-bold text-xs sm:text-base text-slate-900 dark:text-white truncate">
              {away ? pick(lang, away.nameEn, away.nameAr) : pick(lang, match.awayPlaceholderEn, match.awayPlaceholderAr) || t.common.tbd}
            </p>
            {away && (
              <p className="text-[11px] text-slate-500 dark:text-slate-400 uppercase font-medium">
                {away.shortName}
              </p>
            )}
          </div>
          <TeamLogo team={away} size={32} className="sm:w-11 sm:h-11" />
        </div>
      </div>

      {/* Footer venue/date */}
      <div className="mt-4 pt-3 border-t border-slate-200/70 dark:border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
        <div className="flex items-center gap-3 min-w-0">
          <span className="inline-flex items-center gap-1 whitespace-nowrap">
            <Calendar className="w-3.5 h-3.5 text-emerald-600 dark:text-neon" />
            {formatMatchDate(match.kickoffAt, lang)}
          </span>
          <span className="inline-flex items-center gap-1 truncate">
            <MapPin className="w-3.5 h-3.5 text-emerald-600 dark:text-neon shrink-0" />
            <span className="truncate">{pick(lang, match.stadiumEn, match.stadiumAr)}</span>
          </span>
        </div>
        <span className="inline-flex items-center gap-0.5 font-semibold text-emerald-700 dark:text-neon opacity-80 group-hover:opacity-100 transition">
          {lang === 'ar' ? 'التفاصيل' : 'Details'}
          <ChevronRight className={`w-3.5 h-3.5 ${lang === 'ar' ? 'rotate-180' : ''}`} />
        </span>
      </div>
    </button>
  );
};
