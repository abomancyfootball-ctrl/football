import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { BarChart3, ArrowUpDown } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { pick } from '../lib/i18n';
import { computeGroupStandings, getAllGroups } from '../lib/standings';
import { TeamLogo } from '../components/TeamLogo';

type SortKey = 'points' | 'gd' | 'gf' | 'won';

export const StandingsPage: React.FC = () => {
  const { lang, t, state } = useApp();
  const [selectedGroup, setSelectedGroup] = useState<string>('ALL');
  const [sortBy, setSortBy] = useState<SortKey>('points');

  const groups = useMemo(() => getAllGroups(state.teams), [state.teams]);
  const visibleGroups = selectedGroup === 'ALL' ? groups : groups.filter((g) => g === selectedGroup);

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <span className="badge-neon mb-2">
            <BarChart3 className="w-3 h-3" /> {lang === 'ar' ? 'تحديث تلقائي مباشر' : 'Auto-Calculated Live'}
          </span>
          <h1 className="section-title">{t.sections.standingsTitle}</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            {t.sections.standingsSub}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Group selector */}
          <div className="inline-flex rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-pitch-900 p-1">
            {['ALL', ...groups].map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => setSelectedGroup(g)}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-bold uppercase transition ${
                  selectedGroup === g ? 'bg-neon text-pitch-950' : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {g === 'ALL' ? (lang === 'ar' ? 'الكل' : 'All') : `${t.common.group} ${g}`}
              </button>
            ))}
          </div>

          {/* Sort selector */}
          <div className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-pitch-900 px-3 py-1.5 text-xs">
            <ArrowUpDown className="w-3.5 h-3.5 text-emerald-600 dark:text-neon" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortKey)}
              className="bg-transparent font-bold outline-none cursor-pointer"
            >
              <option value="points" className="bg-pitch-950">{t.standings.pts}</option>
              <option value="gd" className="bg-pitch-950">{t.standings.gd}</option>
              <option value="gf" className="bg-pitch-950">{t.standings.gf}</option>
              <option value="won" className="bg-pitch-950">{t.standings.w}</option>
            </select>
          </div>
        </div>
      </div>

      <div className="space-y-8">
        {visibleGroups.map((g) => {
          const rows = computeGroupStandings(state.teams, state.matches, g);
          const sorted = [...rows].sort((a, b) => {
            if (b[sortBy] !== a[sortBy]) return b[sortBy] - a[sortBy];
            if (b.points !== a.points) return b.points - a.points;
            return b.gd - a.gd;
          });

          return (
            <div key={g} className="glass-card rounded-3xl overflow-hidden">
              <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-pitch-950/60">
                <h2 className="font-display text-2xl font-extrabold uppercase tracking-wide flex items-center gap-2.5">
                  <span className="h-3 w-3 rounded-full bg-neon shadow-neon" />
                  {t.common.group} {g}
                </h2>
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {t.standings.qualified}
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-white/10 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      <th className="py-3.5 px-4 text-start w-12">{t.standings.pos}</th>
                      <th className="py-3.5 px-4 text-start min-w-[200px]">{t.standings.team}</th>
                      <th className="py-3.5 px-2.5 text-center">{t.standings.p}</th>
                      <th className="py-3.5 px-2.5 text-center">{t.standings.w}</th>
                      <th className="py-3.5 px-2.5 text-center">{t.standings.d}</th>
                      <th className="py-3.5 px-2.5 text-center">{t.standings.l}</th>
                      <th className="py-3.5 px-2.5 text-center">{t.standings.gf}</th>
                      <th className="py-3.5 px-2.5 text-center">{t.standings.ga}</th>
                      <th className="py-3.5 px-2.5 text-center">{t.standings.gd}</th>
                      <th className="py-3.5 px-3 text-center">{t.standings.pts}</th>
                      <th className="py-3.5 px-4 text-center hidden sm:table-cell">{t.standings.form}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200/70 dark:divide-white/5">
                    {sorted.map((row, idx) => (
                      <tr
                        key={row.team.id}
                        className="group transition hover:bg-neon/5"
                      >
                        <td className="py-3.5 px-4 font-bold">
                          <span
                            className={`inline-flex h-7 w-7 items-center justify-center rounded-lg text-xs font-extrabold ${
                              idx < 2
                                ? 'bg-neon/20 text-emerald-700 dark:text-neon border border-neon/40'
                                : 'bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-400'
                            }`}
                          >
                            {idx + 1}
                          </span>
                        </td>
                        <td className="py-3.5 px-4">
                          <Link
                            to={`/teams/${row.team.id}`}
                            className="flex items-center gap-3 font-bold text-slate-900 dark:text-white group-hover:text-emerald-700 dark:group-hover:text-neon transition"
                          >
                            <TeamLogo team={row.team} size={32} />
                            <span>{pick(lang, row.team.nameEn, row.team.nameAr)}</span>
                          </Link>
                        </td>
                        <td className="py-3.5 px-2.5 text-center font-semibold">{row.played}</td>
                        <td className="py-3.5 px-2.5 text-center text-emerald-600 dark:text-emerald-400 font-semibold">{row.won}</td>
                        <td className="py-3.5 px-2.5 text-center text-slate-500">{row.drawn}</td>
                        <td className="py-3.5 px-2.5 text-center text-rose-500">{row.lost}</td>
                        <td className="py-3.5 px-2.5 text-center">{row.gf}</td>
                        <td className="py-3.5 px-2.5 text-center">{row.ga}</td>
                        <td className="py-3.5 px-2.5 text-center font-semibold">
                          <span className={row.gd > 0 ? 'text-emerald-600 dark:text-neon' : row.gd < 0 ? 'text-rose-500' : ''}>
                            {row.gd > 0 ? `+${row.gd}` : row.gd}
                          </span>
                        </td>
                        <td className="py-3.5 px-3 text-center">
                          <span className="inline-flex h-8 min-w-[34px] items-center justify-center rounded-lg bg-slate-900 dark:bg-neon text-white dark:text-pitch-950 font-display text-lg font-extrabold px-2">
                            {row.points}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 hidden sm:table-cell">
                          <div className="flex items-center justify-center gap-1">
                            {row.form.length === 0 ? (
                              <span className="text-xs text-slate-400">-</span>
                            ) : (
                              row.form.map((f, fi) => (
                                <span
                                  key={fi}
                                  className={`inline-flex h-5 w-5 items-center justify-center rounded text-[10px] font-black text-white ${
                                    f === 'W'
                                      ? 'bg-emerald-500'
                                      : f === 'D'
                                      ? 'bg-slate-500'
                                      : 'bg-rose-500'
                                  }`}
                                >
                                  {f}
                                </span>
                              ))
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
