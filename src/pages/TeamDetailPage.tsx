import React, { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, Crown, Shield, UserCheck, Users } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { Match } from '../types';
import { pick } from '../lib/i18n';
import { computeGroupStandings } from '../lib/standings';
import { TeamLogo } from '../components/TeamLogo';
import { MatchCard } from '../components/MatchCard';
import { MatchDetailModal } from '../components/MatchDetailModal';

export const TeamDetailPage: React.FC = () => {
  const { id } = useParams();
  const { lang, t, state, getTeamById, getPlayersByTeam } = useApp();
  const [selectedMatch, setSelectedMatch] = useState<Match | null>(null);
  const [posFilter, setPosFilter] = useState<string>('ALL');

  const team = getTeamById(id);
  const players = useMemo(() => (team ? getPlayersByTeam(team.id) : []), [team, getPlayersByTeam]);
  const filteredPlayers = useMemo(
    () => (posFilter === 'ALL' ? players : players.filter((p) => p.position === posFilter)),
    [players, posFilter],
  );

  const teamMatches = useMemo(
    () =>
      team
        ? state.matches
            .filter((m) => m.homeTeamId === team.id || m.awayTeamId === team.id)
            .sort((a, b) => new Date(a.kickoffAt).getTime() - new Date(b.kickoffAt).getTime())
        : [],
    [team, state.matches],
  );

  const standingRow = useMemo(() => {
    if (!team) return null;
    const rows = computeGroupStandings(state.teams, state.matches, team.group);
    const idx = rows.findIndex((r) => r.team.id === team.id);
    return idx >= 0 ? { pos: idx + 1, ...rows[idx] } : null;
  }, [team, state.teams, state.matches]);

  if (!team) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-20 text-center">
        <h2 className="section-title mb-4">{lang === 'ar' ? 'الفريق غير موجود' : 'Team Not Found'}</h2>
        <Link to="/teams" className="btn-primary">
          {t.common.backToTeams}
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
      <Link
        to="/teams"
        className="inline-flex items-center gap-2 text-xs font-bold uppercase text-slate-500 hover:text-emerald-700 dark:hover:text-neon mb-6 transition"
      >
        <ArrowLeft className={`w-4 h-4 ${lang === 'ar' ? 'rotate-180' : ''}`} />
        {t.common.backToTeams}
      </Link>

      {/* Team Hero Banner */}
      <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-pitch-950 text-white p-6 sm:p-10 mb-8">
        <div
          className="pointer-events-none absolute -top-20 -end-20 h-80 w-80 rounded-full blur-[100px] opacity-35"
          style={{ background: team.primaryColor }}
        />
        <div
          className="absolute inset-x-0 top-0 h-1.5"
          style={{ background: `linear-gradient(90deg, ${team.primaryColor}, ${team.secondaryColor})` }}
        />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex flex-col sm:flex-row sm:items-center gap-6">
            <TeamLogo team={team} size={96} />
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className="badge-neon">
                  {t.common.group} {team.group}
                </span>
                <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-bold uppercase">
                  EST. {team.foundedYear}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-0.5 text-[11px]">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: team.primaryColor }} />
                  {team.shortName}
                </span>
              </div>
              <h1 className="font-display text-4xl sm:text-5xl font-extrabold uppercase tracking-tight">
                {pick(lang, team.nameEn, team.nameAr)}
              </h1>
              <p className="text-sm text-slate-300 mt-2 max-w-xl">
                {pick(lang, team.descriptionEn, team.descriptionAr)}
              </p>
              <div className="mt-4 flex flex-wrap gap-5 text-xs text-slate-300">
                <span className="inline-flex items-center gap-1.5">
                  <Crown className="w-4 h-4 text-amber-400" />
                  {t.common.captain}: <strong className="text-white">{pick(lang, team.captainEn, team.captainAr)}</strong>
                </span>
                {(team.coachEn || team.coachAr) && (
                  <span className="inline-flex items-center gap-1.5">
                    <UserCheck className="w-4 h-4 text-neon" />
                    {t.common.coach}: <strong className="text-white">{pick(lang, team.coachEn, team.coachAr)}</strong>
                  </span>
                )}
                <span className="inline-flex items-center gap-1.5">
                  <Users className="w-4 h-4 text-neon" />
                  {players.length} {t.common.playersCount}
                </span>
              </div>
            </div>
          </div>

          {standingRow && (
            <div className="grid grid-cols-4 sm:grid-cols-4 gap-2.5 shrink-0">
              {[
                { label: t.standings.pos, value: `#${standingRow.pos}` },
                { label: t.standings.pts, value: standingRow.points, accent: true },
                { label: t.standings.gf, value: standingRow.gf },
                { label: t.standings.gd, value: standingRow.gd >= 0 ? `+${standingRow.gd}` : standingRow.gd },
              ].map((s) => (
                <div key={s.label} className="rounded-2xl bg-black/50 border border-white/10 px-4 py-3 text-center min-w-[70px]">
                  <div className={`font-display text-2xl sm:text-3xl font-extrabold ${s.accent ? 'text-neon' : 'text-white'}`}>
                    {s.value}
                  </div>
                  <div className="text-[10px] font-bold uppercase text-slate-400 mt-0.5">{s.label}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Roster Section */}
      <div className="mb-12">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
          <h2 className="section-title text-2xl sm:text-3xl flex items-center gap-2">
            <Shield className="w-6 h-6 text-emerald-600 dark:text-neon" />
            {lang === 'ar' ? 'قائمة اللاعبين' : 'Squad Roster'}
          </h2>
          <div className="inline-flex rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-pitch-900 p-1">
            {['ALL', 'GK', 'DEF', 'MID', 'FWD'].map((pos) => (
              <button
                key={pos}
                type="button"
                onClick={() => setPosFilter(pos)}
                className={`rounded-lg px-3 py-1 text-xs font-bold transition ${
                  posFilter === pos ? 'bg-neon text-pitch-950' : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {pos}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredPlayers.map((p) => (
            <div
              key={p.id}
              className="glass-card rounded-2xl p-4 flex items-center gap-4 hover:border-neon/50 transition"
            >
              <div
                className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl font-display text-2xl font-extrabold text-white border border-white/15"
                style={{ backgroundColor: team.secondaryColor, borderColor: team.primaryColor }}
              >
                {p.photoUrl ? (
                  <img src={p.photoUrl} alt={p.nameEn} className="h-full w-full rounded-2xl object-cover" />
                ) : (
                  p.number
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <h4 className="font-bold text-sm truncate">{pick(lang, p.nameEn, p.nameAr)}</h4>
                  {p.isCaptain && <Crown className="w-3.5 h-3.5 text-amber-400 shrink-0" />}
                  {p.isSubstitute && (
                    <span className="rounded bg-amber-500/15 border border-amber-400/40 px-1.5 py-0.5 text-[9px] font-bold uppercase text-amber-400">
                      {t.rules.substitute}
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  #{p.number} • {p.position} • {p.age}y
                </p>
                <div className="mt-2 flex items-center gap-3 text-[11px] font-bold">
                  {p.position === 'GK' ? (
                    <>
                      <span className="text-emerald-700 dark:text-neon">{p.cleanSheets} CS</span>
                      <span className="text-sky-500">{p.saves} {t.stats.saves}</span>
                    </>
                  ) : (
                    <>
                      <span className="text-emerald-700 dark:text-neon">{p.goals}G</span>
                      <span className="text-sky-500">{p.assists}A</span>
                    </>
                  )}
                  <span className="text-amber-500">★ {Number(p.rating).toFixed(1)}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Team Fixtures */}
      <div>
        <h2 className="section-title text-2xl sm:text-3xl flex items-center gap-2 mb-5">
          <Calendar className="w-6 h-6 text-emerald-600 dark:text-neon" />
          {lang === 'ar' ? 'مباريات الفريق' : 'Team Fixtures & Results'}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {teamMatches.map((m) => (
            <MatchCard key={m.id} match={m} onSelect={setSelectedMatch} />
          ))}
        </div>
      </div>

      <MatchDetailModal match={selectedMatch} onClose={() => setSelectedMatch(null)} />
    </div>
  );
};
