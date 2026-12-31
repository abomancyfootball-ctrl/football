import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X, Shield, User, Calendar, Newspaper } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { pick } from '../lib/i18n';
import { TeamLogo } from './TeamLogo';

export const SearchModal: React.FC = () => {
  const { searchOpen, setSearchOpen, state, lang, t, getTeamById } = useApp();
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  const q = query.trim().toLowerCase();

  const results = useMemo(() => {
    if (!q) return { teams: state.teams.slice(0, 4), players: state.players.slice(0, 4), matches: state.matches.slice(0, 3), news: state.news.slice(0, 2) };
    return {
      teams: state.teams.filter(
        (tm) =>
          tm.nameEn.toLowerCase().includes(q) ||
          tm.nameAr.includes(q) ||
          tm.shortName.toLowerCase().includes(q) ||
          tm.captainEn.toLowerCase().includes(q) ||
          tm.captainAr.includes(q),
      ),
      players: state.players.filter(
        (p) => p.nameEn.toLowerCase().includes(q) || p.nameAr.includes(q) || p.position.toLowerCase().includes(q),
      ),
      matches: state.matches.filter((m) => {
        const h = getTeamById(m.homeTeamId);
        const a = getTeamById(m.awayTeamId);
        return (
          h?.nameEn.toLowerCase().includes(q) ||
          h?.nameAr.includes(q) ||
          a?.nameEn.toLowerCase().includes(q) ||
          a?.nameAr.includes(q) ||
          m.stadiumEn.toLowerCase().includes(q)
        );
      }),
      news: state.news.filter(
        (n) => n.titleEn.toLowerCase().includes(q) || n.titleAr.includes(q) || n.summaryEn.toLowerCase().includes(q),
      ),
    };
  }, [q, state, getTeamById]);

  if (!searchOpen) return null;

  const go = (path: string) => {
    navigate(path);
    setSearchOpen(false);
    setQuery('');
  };

  const total = results.teams.length + results.players.length + results.matches.length + results.news.length;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4">
      <div
        className="fixed inset-0 bg-black/70 backdrop-blur-sm"
        onClick={() => setSearchOpen(false)}
      />
      <div className="relative z-10 w-full max-w-2xl glass-panel rounded-2xl shadow-2xl overflow-hidden border border-neon/30">
        {/* Input bar */}
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-slate-200 dark:border-white/10">
          <Search className="w-5 h-5 text-emerald-600 dark:text-neon shrink-0" />
          <input
            autoFocus
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.common.search}
            className="w-full bg-transparent text-sm sm:text-base outline-none placeholder:text-slate-400"
          />
          <button
            type="button"
            onClick={() => setSearchOpen(false)}
            className="rounded-lg p-1.5 hover:bg-slate-200 dark:hover:bg-white/10 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Results */}
        <div className="max-h-[65vh] overflow-y-auto p-4 space-y-5">
          {total === 0 ? (
            <p className="text-center text-sm text-slate-500 py-8">
              {t.common.searchEmpty} &ldquo;{query}&rdquo;
            </p>
          ) : (
            <>
              {results.teams.length > 0 && (
                <div>
                  <h5 className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                    <Shield className="w-3.5 h-3.5 text-neon" /> {t.nav.teams}
                  </h5>
                  <div className="grid sm:grid-cols-2 gap-2">
                    {results.teams.slice(0, 6).map((tm) => (
                      <button
                        key={tm.id}
                        type="button"
                        onClick={() => go(`/teams/${tm.id}`)}
                        className="flex items-center gap-3 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-pitch-950/70 p-2.5 text-start hover:border-neon/60 transition"
                      >
                        <TeamLogo team={tm} size={32} />
                        <div className="min-w-0">
                          <p className="text-sm font-bold truncate">{pick(lang, tm.nameEn, tm.nameAr)}</p>
                          <p className="text-[11px] text-slate-500">{t.common.group} {tm.group}</p>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {results.players.length > 0 && (
                <div>
                  <h5 className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                    <User className="w-3.5 h-3.5 text-neon" /> {t.nav.players}
                  </h5>
                  <div className="grid sm:grid-cols-2 gap-2">
                    {results.players.slice(0, 6).map((p) => {
                      const tm = getTeamById(p.teamId);
                      return (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => go('/players')}
                          className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-pitch-950/70 p-2.5 text-start hover:border-neon/60 transition"
                        >
                          <div className="min-w-0">
                            <p className="text-sm font-bold truncate">#{p.number} {pick(lang, p.nameEn, p.nameAr)}</p>
                            <p className="text-[11px] text-slate-500 truncate">{tm ? pick(lang, tm.nameEn, tm.nameAr) : ''} • {p.position}</p>
                          </div>
                          <span className="text-xs font-bold text-emerald-700 dark:text-neon">{p.goals}G</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {results.matches.length > 0 && (
                <div>
                  <h5 className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                    <Calendar className="w-3.5 h-3.5 text-neon" /> {t.nav.matches}
                  </h5>
                  <div className="space-y-2">
                    {results.matches.slice(0, 4).map((m) => {
                      const h = getTeamById(m.homeTeamId);
                      const a = getTeamById(m.awayTeamId);
                      return (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => go('/matches')}
                          className="w-full flex items-center justify-between rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-pitch-950/70 p-2.5 text-start hover:border-neon/60 transition"
                        >
                          <span className="text-sm font-semibold truncate">
                            {h ? pick(lang, h.nameEn, h.nameAr) : t.common.tbd} vs {a ? pick(lang, a.nameEn, a.nameAr) : t.common.tbd}
                          </span>
                          <span className="text-xs font-bold text-emerald-700 dark:text-neon">
                            {m.status === 'UPCOMING' ? t.common.upcoming : `${m.homeScore ?? 0}-${m.awayScore ?? 0}`}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {results.news.length > 0 && (
                <div>
                  <h5 className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                    <Newspaper className="w-3.5 h-3.5 text-neon" /> {t.nav.news}
                  </h5>
                  <div className="space-y-2">
                    {results.news.slice(0, 3).map((n) => (
                      <button
                        key={n.id}
                        type="button"
                        onClick={() => go('/news')}
                        className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-pitch-950/70 p-2.5 text-start hover:border-neon/60 transition"
                      >
                        <p className="text-sm font-semibold truncate">{pick(lang, n.titleEn, n.titleAr)}</p>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
