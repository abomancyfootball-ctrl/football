import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Crown, Shield, Users } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { pick } from '../lib/i18n';
import { computeGroupStandings, getAllGroups } from '../lib/standings';
import { TeamLogo } from '../components/TeamLogo';

export const TeamsPage: React.FC = () => {
  const { lang, t, state, getPlayersByTeam } = useApp();
  const [groupFilter, setGroupFilter] = useState<string>('ALL');

  const groups = useMemo(() => getAllGroups(state.teams), [state.teams]);
  const filteredTeams = useMemo(
    () => (groupFilter === 'ALL' ? state.teams : state.teams.filter((tm) => tm.group === groupFilter)),
    [state.teams, groupFilter],
  );

  const standingsMap = useMemo(() => {
    const map = new Map<string, { pos: number; pts: number; played: number }>();
    for (const g of groups) {
      computeGroupStandings(state.teams, state.matches, g).forEach((row, i) => {
        map.set(row.team.id, { pos: i + 1, pts: row.points, played: row.played });
      });
    }
    return map;
  }, [groups, state.teams, state.matches]);

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <span className="badge-neon">
              <Shield className="w-3 h-3" /> {state.teams.length} {t.hero.teamsLabel}
            </span>
            <span className="rounded-full border border-cyan-400/40 bg-cyan-500/10 px-2.5 py-0.5 text-[11px] font-bold uppercase text-cyan-300">
              {state.settings.playersPerTeam ?? 5}v{state.settings.playersPerTeam ?? 5} • {t.rules.subs}:{' '}
              {state.settings.subsTbd ? t.rules.subsTbd : state.settings.maxSubstitutes ?? 0}
            </span>
          </div>
          <h1 className="section-title">{t.nav.teams}</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            {lang === 'ar'
              ? 'تصفح جميع الفرق المشاركة في دورة قرية أبو منسي، الشعارات، الألوان وقوائم اللاعبين.'
              : 'Browse every participating team in Abu Mansi Cup, including crests, kit colors, captains, and full rosters.'}
          </p>
        </div>

        {/* Group filter tabs */}
        <div className="inline-flex rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-pitch-900 p-1 self-start">
          {['ALL', ...groups].map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => setGroupFilter(g)}
              className={`rounded-lg px-4 py-1.5 text-xs font-bold uppercase transition ${
                groupFilter === g
                  ? 'bg-neon text-pitch-950'
                  : 'text-slate-600 dark:text-slate-300 hover:text-neon'
              }`}
            >
              {g === 'ALL' ? (lang === 'ar' ? 'الكل' : 'All') : `${t.common.group} ${g}`}
            </button>
          ))}
        </div>
      </div>

      {filteredTeams.length === 0 ? (
        <div className="glass-card rounded-2xl p-12 text-center text-slate-500">
          {t.common.noData}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {filteredTeams.map((team) => {
            const rosterCount = getPlayersByTeam(team.id).length;
            const stat = standingsMap.get(team.id);
            return (
              <Link
                key={team.id}
                to={`/teams/${team.id}`}
                className="group relative overflow-hidden glass-card rounded-3xl p-5 flex flex-col justify-between transition hover:-translate-y-1 hover:border-neon/60"
              >
                {/* Accent color top bar */}
                <div
                  className="absolute inset-x-0 top-0 h-1.5"
                  style={{
                    background: `linear-gradient(90deg, ${team.primaryColor}, ${team.secondaryColor})`,
                  }}
                />
                <div
                  className="pointer-events-none absolute -top-10 -end-10 h-32 w-32 rounded-full opacity-20 blur-2xl transition group-hover:opacity-35"
                  style={{ background: team.primaryColor }}
                />

                <div>
                  <div className="flex items-start justify-between gap-2 mb-5 pt-2">
                    <TeamLogo team={team} size={58} />
                    <div className="text-end">
                      <span className="inline-flex rounded-full border border-slate-200 dark:border-white/15 bg-slate-100 dark:bg-pitch-950/80 px-2.5 py-0.5 text-[10px] font-bold uppercase text-slate-600 dark:text-slate-300">
                        {t.common.group} {team.group}
                      </span>
                      {stat && (
                        <p className="mt-1.5 font-display text-lg font-extrabold text-emerald-700 dark:text-neon">
                          #{stat.pos} • {stat.pts} {t.standings.pts}
                        </p>
                      )}
                    </div>
                  </div>

                  <h3 className="font-display text-2xl font-extrabold uppercase tracking-tight text-slate-900 dark:text-white">
                    {pick(lang, team.nameEn, team.nameAr)}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
                    {pick(lang, team.descriptionEn, team.descriptionAr)}
                  </p>

                  {/* Team colors */}
                  <div className="mt-4 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span
                      className="h-4 w-4 rounded-full border border-white/25"
                      style={{ backgroundColor: team.primaryColor }}
                    />
                    <span
                      className="h-4 w-4 rounded-full border border-white/25"
                      style={{ backgroundColor: team.secondaryColor }}
                    />
                    <span className="font-semibold uppercase text-[11px]">{team.shortName}</span>
                  </div>
                </div>

                <div className="mt-5 pt-3.5 border-t border-slate-200 dark:border-white/10 space-y-2 text-xs">
                  <div className="flex items-center justify-between text-slate-600 dark:text-slate-300">
                    <span className="inline-flex items-center gap-1.5">
                      <Crown className="w-3.5 h-3.5 text-amber-400" />
                      {t.common.captain}
                    </span>
                    <span className="font-bold truncate max-w-[130px]">
                      {pick(lang, team.captainEn, team.captainAr)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-slate-600 dark:text-slate-300">
                    <span className="inline-flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5 text-emerald-600 dark:text-neon" />
                      {t.common.playersCount}
                    </span>
                    <span className="font-bold inline-flex items-center gap-1">
                      {rosterCount}
                      <ChevronRight className={`w-3.5 h-3.5 text-neon ${lang === 'ar' ? 'rotate-180' : ''}`} />
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
};
