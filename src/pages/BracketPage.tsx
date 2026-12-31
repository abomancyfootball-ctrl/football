import React, { useMemo, useState } from 'react';
import { GitBranch, Trophy } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { Match } from '../types';
import { pick } from '../lib/i18n';
import { formatMatchDate, getMatchWinnerId } from '../lib/standings';
import { TeamLogo } from '../components/TeamLogo';
import { MatchDetailModal } from '../components/MatchDetailModal';

const BracketMatchBox: React.FC<{
  match?: Match;
  label: string;
  onSelect: (m: Match) => void;
  highlight?: boolean;
}> = ({ match, label, onSelect, highlight = false }) => {
  const { lang, t, getTeamById } = useApp();
  const home = getTeamById(match?.homeTeamId);
  const away = getTeamById(match?.awayTeamId);
  const winnerId = match ? getMatchWinnerId(match) : null;

  const TeamRow = ({
    team,
    placeholder,
    score,
    pen,
    isWinner,
  }: {
    team: ReturnType<typeof getTeamById>;
    placeholder?: string;
    score?: number | null;
    pen?: number | null;
    isWinner: boolean;
  }) => (
    <div
      className={`flex items-center justify-between gap-2 px-3 py-2.5 text-xs ${
        isWinner ? 'bg-neon/15 font-extrabold text-emerald-700 dark:text-neon' : ''
      }`}
    >
      <div className="flex items-center gap-2 min-w-0">
        <TeamLogo team={team} size={22} />
        <span className="truncate font-semibold">
          {team ? pick(lang, team.nameEn, team.nameAr) : placeholder || t.common.tbd}
        </span>
      </div>
      <div className="flex items-center gap-1 shrink-0">
        <span className={`font-display text-base font-extrabold ${isWinner ? 'text-neon' : ''}`}>
          {score !== null && score !== undefined ? score : '-'}
        </span>
        {pen !== null && pen !== undefined && (
          <span className="text-[10px] text-amber-400">({pen})</span>
        )}
      </div>
    </div>
  );

  return (
    <button
      type="button"
      disabled={!match}
      onClick={() => match && onSelect(match)}
      className={`w-full text-start overflow-hidden rounded-2xl border transition ${
        highlight
          ? 'border-neon/60 bg-pitch-900 shadow-neon'
          : 'border-slate-200 dark:border-white/15 bg-white dark:bg-pitch-900/90 hover:border-neon/60'
      }`}
    >
      <div className="flex items-center justify-between px-3 py-1.5 border-b border-slate-200 dark:border-white/10 bg-slate-100/80 dark:bg-pitch-950/80 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
        <span className={highlight ? 'text-neon' : ''}>{label}</span>
        <span>{match ? formatMatchDate(match.kickoffAt, lang) : ''}</span>
      </div>
      <div className="divide-y divide-slate-200/70 dark:divide-white/10">
        <TeamRow
          team={home}
          placeholder={pick(lang, match?.homePlaceholderEn, match?.homePlaceholderAr)}
          score={match?.homeScore}
          pen={match?.homePenalties}
          isWinner={Boolean(winnerId && match?.homeTeamId === winnerId)}
        />
        <TeamRow
          team={away}
          placeholder={pick(lang, match?.awayPlaceholderEn, match?.awayPlaceholderAr)}
          score={match?.awayScore}
          pen={match?.awayPenalties}
          isWinner={Boolean(winnerId && match?.awayTeamId === winnerId)}
        />
      </div>
    </button>
  );
};

export const BracketPage: React.FC = () => {
  const { lang, t, state, getTeamById } = useApp();
  const [selectedMatch, setSelectedMatch] = useState<Match | null>(null);

  const r16 = useMemo(() => state.matches.filter((m) => m.stage === 'R16'), [state.matches]);
  const qfs = useMemo(() => state.matches.filter((m) => m.stage === 'QF'), [state.matches]);
  const sfs = useMemo(() => state.matches.filter((m) => m.stage === 'SF'), [state.matches]);
  const finalMatch = useMemo(() => state.matches.find((m) => m.stage === 'FINAL'), [state.matches]);

  const championId = finalMatch ? getMatchWinnerId(finalMatch) : null;
  const champion = getTeamById(championId);

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <div className="mb-10 text-center max-w-2xl mx-auto">
        <span className="badge-neon mb-2">
          <GitBranch className="w-3 h-3" /> {lang === 'ar' ? 'الأدوار الإقصائية' : 'Knockout Stage'}
        </span>
        <h1 className="section-title">{t.sections.bracketTitle}</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">
          {t.sections.bracketSub}
        </p>
      </div>

      {/* Optional Round of 16 if present */}
      {r16.length > 0 && (
        <div className="mb-10">
          <h3 className="font-display text-xl font-bold uppercase tracking-wider text-center text-emerald-700 dark:text-neon mb-4">
            {t.stages.R16}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {r16.map((m, i) => (
              <BracketMatchBox key={m.id} match={m} label={`R16-${i + 1}`} onSelect={setSelectedMatch} />
            ))}
          </div>
        </div>
      )}

      {/* Visual Bracket Tree */}
      <div className="overflow-x-auto pb-4">
        <div className="min-w-[920px] grid grid-cols-[1fr_1fr_1.15fr_1fr_1fr] items-center gap-5 pitch-grid-bg rounded-3xl border border-slate-200 dark:border-white/10 p-6 sm:p-8">
          {/* Left Quarter-Finals */}
          <div className="space-y-12">
            <div className="text-center text-[11px] font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">
              {t.stages.QF}
            </div>
            <BracketMatchBox match={qfs[0]} label="QF 1" onSelect={setSelectedMatch} />
            <BracketMatchBox match={qfs[2]} label="QF 3" onSelect={setSelectedMatch} />
          </div>

          {/* Left Semi-Final */}
          <div className="space-y-4">
            <div className="text-center text-[11px] font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">
              {t.stages.SF}
            </div>
            <BracketMatchBox match={sfs[0]} label="SF 1" onSelect={setSelectedMatch} />
          </div>

          {/* Center Final + Trophy */}
          <div className="space-y-5 text-center">
            <div className="relative mx-auto w-24 h-24 rounded-full bg-gradient-to-br from-amber-400/20 via-neon/15 to-transparent border border-neon/40 flex items-center justify-center shadow-neon animate-float-slow">
              <Trophy className="w-11 h-11 text-amber-400 drop-shadow-[0_0_16px_rgba(251,191,36,0.5)]" />
            </div>
            <div className="text-xs font-black uppercase tracking-[0.22em] text-emerald-700 dark:text-neon">
              {t.stages.FINAL}
            </div>
            <BracketMatchBox
              match={finalMatch}
              label="GRAND FINAL"
              onSelect={setSelectedMatch}
              highlight
            />
            {champion && (
              <div className="rounded-2xl border border-amber-400/50 bg-amber-500/15 p-3">
                <p className="text-[10px] font-bold uppercase tracking-widest text-amber-400">
                  {lang === 'ar' ? 'بطل النسخة' : 'Champion'}
                </p>
                <div className="mt-1 flex items-center justify-center gap-2 font-display text-xl font-extrabold text-white">
                  <TeamLogo team={champion} size={26} />
                  {pick(lang, champion.nameEn, champion.nameAr)}
                </div>
              </div>
            )}
          </div>

          {/* Right Semi-Final */}
          <div className="space-y-4">
            <div className="text-center text-[11px] font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">
              {t.stages.SF}
            </div>
            <BracketMatchBox match={sfs[1]} label="SF 2" onSelect={setSelectedMatch} />
          </div>

          {/* Right Quarter-Finals */}
          <div className="space-y-12">
            <div className="text-center text-[11px] font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">
              {t.stages.QF}
            </div>
            <BracketMatchBox match={qfs[1]} label="QF 2" onSelect={setSelectedMatch} />
            <BracketMatchBox match={qfs[3]} label="QF 4" onSelect={setSelectedMatch} />
          </div>
        </div>
      </div>

      <MatchDetailModal match={selectedMatch} onClose={() => setSelectedMatch(null)} />
    </div>
  );
};
