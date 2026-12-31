import React, { useState } from 'react';
import { ChevronDown, Edit3, Plus, Save, Trash2, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { Player, PlayerPosition } from '../../types';
import { pick } from '../../lib/i18n';

export const AdminPlayersTab: React.FC = () => {
  const { lang, t, state, addItem, updateItem, deleteItem, getTeamById, pushToast } = useApp();
  const [editing, setEditing] = useState<Player | null>(null);
  const [creating, setCreating] = useState(false);
  const [showStats, setShowStats] = useState(false);

  const [form, setForm] = useState({
    teamId: state.teams[0]?.id || '',
    name: '',
    position: 'FWD' as PlayerPosition,
    number: 10,
    goals: 0,
    assists: 0,
    cleanSheets: 0,
    saves: 0,
    rating: 7.5,
    isCaptain: false,
    isSubstitute: false,
  });

  const openCreate = () => {
    setEditing(null);
    setShowStats(false);
    setCreating(true);
    setForm({
      teamId: state.teams[0]?.id || '',
      name: '',
      position: 'FWD',
      number: state.players.filter((p) => p.teamId === state.teams[0]?.id).length + 1,
      goals: 0,
      assists: 0,
      cleanSheets: 0,
      saves: 0,
      rating: 7.5,
      isCaptain: false,
      isSubstitute: false,
    });
  };

  const openEdit = (p: Player) => {
    setCreating(false);
    setShowStats(false);
    setEditing(p);
    setForm({
      teamId: p.teamId,
      name: pick(lang, p.nameEn, p.nameAr),
      position: p.position,
      number: p.number,
      goals: p.goals,
      assists: p.assists,
      cleanSheets: p.cleanSheets,
      saves: p.saves,
      rating: p.rating,
      isCaptain: Boolean(p.isCaptain),
      isSubstitute: Boolean(p.isSubstitute),
    });
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const playerName = form.name.trim();
    if (!playerName) return;

    const payload = {
      teamId: form.teamId,
      nameEn: playerName,
      nameAr: playerName,
      position: form.position,
      number: Number(form.number) || 1,
      age: 22,
      goals: Number(form.goals) || 0,
      assists: Number(form.assists) || 0,
      cleanSheets: Number(form.cleanSheets) || 0,
      saves: Number(form.saves) || 0,
      rating: Number(form.rating) || 7.5,
      isCaptain: form.isCaptain,
      isSubstitute: form.isSubstitute,
    };

    if (editing) {
      await updateItem('players', editing.id, payload);
      pushToast(lang === 'ar' ? 'تم تحديث بيانات اللاعب ✅' : 'Player updated');
    } else {
      await addItem('players', { ...payload, yellowCards: 0, redCards: 0, matchesPlayed: 0, mvpAwards: 0 });
      pushToast(lang === 'ar' ? 'تمت إضافة اللاعب ✅' : 'Player added');
    }
    setEditing(null);
    setCreating(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-2xl font-extrabold uppercase">{t.admin.tabs.players}</h2>
        <button type="button" onClick={openCreate} className="btn-primary">
          <Plus className="w-4 h-4" />
          {lang === 'ar' ? 'إضافة لاعب' : 'Add Player'}
        </button>
      </div>

      {(creating || editing) && (
        <form onSubmit={save} className="glass-card rounded-2xl p-5 sm:p-6 border border-neon/40 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-lg text-neon">
              {editing ? (lang === 'ar' ? 'تعديل اللاعب' : 'Edit Player') : (lang === 'ar' ? 'إضافة لاعب بسرعة' : 'Quick Add Player')}
            </h3>
            <button type="button" onClick={() => { setEditing(null); setCreating(false); }} className="p-1.5 rounded-lg hover:bg-white/10">
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-300 mb-1">
                {lang === 'ar' ? 'اسم اللاعب' : 'Player Name'}
              </label>
              <input
                required
                className="input-field"
                placeholder={lang === 'ar' ? 'اكتب اسم اللاعب...' : 'Enter player name...'}
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-slate-300 mb-1">
                {lang === 'ar' ? 'الفريق' : 'Team'}
              </label>
              <select className="input-field" value={form.teamId} onChange={(e) => setForm({ ...form, teamId: e.target.value })}>
                {state.teams.map((tm) => (
                  <option key={tm.id} value={tm.id}>{pick(lang, tm.nameEn, tm.nameAr)}</option>
                ))}
              </select>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowStats((v) => !v)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-neon"
          >
            <ChevronDown className={`w-3.5 h-3.5 transition-transform ${showStats ? 'rotate-180' : ''}`} />
            {lang === 'ar' ? 'إحصاءات وتفاصيل إضافية (اختياري)' : 'Stats & extras (optional)'}
          </button>

          {showStats && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
              <select className="input-field" value={form.position} onChange={(e) => setForm({ ...form, position: e.target.value as PlayerPosition })}>
                <option value="GK">GK</option>
                <option value="DEF">DEF</option>
                <option value="MID">MID</option>
                <option value="FWD">FWD</option>
              </select>
              <input type="number" className="input-field" placeholder="#" value={form.number} onChange={(e) => setForm({ ...form, number: Number(e.target.value) })} />
              <input type="number" className="input-field" placeholder={t.stats.goals} value={form.goals} onChange={(e) => setForm({ ...form, goals: Number(e.target.value) })} />
              <input type="number" className="input-field" placeholder={t.stats.assists} value={form.assists} onChange={(e) => setForm({ ...form, assists: Number(e.target.value) })} />
              <label className="inline-flex items-center gap-2 text-xs font-bold cursor-pointer">
                <input type="checkbox" checked={form.isSubstitute} onChange={(e) => setForm({ ...form, isSubstitute: e.target.checked })} className="accent-[#39FF14]" />
                {t.rules.substitute}
              </label>
              <label className="inline-flex items-center gap-2 text-xs font-bold cursor-pointer">
                <input type="checkbox" checked={form.isCaptain} onChange={(e) => setForm({ ...form, isCaptain: e.target.checked })} className="accent-[#39FF14]" />
                {t.common.captain}
              </label>
            </div>
          )}

          <div className="flex gap-2">
            <button type="submit" className="btn-primary px-6"><Save className="w-4 h-4" /> {t.common.save}</button>
            <button type="button" onClick={() => { setEditing(null); setCreating(false); }} className="btn-secondary">{t.common.cancel}</button>
          </div>
        </form>
      )}

      <div className="glass-card rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/10 text-[11px] font-bold uppercase text-slate-400">
                <th className="py-3 px-4 text-start">{lang === 'ar' ? 'اللاعب' : 'Player'}</th>
                <th className="py-3 px-4 text-start">{lang === 'ar' ? 'الفريق' : 'Team'}</th>
                <th className="py-3 px-2 text-center">{lang === 'ar' ? 'أهداف' : 'G'}</th>
                <th className="py-3 px-4 text-end">{lang === 'ar' ? 'إجراء' : 'Actions'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {state.players.map((p) => {
                const tm = getTeamById(p.teamId);
                return (
                  <tr key={p.id} className="hover:bg-white/5">
                    <td className="py-2.5 px-4 font-bold">
                      {pick(lang, p.nameEn, p.nameAr)}{' '}
                      {p.isSubstitute ? (
                        <span className="ms-1 rounded bg-amber-500/15 border border-amber-400/40 px-1.5 py-0.5 text-[9px] font-bold uppercase text-amber-400">
                          {t.rules.substitute}
                        </span>
                      ) : (
                        <span className="ms-1 rounded bg-neon/15 border border-neon/40 px-1.5 py-0.5 text-[9px] font-bold uppercase text-neon">
                          {t.rules.starter}
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 px-4 text-xs text-slate-400">{tm ? pick(lang, tm.nameEn, tm.nameAr) : '-'}</td>
                    <td className="py-2.5 px-2 text-center font-bold text-neon">{p.goals}</td>
                    <td className="py-2.5 px-4 text-end">
                      <div className="inline-flex gap-1.5">
                        <button type="button" onClick={() => openEdit(p)} className="btn-secondary py-1 px-2.5 text-xs"><Edit3 className="w-3.5 h-3.5" /></button>
                        <button type="button" onClick={() => deleteItem('players', p.id)} className="btn-danger py-1 px-2.5 text-xs"><Trash2 className="w-3.5 h-3.5" /></button>
                      </div>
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
