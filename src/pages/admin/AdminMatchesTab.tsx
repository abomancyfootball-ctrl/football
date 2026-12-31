import React, { useState } from 'react';
import { ChevronDown, Edit3, Plus, Radio, Save, Trash2, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { Match, MatchEvent, MatchStage, MatchStatus } from '../../types';
import { pick } from '../../lib/i18n';
import { formatMatchDate, formatMatchTime } from '../../lib/standings';
import { TeamLogo } from '../../components/TeamLogo';

export const AdminMatchesTab: React.FC = () => {
  const { lang, t, state, addItem, updateItem, deleteItem, getTeamById, pushToast } = useApp();
  const [editing, setEditing] = useState<Match | null>(null);
  const [creating, setCreating] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);

  const defaultKickoff = () => {
    const d = new Date(Date.now() + 86400000);
    d.setMinutes(0, 0, 0);
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  };

  // Ultra-simple new match form: ONLY Team 1, Team 2, and Kickoff Time (plus optional player names!)
  const [quick, setQuick] = useState({
    homeTeamId: state.teams[0]?.id || '',
    awayTeamId: state.teams[1]?.id || '',
    homeTeamCustom: '',
    awayTeamCustom: '',
    homePlayersText: '',
    awayPlayersText: '',
    kickoffAt: defaultKickoff(),
  });

  // Edit match form (simple scores + optional advanced)
  const [form, setForm] = useState({
    stage: 'GROUP' as MatchStage,
    group: 'A',
    matchday: 1,
    homeTeamId: '',
    awayTeamId: '',
    homeScore: '' as string | number,
    awayScore: '' as string | number,
    homePenalties: '' as string | number,
    awayPenalties: '' as string | number,
    status: 'UPCOMING' as MatchStatus,
    minute: 0,
    kickoffAt: defaultKickoff(),
    stadiumEn: 'Abu Mansi Central Stadium',
    stadiumAr: 'ملعب أبو منسي المركزي',
    featured: false,
  });

  const [evForm, setEvForm] = useState({
    minute: 15,
    type: 'GOAL' as MatchEvent['type'],
    teamId: '',
    playerName: '',
  });

  const openCreate = () => {
    setEditing(null);
    setCreating(true);
    setQuick({
      homeTeamId: state.teams[0]?.id || '',
      awayTeamId: state.teams[1]?.id || '',
      homeTeamCustom: '',
      awayTeamCustom: '',
      homePlayersText: '',
      awayPlayersText: '',
      kickoffAt: defaultKickoff(),
    });
  };

  const openEdit = (m: Match) => {
    setCreating(false);
    setShowAdvanced(false);
    setEditing(m);
    const d = m.kickoffAt ? new Date(m.kickoffAt) : new Date();
    const pad = (n: number) => String(n).padStart(2, '0');
    const localDt = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
    setForm({
      stage: m.stage,
      group: m.group || 'A',
      matchday: m.matchday,
      homeTeamId: m.homeTeamId || '',
      awayTeamId: m.awayTeamId || '',
      homeScore: m.homeScore ?? '',
      awayScore: m.awayScore ?? '',
      homePenalties: m.homePenalties ?? '',
      awayPenalties: m.awayPenalties ?? '',
      status: m.status,
      minute: m.minute || 0,
      kickoffAt: localDt,
      stadiumEn: m.stadiumEn,
      stadiumAr: m.stadiumAr,
      featured: Boolean(m.featured),
    });
    setEvForm({ minute: m.minute || 15, type: 'GOAL', teamId: m.homeTeamId || state.teams[0]?.id || '', playerName: '' });
  };

  // Helper: create a team on the fly if user typed a new name
  const ensureTeamAndPlayers = async (selectedId: string, customName: string, playersText: string, defaultColor: string) => {
    let teamId = selectedId;
    const trimmedName = customName.trim();
    if (trimmedName) {
      const code = trimmedName.replace(/[^a-zA-Z0-9\u0600-\u06FF]/g, '').slice(0, 3).toUpperCase() || 'FC';
      const created = await addItem('teams', {
        nameEn: trimmedName,
        nameAr: trimmedName,
        shortName: code,
        group: 'A',
        primaryColor: defaultColor,
        secondaryColor: '#0A0E14',
        captainEn: trimmedName,
        captainAr: trimmedName,
        foundedYear: 2027,
        bonusPoints: 0,
      });
      teamId = created.id;
    }

    // Add any entered player names (one per line or comma-separated)
    const names = playersText
      .split(/[\n,،]+/)
      .map((s) => s.trim())
      .filter(Boolean);

    if (teamId && names.length > 0) {
      for (let i = 0; i < names.length; i += 1) {
        await addItem('players', {
          teamId,
          nameEn: names[i],
          nameAr: names[i],
          position: i === 0 ? 'GK' : 'FWD',
          number: i + 1,
          age: 22,
          goals: 0,
          assists: 0,
          cleanSheets: 0,
          saves: 0,
          yellowCards: 0,
          redCards: 0,
          matchesPlayed: 0,
          mvpAwards: 0,
          rating: 7.5,
          isCaptain: i === 0,
          isSubstitute: i >= (state.settings.playersPerTeam ?? 5),
        });
      }
    }

    return teamId;
  };

  const handleQuickCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const homeTeamId = await ensureTeamAndPlayers(quick.homeTeamId, quick.homeTeamCustom, quick.homePlayersText, '#39FF14');
      const awayTeamId = await ensureTeamAndPlayers(quick.awayTeamId, quick.awayTeamCustom, quick.awayPlayersText, '#38BDF8');

      if (!homeTeamId || !awayTeamId) {
        pushToast(lang === 'ar' ? 'اختار الفريقين أو اكتب أسماءهم' : 'Select or enter both teams', 'error');
        return;
      }

      const homeTeam = getTeamById(homeTeamId);
      await addItem('matches', {
        stage: 'GROUP',
        group: homeTeam?.group || 'A',
        matchday: 1,
        homeTeamId,
        awayTeamId,
        homeScore: null,
        awayScore: null,
        status: 'UPCOMING',
        minute: 0,
        kickoffAt: quick.kickoffAt ? new Date(quick.kickoffAt).toISOString() : new Date().toISOString(),
        stadiumEn: state.settings.stadiumEn || 'Abu Mansi Central Stadium',
        stadiumAr: state.settings.stadiumAr || 'ملعب أبو منسي المركزي',
        featured: false,
        events: [],
      });

      pushToast(lang === 'ar' ? 'تمت إضافة المباراة بنجاح ✅' : 'Match added successfully');
      setCreating(false);
    } catch (err: any) {
      pushToast(err.message || 'Error saving match', 'error');
    }
  };

  const handleEditSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    try {
      await updateItem('matches', editing.id, {
        stage: form.stage,
        group: form.stage === 'GROUP' ? form.group : null,
        matchday: Number(form.matchday) || 1,
        homeTeamId: form.homeTeamId || null,
        awayTeamId: form.awayTeamId || null,
        homeScore: form.homeScore === '' ? null : Number(form.homeScore),
        awayScore: form.awayScore === '' ? null : Number(form.awayScore),
        homePenalties: form.homePenalties === '' ? null : Number(form.homePenalties),
        awayPenalties: form.awayPenalties === '' ? null : Number(form.awayPenalties),
        status: form.status,
        minute: Number(form.minute) || 0,
        kickoffAt: form.kickoffAt ? new Date(form.kickoffAt).toISOString() : editing.kickoffAt,
        stadiumEn: form.stadiumEn,
        stadiumAr: form.stadiumAr,
        featured: form.featured,
        events: editing.events || [],
      });
      pushToast(lang === 'ar' ? 'تم تحديث المباراة والترتيب تلقائياً' : 'Match updated & standings recalculated');
      setEditing(null);
    } catch (err: any) {
      pushToast(err.message || 'Error updating match', 'error');
    }
  };

  const addEventToEditing = async () => {
    if (!editing || !evForm.playerName.trim()) return;
    const name = evForm.playerName.trim();
    const newEvent: MatchEvent = {
      id: `ev-${Date.now()}`,
      minute: Number(evForm.minute) || 1,
      type: evForm.type,
      teamId: evForm.teamId || editing.homeTeamId || '',
      playerNameEn: name,
      playerNameAr: name,
    };
    const nextEvents = [...(editing.events || []), newEvent];
    const updated = await updateItem('matches', editing.id, { events: nextEvents });
    setEditing(updated || { ...editing, events: nextEvents });
    setEvForm({ ...evForm, playerName: '' });
    pushToast(lang === 'ar' ? 'تمت إضافة اسم اللاعب' : 'Event added');
  };

  const removeEventFromEditing = async (eventId: string) => {
    if (!editing) return;
    const nextEvents = (editing.events || []).filter((ev) => ev.id !== eventId);
    const updated = await updateItem('matches', editing.id, { events: nextEvents });
    setEditing(updated || { ...editing, events: nextEvents });
  };

  const quickBumpScore = async (m: Match, side: 'home' | 'away') => {
    const hs = Number(m.homeScore ?? 0) + (side === 'home' ? 1 : 0);
    const as = Number(m.awayScore ?? 0) + (side === 'away' ? 1 : 0);
    await updateItem('matches', m.id, { homeScore: hs, awayScore: as });
    pushToast(lang === 'ar' ? 'تم تحديث النتيجة' : 'Score updated');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-2xl font-extrabold uppercase">{t.admin.tabs.matches}</h2>
        <button type="button" onClick={openCreate} className="btn-primary">
          <Plus className="w-4 h-4" />
          {lang === 'ar' ? 'إضافة مباراة بسرعة' : 'Quick Add Match'}
        </button>
      </div>

      {/* ULTRA-SIMPLE CREATE FORM: ONLY TEAM 1, TEAM 2, PLAYERS & DATE/TIME */}
      {creating && (
        <form onSubmit={handleQuickCreate} className="glass-card rounded-2xl p-5 sm:p-6 border border-neon/40 space-y-5">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-lg text-neon">
              {lang === 'ar' ? 'إضافة مباراة جديدة (ببساطة)' : 'Add Match — Quick Entry'}
            </h3>
            <button type="button" onClick={() => setCreating(false)} className="p-1.5 rounded-lg hover:bg-white/10">
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Team 1 */}
            <div className="rounded-2xl border border-white/10 bg-pitch-950/60 p-4 space-y-3">
              <label className="block text-xs font-bold uppercase text-neon">
                {lang === 'ar' ? 'الفريق الأول' : 'Team 1'}
              </label>
              <select
                className="input-field"
                value={quick.homeTeamId}
                onChange={(e) => setQuick({ ...quick, homeTeamId: e.target.value, homeTeamCustom: '' })}
              >
                {state.teams.map((tm) => (
                  <option key={tm.id} value={tm.id}>{pick(lang, tm.nameEn, tm.nameAr)}</option>
                ))}
              </select>
              <input
                className="input-field"
                placeholder={lang === 'ar' ? 'أو اكتب اسم فريق جديد...' : 'Or type a new team name...'}
                value={quick.homeTeamCustom}
                onChange={(e) => setQuick({ ...quick, homeTeamCustom: e.target.value })}
              />
              <textarea
                rows={2}
                className="input-field resize-none text-xs"
                placeholder={lang === 'ar' ? 'أسماء اللاعيبة (اختياري — اسم في كل سطر أو بفاصلة)' : 'Player names (optional — one per line or comma)'}
                value={quick.homePlayersText}
                onChange={(e) => setQuick({ ...quick, homePlayersText: e.target.value })}
              />
            </div>

            {/* Team 2 */}
            <div className="rounded-2xl border border-white/10 bg-pitch-950/60 p-4 space-y-3">
              <label className="block text-xs font-bold uppercase text-cyan-300">
                {lang === 'ar' ? 'الفريق الثاني' : 'Team 2'}
              </label>
              <select
                className="input-field"
                value={quick.awayTeamId}
                onChange={(e) => setQuick({ ...quick, awayTeamId: e.target.value, awayTeamCustom: '' })}
              >
                {state.teams.map((tm) => (
                  <option key={tm.id} value={tm.id}>{pick(lang, tm.nameEn, tm.nameAr)}</option>
                ))}
              </select>
              <input
                className="input-field"
                placeholder={lang === 'ar' ? 'أو اكتب اسم فريق جديد...' : 'Or type a new team name...'}
                value={quick.awayTeamCustom}
                onChange={(e) => setQuick({ ...quick, awayTeamCustom: e.target.value })}
              />
              <textarea
                rows={2}
                className="input-field resize-none text-xs"
                placeholder={lang === 'ar' ? 'أسماء اللاعيبة (اختياري — اسم في كل سطر أو بفاصلة)' : 'Player names (optional — one per line or comma)'}
                value={quick.awayPlayersText}
                onChange={(e) => setQuick({ ...quick, awayPlayersText: e.target.value })}
              />
            </div>
          </div>

          {/* Kickoff Time */}
          <div className="max-w-sm">
            <label className="block text-xs font-bold uppercase text-slate-300 mb-1.5">
              {lang === 'ar' ? 'موعد المباراة (اليوم والساعة)' : 'Match Date & Time'}
            </label>
            <input
              required
              type="datetime-local"
              className="input-field"
              value={quick.kickoffAt}
              onChange={(e) => setQuick({ ...quick, kickoffAt: e.target.value })}
            />
          </div>

          <div className="flex flex-wrap gap-2">
            <button type="submit" className="btn-primary px-6">
              <Save className="w-4 h-4" />
              {lang === 'ar' ? 'حفظ المباراة' : 'Save Match'}
            </button>
            <button type="button" onClick={() => setCreating(false)} className="btn-secondary">
              {t.common.cancel}
            </button>
          </div>
        </form>
      )}

      {/* SIMPLE EDIT FORM */}
      {editing && (
        <form onSubmit={handleEditSave} className="glass-card rounded-2xl p-5 sm:p-6 border border-neon/40 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-base">
              {lang === 'ar' ? 'تعديل النتيجة والموعد' : 'Edit Score & Time'}
            </h3>
            <button type="button" onClick={() => setEditing(null)} className="p-1.5 rounded-lg hover:bg-white/10">
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            <div>
              <label className="text-[11px] font-bold uppercase text-slate-400">{lang === 'ar' ? 'الفريق الأول' : 'Team 1'}</label>
              <select className="input-field mt-1" value={form.homeTeamId} onChange={(e) => setForm({ ...form, homeTeamId: e.target.value })}>
                <option value="">-- {t.common.tbd} --</option>
                {state.teams.map((tm) => <option key={tm.id} value={tm.id}>{pick(lang, tm.nameEn, tm.nameAr)}</option>)}
              </select>
            </div>
            <div>
              <label className="text-[11px] font-bold uppercase text-slate-400">{lang === 'ar' ? 'الفريق الثاني' : 'Team 2'}</label>
              <select className="input-field mt-1" value={form.awayTeamId} onChange={(e) => setForm({ ...form, awayTeamId: e.target.value })}>
                <option value="">-- {t.common.tbd} --</option>
                {state.teams.map((tm) => <option key={tm.id} value={tm.id}>{pick(lang, tm.nameEn, tm.nameAr)}</option>)}
              </select>
            </div>
            <div>
              <label className="text-[11px] font-bold uppercase text-slate-400">{lang === 'ar' ? 'النتيجة' : 'Score'}</label>
              <div className="flex gap-2 mt-1">
                <input type="number" min={0} className="input-field text-center font-bold" placeholder="0" value={form.homeScore} onChange={(e) => setForm({ ...form, homeScore: e.target.value })} />
                <input type="number" min={0} className="input-field text-center font-bold" placeholder="0" value={form.awayScore} onChange={(e) => setForm({ ...form, awayScore: e.target.value })} />
              </div>
            </div>
            <div>
              <label className="text-[11px] font-bold uppercase text-slate-400">{lang === 'ar' ? 'الموعد' : 'Date & Time'}</label>
              <input type="datetime-local" className="input-field mt-1" value={form.kickoffAt} onChange={(e) => setForm({ ...form, kickoffAt: e.target.value })} />
            </div>
            <div>
              <label className="text-[11px] font-bold uppercase text-slate-400">{lang === 'ar' ? 'الحالة' : 'Status'}</label>
              <select className="input-field mt-1" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as MatchStatus })}>
                <option value="UPCOMING">{t.common.upcoming}</option>
                <option value="LIVE">{t.common.live}</option>
                <option value="COMPLETED">{t.common.completed}</option>
              </select>
            </div>
          </div>

          {/* Goal scorers — super simple */}
          <div className="pt-3 border-t border-white/10 space-y-2.5">
            <label className="text-xs font-bold uppercase text-neon">
              {lang === 'ar' ? 'تسجيل اسم الهداف (سريع)' : 'Add Goal Scorer'}
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
              <select className="input-field" value={evForm.teamId} onChange={(e) => setEvForm({ ...evForm, teamId: e.target.value })}>
                {editing.homeTeamId && <option value={editing.homeTeamId}>{pick(lang, getTeamById(editing.homeTeamId)?.nameEn, getTeamById(editing.homeTeamId)?.nameAr)}</option>}
                {editing.awayTeamId && <option value={editing.awayTeamId}>{pick(lang, getTeamById(editing.awayTeamId)?.nameEn, getTeamById(editing.awayTeamId)?.nameAr)}</option>}
              </select>
              <input className="input-field sm:col-span-2" placeholder={lang === 'ar' ? 'اسم اللاعب...' : 'Player name...'} value={evForm.playerName} onChange={(e) => setEvForm({ ...evForm, playerName: e.target.value })} />
              <button type="button" onClick={addEventToEditing} className="btn-secondary border-neon/50">
                <Plus className="w-4 h-4" /> {lang === 'ar' ? 'إضافة هدف' : 'Add Goal'}
              </button>
            </div>
            {(editing.events || []).length > 0 && (
              <div className="flex flex-wrap gap-2">
                {editing.events.map((ev) => (
                  <span key={ev.id} className="inline-flex items-center gap-2 rounded-xl bg-pitch-950 border border-white/10 px-3 py-1 text-xs">
                    ⚽ {pick(lang, ev.playerNameEn, ev.playerNameAr)}
                    <button type="button" onClick={() => removeEventFromEditing(ev.id)} className="text-rose-400">
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Collapsible optional extras */}
          <button
            type="button"
            onClick={() => setShowAdvanced((v) => !v)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-neon"
          >
            <ChevronDown className={`w-3.5 h-3.5 transition-transform ${showAdvanced ? 'rotate-180' : ''}`} />
            {lang === 'ar' ? 'خيارات إضافية (اختياري)' : 'More options (optional)'}
          </button>

          {showAdvanced && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
              <select className="input-field" value={form.stage} onChange={(e) => setForm({ ...form, stage: e.target.value as MatchStage })}>
                <option value="GROUP">GROUP</option>
                <option value="R16">R16</option>
                <option value="QF">QF</option>
                <option value="SF">SF</option>
                <option value="FINAL">FINAL</option>
              </select>
              <input className="input-field" placeholder={lang === 'ar' ? 'المجموعة' : 'Group'} value={form.group} onChange={(e) => setForm({ ...form, group: e.target.value })} />
              <input type="number" className="input-field" placeholder={lang === 'ar' ? 'الدقيقة' : 'Minute'} value={form.minute} onChange={(e) => setForm({ ...form, minute: Number(e.target.value) })} />
            </div>
          )}

          <div className="flex gap-2 pt-1">
            <button type="submit" className="btn-primary"><Save className="w-4 h-4" /> {t.common.save}</button>
            <button type="button" onClick={() => setEditing(null)} className="btn-secondary">{t.common.cancel}</button>
          </div>
        </form>
      )}

      {/* Match rows */}
      <div className="space-y-2.5">
        {state.matches.map((m) => {
          const home = getTeamById(m.homeTeamId);
          const away = getTeamById(m.awayTeamId);
          return (
            <div key={m.id} className="glass-card rounded-2xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-3 min-w-0">
                <span className={m.status === 'LIVE' ? 'badge-live' : m.status === 'COMPLETED' ? 'rounded-full bg-white/10 px-2.5 py-0.5 text-[10px] font-bold uppercase' : 'badge-neon'}>
                  {m.status === 'LIVE' && <Radio className="w-2.5 h-2.5 animate-pulse-live" />}
                  {m.status === 'LIVE' ? `${m.minute}'` : m.status}
                </span>
                <div className="flex items-center gap-2 min-w-0 font-bold text-sm">
                  <TeamLogo team={home} size={24} />
                  <span className="truncate">{home ? pick(lang, home.nameEn, home.nameAr) : t.common.tbd}</span>
                  <span className="text-neon font-display text-lg px-1.5" dir="ltr">
                    {m.status === 'UPCOMING' ? 'vs' : `${m.homeScore ?? 0}-${m.awayScore ?? 0}`}
                  </span>
                  <span className="truncate">{away ? pick(lang, away.nameEn, away.nameAr) : t.common.tbd}</span>
                  <TeamLogo team={away} size={24} />
                </div>
                <span className="text-[11px] text-slate-400">
                  {formatMatchDate(m.kickoffAt, lang)} • {formatMatchTime(m.kickoffAt, lang)}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {m.status !== 'UPCOMING' && (
                  <div className="inline-flex items-center gap-1 rounded-xl bg-pitch-950/70 border border-white/10 px-2 py-1 text-xs">
                    <button type="button" onClick={() => quickBumpScore(m, 'home')} className="px-2 py-0.5 rounded bg-neon/20 text-neon font-bold hover:bg-neon hover:text-pitch-950 transition">+1 {home?.shortName || 'H'}</button>
                    <button type="button" onClick={() => quickBumpScore(m, 'away')} className="px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 font-bold hover:bg-cyan-400 hover:text-pitch-950 transition">+1 {away?.shortName || 'A'}</button>
                  </div>
                )}
                <button type="button" onClick={() => openEdit(m)} className="btn-secondary py-1.5 px-3 text-xs">
                  <Edit3 className="w-3.5 h-3.5" /> {t.common.edit}
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await deleteItem('matches', m.id);
                    pushToast(lang === 'ar' ? 'تم حذف المباراة' : 'Match deleted', 'info');
                  }}
                  className="btn-danger py-1.5 px-3 text-xs"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
