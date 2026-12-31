import React, { useMemo, useState } from 'react';
import { Calendar, Radio } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { Match, MatchStage } from '../types';
import { MatchCard } from '../components/MatchCard';
import { MatchDetailModal } from '../components/MatchDetailModal';

export const MatchesPage: React.FC = () => {
  const { lang, t, state } = useApp();
  const [stage, setStage] = useState<'ALL' | MatchStage>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'LIVE' | 'UPCOMING' | 'COMPLETED'>('ALL');
  const [selectedMatch, setSelectedMatch] = useState<Match | null>(null);

  const liveCount = useMemo(() => state.matches.filter((m) => m.status === 'LIVE').length, [state.matches]);

  const filtered = useMemo(() => {
    return state.matches
      .filter((m) => (stage === 'ALL' ? true : m.stage === stage))
      .filter((m) => (statusFilter === 'ALL' ? true : m.status === statusFilter))
      .sort((a, b) => {
        if (a.status === 'LIVE' && b.status !== 'LIVE') return -1;
        if (b.status === 'LIVE' && a.status !== 'LIVE') return 1;
        return new Date(a.kickoffAt).getTime() - new Date(b.kickoffAt).getTime();
      });
  }, [state.matches, stage, statusFilter]);

  const groupedByMatchday = useMemo(() => {
    const map = new Map<number, Match[]>();
    for (const m of filtered) {
      const list = map.get(m.matchday) || [];
      list.push(m);
      map.set(m.matchday, list);
    }
    return Array.from(map.entries()).sort((a, b) => a[0] - b[0]);
  }, [filtered]);

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <div className="mb-8">
        <div className="flex flex-wrap items-center gap-2 mb-2">
          <span className="badge-neon">
            <Calendar className="w-3 h-3" /> {state.matches.length} {t.hero.matchesLabel}
          </span>
          {liveCount > 0 && (
            <span className="badge-live">
              <Radio className="w-3 h-3 animate-pulse-live" /> {liveCount} {t.common.live}
            </span>
          )}
        </div>
        <h1 className="section-title">{t.nav.matches}</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          {lang === 'ar'
            ? 'مركز المباريات الكامل — المباشر، القادمة، والنتائج النهائية مع مسجلي الأهداف.'
            : 'Complete match center featuring live scores, upcoming fixtures, final results, and goal scorers.'}
        </p>
      </div>

      {/* Filters toolbar */}
      <div className="glass-card rounded-2xl p-4 mb-8 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        {/* Stage filter */}
        <div className="flex flex-wrap gap-1.5">
          {(['ALL', 'GROUP', 'R16', 'QF', 'SF', 'FINAL'] as const).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setStage(s)}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-bold uppercase transition ${
                stage === s
                  ? 'bg-neon text-pitch-950'
                  : 'bg-slate-100 dark:bg-pitch-950/70 text-slate-600 dark:text-slate-300 hover:text-neon'
              }`}
            >
              {t.stages[s]}
            </button>
          ))}
        </div>

        {/* Status filter */}
        <div className="flex flex-wrap gap-1.5">
          {(['ALL', 'LIVE', 'UPCOMING', 'COMPLETED'] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold uppercase transition ${
                statusFilter === st
                  ? st === 'LIVE'
                    ? 'border-rose-500 bg-rose-500 text-white'
                    : 'border-neon bg-neon/15 text-emerald-700 dark:text-neon'
                  : 'border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300 hover:border-neon/50'
              }`}
            >
              {st === 'LIVE' && <span className="h-2 w-2 rounded-full bg-current animate-pulse-live" />}
              {st === 'ALL'
                ? lang === 'ar' ? 'الكل' : 'All'
                : st === 'LIVE'
                ? t.common.live
                : st === 'UPCOMING'
                ? t.common.upcoming
                : t.common.completed}
            </button>
          ))}
        </div>
      </div>

      {/* Matches grouped by Matchday */}
      {groupedByMatchday.length === 0 ? (
        <div className="glass-card rounded-2xl p-12 text-center text-slate-500">
          {t.common.noData}
        </div>
      ) : (
        <div className="space-y-10">
          {groupedByMatchday.map(([md, list]) => (
            <section key={md}>
              <div className="flex items-center gap-3 mb-4">
                <h3 className="font-display text-2xl font-extrabold uppercase tracking-wide text-slate-900 dark:text-white">
                  {t.common.matchday} {md}
                </h3>
                <div className="h-px flex-1 bg-slate-200 dark:bg-white/10" />
                <span className="text-xs font-semibold text-slate-500">{list.length} {t.hero.matchesLabel}</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {list.map((m) => (
                  <MatchCard key={m.id} match={m} onSelect={setSelectedMatch} />
                ))}
              </div>
            </section>
          ))}
        </div>
      )}

      <MatchDetailModal match={selectedMatch} onClose={() => setSelectedMatch(null)} />
    </div>
  );
};
