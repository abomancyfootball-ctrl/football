import React from 'react';
import { Calendar, Clock, MapPin, Radio, ShieldAlert, Trophy, User, X } from 'lucide-react';
import type { Match } from '../types';
import { useApp } from '../context/AppContext';
import { pick } from '../lib/i18n';
import { formatMatchDate, formatMatchTime } from '../lib/standings';
import { TeamLogo } from './TeamLogo';

interface Props {
  match: Match | null;
  onClose: () => void;
}

export const MatchDetailModal: React.FC<Props> = ({ match, onClose }) => {
  const { lang, t, getTeamById } = useApp();
  if (!match) return null;

  const home = getTeamById(match.homeTeamId);
  const away = getTeamById(match.awayTeamId);
  const isLive = match.status === 'LIVE';
  const sortedEvents = [...(match.events || [])].sort((a, b) => a.minute - b.minute);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/75 backdrop-blur-sm" onClick={onClose} />
      <div className="relative z-10 w-full max-w-2xl glass-panel rounded-3xl overflow-hidden border border-neon/30 shadow-2xl">
        {/* Top banner */}
        <div className="relative bg-gradient-to-br from-pitch-900 via-pitch-950 to-black p-6 sm:p-8 text-white">
          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 end-4 rounded-xl bg-white/10 p-2 hover:bg-white/20 transition"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="text-center mb-5">
            {isLive ? (
              <span className="badge-live">
                <Radio className="w-3 h-3 animate-pulse-live" />
                {t.common.live} {match.minute}'
              </span>
            ) : match.status === 'COMPLETED' ? (
              <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-bold uppercase tracking-wider">
                {t.common.completed} • {t.stages[match.stage]}
              </span>
            ) : (
              <span className="badge-neon">
                {t.stages[match.stage]}
              </span>
            )}
          </div>

          <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-4">
            <div className="flex flex-col items-center text-center gap-2">
              <TeamLogo team={home} size={64} />
              <p className="font-bold text-sm sm:text-lg leading-tight">
                {home ? pick(lang, home.nameEn, home.nameAr) : pick(lang, match.homePlaceholderEn, match.homePlaceholderAr) || t.common.tbd}
              </p>
            </div>

            <div className="text-center px-5 py-3 rounded-2xl bg-black/50 border border-white/15">
              {match.status === 'UPCOMING' ? (
                <div className="font-display text-3xl font-extrabold text-neon">
                  {formatMatchTime(match.kickoffAt, lang)}
                </div>
              ) : (
                <>
                  <div className={`font-display text-4xl sm:text-5xl font-extrabold ${isLive ? 'text-rose-400' : 'text-neon'}`}>
                    {match.homeScore ?? 0} : {match.awayScore ?? 0}
                  </div>
                  {match.homePenalties !== null && match.homePenalties !== undefined && (
                    <div className="text-xs font-bold text-amber-400 mt-1">
                      PEN {match.homePenalties} - {match.awayPenalties}
                    </div>
                  )}
                </>
              )}
            </div>

            <div className="flex flex-col items-center text-center gap-2">
              <TeamLogo team={away} size={64} />
              <p className="font-bold text-sm sm:text-lg leading-tight">
                {away ? pick(lang, away.nameEn, away.nameAr) : pick(lang, match.awayPlaceholderEn, match.awayPlaceholderAr) || t.common.tbd}
              </p>
            </div>
          </div>

          {/* Match meta pills */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-slate-300">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-neon" />
              {formatMatchDate(match.kickoffAt, lang)}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-neon" />
              {formatMatchTime(match.kickoffAt, lang)}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-neon" />
              {pick(lang, match.stadiumEn, match.stadiumAr)}
            </span>
            {(match.refereeEn || match.refereeAr) && (
              <span className="inline-flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-neon" />
                {t.common.referee}: {pick(lang, match.refereeEn, match.refereeAr)}
              </span>
            )}
          </div>
        </div>

        {/* Events timeline */}
        <div className="p-6 max-h-[45vh] overflow-y-auto">
          <h4 className="font-display text-lg font-bold uppercase tracking-wide mb-4 flex items-center gap-2">
            <Trophy className="w-4 h-4 text-emerald-600 dark:text-neon" />
            {lang === 'ar' ? 'أحداث المباراة ومسجلو الأهداف' : 'Match Events & Goal Scorers'}
          </h4>

          {sortedEvents.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 dark:border-white/15 py-8 text-center text-sm text-slate-500">
              {lang === 'ar'
                ? 'لا توجد أحداث مسجلة لهذه المباراة بعد.'
                : 'No match events recorded yet.'}
            </div>
          ) : (
            <div className="space-y-2.5">
              {sortedEvents.map((ev) => {
                const isHome = ev.teamId === match.homeTeamId;
                return (
                  <div
                    key={ev.id}
                    className={`flex items-center gap-3 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-pitch-950/70 px-4 py-2.5 ${
                      isHome ? 'flex-row' : 'flex-row-reverse text-end'
                    }`}
                  >
                    <span className="font-display text-base font-extrabold text-emerald-700 dark:text-neon min-w-[34px]">
                      {ev.minute}'
                    </span>
                    <span className="shrink-0">
                      {ev.type === 'GOAL' || ev.type === 'PENALTY' ? (
                        <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-neon/20 text-emerald-700 dark:text-neon text-xs font-black">
                          ⚽
                        </span>
                      ) : ev.type === 'YELLOW' ? (
                        <span className="inline-block h-4 w-3 rounded-sm bg-amber-400" />
                      ) : ev.type === 'RED' ? (
                        <span className="inline-block h-4 w-3 rounded-sm bg-rose-500" />
                      ) : (
                        <ShieldAlert className="w-4 h-4 text-sky-400" />
                      )}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-bold truncate">
                        {pick(lang, ev.playerNameEn, ev.playerNameAr)}
                      </p>
                      <p className="text-[11px] uppercase text-slate-500 dark:text-slate-400">
                        {ev.type}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
