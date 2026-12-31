import React, { useMemo, useState } from 'react';
import { Award, Crown, Shield, Sparkles, Star, Target } from 'lucide-react';
import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
} from 'recharts';
import { useApp } from '../context/AppContext';
import type { Player } from '../types';
import { pick } from '../lib/i18n';
import { TeamLogo } from '../components/TeamLogo';

type BoardTab = 'SCORERS' | 'GK' | 'MVP' | 'ASSISTS';

export const PlayersPage: React.FC = () => {
  const { lang, t, state, getTeamById } = useApp();
  const [board, setBoard] = useState<BoardTab>('SCORERS');
  const [selectedPlayer, setSelectedPlayer] = useState<Player | null>(null);

  const ranked = useMemo(() => {
    const list = [...state.players];
    if (board === 'SCORERS') return list.sort((a, b) => b.goals - a.goals || b.assists - a.assists);
    if (board === 'GK')
      return list
        .filter((p) => p.position === 'GK')
        .sort((a, b) => b.cleanSheets - a.cleanSheets || b.saves - a.saves || b.rating - a.rating);
    if (board === 'ASSISTS') return list.sort((a, b) => b.assists - a.assists || b.goals - a.goals);
    return list.sort((a, b) => b.mvpAwards - a.mvpAwards || b.rating - a.rating);
  }, [state.players, board]);

  const spotlight = selectedPlayer || ranked[0] || state.players[0];
  const spotlightTeam = getTeamById(spotlight?.teamId);

  const radarData = useMemo(() => {
    if (!spotlight) return [];
    const base = Math.round((spotlight.rating || 7.5) * 10);
    if (spotlight.position === 'GK') {
      return [
        { stat: lang === 'ar' ? 'التصديات' : 'Saves', val: Math.min(99, 62 + spotlight.saves * 2.2) },
        { stat: lang === 'ar' ? 'التركيز' : 'Focus', val: Math.min(98, base + 4) },
        { stat: lang === 'ar' ? 'الشباك' : 'Shutouts', val: Math.min(98, 58 + spotlight.cleanSheets * 16) },
        { stat: lang === 'ar' ? 'رد الفعل' : 'Reflex', val: Math.min(99, base + 2) },
        { stat: lang === 'ar' ? 'التمرير' : 'Passing', val: Math.min(95, 65 + spotlight.assists * 10) },
        { stat: lang === 'ar' ? 'التقييم' : 'Rating', val: base },
      ];
    }
    return [
      { stat: lang === 'ar' ? 'الهجوم' : 'Attack', val: Math.min(99, 62 + spotlight.goals * 7) },
      { stat: lang === 'ar' ? 'الإنهاء' : 'Finish', val: Math.min(99, 60 + spotlight.goals * 7.5) },
      { stat: lang === 'ar' ? 'الصناعة' : 'Vision', val: Math.min(99, 60 + spotlight.assists * 8.5) },
      { stat: lang === 'ar' ? 'التأثير' : 'Impact', val: Math.min(99, 68 + spotlight.mvpAwards * 12) },
      { stat: lang === 'ar' ? 'الثبات' : 'Form', val: Math.min(99, base) },
      { stat: lang === 'ar' ? 'الانضباط' : 'Fair Play', val: Math.max(55, 96 - spotlight.yellowCards * 8 - spotlight.redCards * 20) },
    ];
  }, [spotlight, lang]);

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <div className="mb-8">
        <span className="badge-neon mb-2">
          <Award className="w-3 h-3" /> {state.players.length} {t.common.playersCount}
        </span>
        <h1 className="section-title">{t.sections.playersTitle}</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{t.sections.playersSub}</p>
      </div>

      {/* Featured Player Dashboard Card (Radar + Key Metrics) */}
      {spotlight && (
        <div className="glass-card rounded-3xl overflow-hidden mb-10 border border-neon/25">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 p-6 sm:p-8 items-center">
            {/* Left Info */}
            <div className="lg:col-span-7 flex flex-col sm:flex-row items-start sm:items-center gap-6">
              <div
                className="relative flex h-28 w-28 sm:h-36 sm:w-36 shrink-0 items-center justify-center rounded-3xl border-2 font-display text-6xl font-extrabold text-white shadow-2xl overflow-hidden"
                style={{
                  borderColor: spotlightTeam?.primaryColor || '#39FF14',
                  background: `radial-gradient(circle at top, ${spotlightTeam?.primaryColor || '#39FF14'}33, #05070A)`,
                }}
              >
                {spotlight.photoUrl ? (
                  <img src={spotlight.photoUrl} alt={spotlight.nameEn} className="h-full w-full object-cover" />
                ) : (
                  spotlight.number
                )}
                {spotlight.isCaptain && (
                  <span className="absolute top-2 end-2 rounded-full bg-amber-400 p-1 text-pitch-950">
                    <Crown className="w-3.5 h-3.5" />
                  </span>
                )}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  <span className="badge-neon">{spotlight.position}</span>
                  <span className="rounded-full bg-slate-200 dark:bg-white/10 px-2.5 py-0.5 text-[11px] font-bold">
                    #{spotlight.number} • {spotlight.age}y
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-500">
                    <Star className="w-3.5 h-3.5 fill-amber-400" /> {Number(spotlight.rating).toFixed(1)}
                  </span>
                </div>
                <h2 className="font-display text-3xl sm:text-5xl font-extrabold uppercase tracking-tight truncate">
                  {pick(lang, spotlight.nameEn, spotlight.nameAr)}
                </h2>
                <div className="mt-1.5 flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
                  <TeamLogo team={spotlightTeam} size={22} />
                  <span>{spotlightTeam ? pick(lang, spotlightTeam.nameEn, spotlightTeam.nameAr) : ''}</span>
                </div>

                {/* Metric tiles */}
                <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {[
                    { label: t.stats.goals, value: spotlight.goals },
                    { label: t.stats.assists, value: spotlight.assists },
                    {
                      label: spotlight.position === 'GK' ? t.stats.saves : t.stats.matches,
                      value: spotlight.position === 'GK' ? spotlight.saves : spotlight.matchesPlayed,
                    },
                    {
                      label: spotlight.position === 'GK' ? t.stats.cleanSheets : 'MVP',
                      value: spotlight.position === 'GK' ? spotlight.cleanSheets : spotlight.mvpAwards,
                    },
                  ].map((m) => (
                    <div
                      key={m.label}
                      className="rounded-xl border border-slate-200 dark:border-white/10 bg-slate-100/80 dark:bg-pitch-950/70 px-3 py-2.5 text-center"
                    >
                      <div className="font-display text-2xl font-extrabold text-emerald-700 dark:text-neon leading-none">
                        {m.value}
                      </div>
                      <div className="text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400 mt-1">
                        {m.label}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Radar Chart */}
            <div className="lg:col-span-5 h-60 w-full">
              <p className="text-center text-[11px] font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400 mb-1">
                {lang === 'ar' ? 'تحليل الأداء الفني' : 'Player Traits Radar'}
              </p>
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={radarData}>
                  <PolarGrid stroke="rgba(148,163,184,0.25)" />
                  <PolarAngleAxis dataKey="stat" tick={{ fill: '#94A3B8', fontSize: 11, fontWeight: 600 }} />
                  <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
                  <Radar
                    dataKey="val"
                    stroke="#39FF14"
                    strokeWidth={2.5}
                    fill="#39FF14"
                    fillOpacity={0.28}
                  />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* Leaderboard Tabs */}
      <div className="flex flex-wrap gap-2 mb-6">
        {[
          { key: 'SCORERS' as BoardTab, label: t.stats.topScorers, icon: Target },
          { key: 'GK' as BoardTab, label: t.stats.bestGk, icon: Shield },
          { key: 'MVP' as BoardTab, label: t.stats.mvp, icon: Sparkles },
          { key: 'ASSISTS' as BoardTab, label: t.stats.mostAssists, icon: Award },
        ].map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => {
              setBoard(tab.key);
              setSelectedPlayer(null);
            }}
            className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-bold uppercase transition ${
              board === tab.key
                ? 'border-neon bg-neon text-pitch-950 shadow-neon'
                : 'border-slate-200 dark:border-white/10 bg-white dark:bg-pitch-900 text-slate-700 dark:text-slate-300 hover:border-neon/50'
            }`}
          >
            <tab.icon className="w-4 h-4" />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Leaderboard Table */}
      <div className="glass-card rounded-3xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 dark:border-white/10 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                <th className="py-3.5 px-4 text-start w-12">#</th>
                <th className="py-3.5 px-4 text-start">{lang === 'ar' ? 'اللاعب' : 'Player'}</th>
                <th className="py-3.5 px-4 text-start">{t.standings.team}</th>
                <th className="py-3.5 px-3 text-center">{t.stats.matches}</th>
                <th className="py-3.5 px-3 text-center">{board === 'GK' ? t.stats.cleanSheets : t.stats.goals}</th>
                <th className="py-3.5 px-3 text-center">{board === 'GK' ? t.stats.saves : t.stats.assists}</th>
                <th className="py-3.5 px-4 text-center">{t.stats.rating}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/70 dark:divide-white/5">
              {ranked.slice(0, 18).map((p, idx) => {
                const tm = getTeamById(p.teamId);
                const isSelected = spotlight?.id === p.id;
                return (
                  <tr
                    key={p.id}
                    onClick={() => setSelectedPlayer(p)}
                    className={`cursor-pointer transition ${
                      isSelected ? 'bg-neon/10' : 'hover:bg-slate-100/70 dark:hover:bg-white/5'
                    }`}
                  >
                    <td className="py-3 px-4 font-display text-lg font-extrabold text-slate-500">
                      {idx === 0 ? <span className="text-amber-400">★ 1</span> : idx + 1}
                    </td>
                    <td className="py-3 px-4 font-bold">
                      <div className="flex items-center gap-2.5">
                        <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-slate-200 dark:bg-white/10 font-display font-extrabold text-xs">
                          {p.number}
                        </span>
                        <span>{pick(lang, p.nameEn, p.nameAr)}</span>
                        <span className="text-[10px] font-semibold uppercase rounded bg-slate-200 dark:bg-white/10 px-1.5 py-0.5 text-slate-600 dark:text-slate-300">
                          {p.position}
                        </span>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
                        <TeamLogo team={tm} size={22} />
                        <span className="truncate">{tm ? pick(lang, tm.nameEn, tm.nameAr) : ''}</span>
                      </div>
                    </td>
                    <td className="py-3 px-3 text-center text-slate-500">{p.matchesPlayed}</td>
                    <td className="py-3 px-3 text-center font-display text-lg font-extrabold text-emerald-700 dark:text-neon">
                      {board === 'GK' ? p.cleanSheets : p.goals}
                    </td>
                    <td className="py-3 px-3 text-center font-semibold">
                      {board === 'GK' ? p.saves : p.assists}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-0.5 text-xs font-bold text-amber-500">
                        ★ {Number(p.rating).toFixed(1)}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
