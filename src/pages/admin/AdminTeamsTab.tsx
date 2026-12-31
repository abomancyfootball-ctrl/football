import React, { useState } from 'react';
import { ChevronDown, Edit3, Plus, Save, Trash2, Upload, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { Team } from '../../types';
import { pick } from '../../lib/i18n';
import { fileToDataUrl } from '../../lib/api';
import { TeamLogo } from '../../components/TeamLogo';

const PALETTE = ['#39FF14', '#38BDF8', '#F43F5E', '#FBBF24', '#A855F7', '#10B981', '#06B6D4', '#EF4444'];

export const AdminTeamsTab: React.FC = () => {
  const { lang, t, state, addItem, updateItem, deleteItem, uploadImage, pushToast, getPlayersByTeam } = useApp();
  const [editing, setEditing] = useState<Team | null>(null);
  const [creating, setCreating] = useState(false);
  const [showMore, setShowMore] = useState(false);

  const [form, setForm] = useState({
    name: '',
    playersText: '',
    group: 'A',
    primaryColor: '#39FF14',
    logoUrl: null as string | null,
  });

  const openCreate = () => {
    setEditing(null);
    setShowMore(false);
    setCreating(true);
    setForm({
      name: '',
      playersText: '',
      group: 'A',
      primaryColor: PALETTE[state.teams.length % PALETTE.length],
      logoUrl: null,
    });
  };

  const openEdit = (tm: Team) => {
    setCreating(false);
    setShowMore(false);
    setEditing(tm);
    setForm({
      name: pick(lang, tm.nameEn, tm.nameAr),
      playersText: '',
      group: tm.group,
      primaryColor: tm.primaryColor,
      logoUrl: tm.logoUrl || null,
    });
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const url = await uploadImage(await fileToDataUrl(file), 'team-logo');
      setForm((prev) => ({ ...prev, logoUrl: url }));
      pushToast(lang === 'ar' ? 'تم رفع الشعار' : 'Logo uploaded');
    } catch (err: any) {
      pushToast(err.message || 'Upload failed', 'error');
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const teamName = form.name.trim();
    if (!teamName) return;

    const names = form.playersText
      .split(/[\n,،]+/)
      .map((s) => s.trim())
      .filter(Boolean);

    const code = teamName.replace(/[^a-zA-Z0-9\u0600-\u06FF]/g, '').slice(0, 3).toUpperCase() || 'FC';

    let targetTeamId = editing?.id;
    if (editing) {
      await updateItem('teams', editing.id, {
        nameEn: teamName,
        nameAr: teamName,
        group: form.group || 'A',
        primaryColor: form.primaryColor,
        logoUrl: form.logoUrl,
      });
    } else {
      const created = await addItem('teams', {
        nameEn: teamName,
        nameAr: teamName,
        shortName: code,
        group: form.group || 'A',
        primaryColor: form.primaryColor,
        secondaryColor: '#0A0E14',
        captainEn: names[0] || teamName,
        captainAr: names[0] || teamName,
        foundedYear: 2027,
        bonusPoints: 0,
        logoUrl: form.logoUrl,
      });
      targetTeamId = created.id;
    }

    // Batch-register all entered players in one click!
    if (targetTeamId && names.length > 0) {
      const existingCount = getPlayersByTeam(targetTeamId).length;
      for (let i = 0; i < names.length; i += 1) {
        await addItem('players', {
          teamId: targetTeamId,
          nameEn: names[i],
          nameAr: names[i],
          position: existingCount + i === 0 ? 'GK' : 'FWD',
          number: existingCount + i + 1,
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
          isCaptain: existingCount + i === 0,
          isSubstitute: existingCount + i >= (state.settings.playersPerTeam ?? 5),
        });
      }
    }

    pushToast(
      editing
        ? (lang === 'ar' ? 'تم تحديث الفريق ✅' : 'Team updated')
        : (lang === 'ar' ? `تمت إضافة الفريق${names.length ? ` و${names.length} لاعبين` : ''} ✅` : 'Team & players added'),
    );
    setEditing(null);
    setCreating(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-2xl font-extrabold uppercase">{t.admin.tabs.teams}</h2>
        <button type="button" onClick={openCreate} className="btn-primary">
          <Plus className="w-4 h-4" />
          {lang === 'ar' ? 'إضافة فريق ولاعبيه' : 'Add Team & Players'}
        </button>
      </div>

      {(creating || editing) && (
        <form onSubmit={handleSave} className="glass-card rounded-2xl p-5 sm:p-6 border border-neon/40 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-lg text-neon">
              {editing ? (lang === 'ar' ? 'تعديل الفريق' : 'Edit Team') : (lang === 'ar' ? 'إضافة فريق جديد (بسرعة)' : 'Quick Add Team')}
            </h3>
            <button type="button" onClick={() => { setEditing(null); setCreating(false); }} className="p-1.5 rounded-lg hover:bg-white/10">
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-3.5">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-300 mb-1">
                {lang === 'ar' ? 'اسم الفريق' : 'Team Name'}
              </label>
              <input
                required
                className="input-field"
                placeholder={lang === 'ar' ? 'مثال: صقور أبو منسي' : 'e.g. Abu Mansi Falcons'}
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-300 mb-1">
                {editing
                  ? (lang === 'ar' ? 'إضافة لاعبين جدد (اختياري — اسم في كل سطر)' : 'Add more players (optional — one per line)')
                  : (lang === 'ar' ? 'أسماء اللاعيبة (اكتب اسم كل لاعب في سطر)' : 'Player Names (one per line or comma-separated)')}
              </label>
              <textarea
                rows={4}
                className="input-field resize-none"
                placeholder={lang === 'ar' ? 'أحمد محمد\nمحمود علي\nكريم حسن\nيوسف سعيد\nعمر خالد' : 'Ahmed Mohamed\nMahmoud Ali\nKareem Hassan\nYoussef Saeed\nOmar Khaled'}
                value={form.playersText}
                onChange={(e) => setForm({ ...form, playersText: e.target.value })}
              />
            </div>

            <button
              type="button"
              onClick={() => setShowMore((v) => !v)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-neon"
            >
              <ChevronDown className={`w-3.5 h-3.5 transition-transform ${showMore ? 'rotate-180' : ''}`} />
              {lang === 'ar' ? 'خيارات إضافية (اختياري: الشعار / اللون / المجموعة)' : 'Optional: Logo / Color / Group'}
            </button>

            {showMore && (
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <input
                  className="input-field w-28"
                  placeholder={lang === 'ar' ? 'المجموعة' : 'Group'}
                  value={form.group}
                  onChange={(e) => setForm({ ...form, group: e.target.value.toUpperCase() })}
                />
                <input
                  type="color"
                  value={form.primaryColor}
                  onChange={(e) => setForm({ ...form, primaryColor: e.target.value })}
                  className="h-10 w-14 rounded cursor-pointer bg-transparent"
                />
                <label className="btn-secondary cursor-pointer">
                  <Upload className="w-4 h-4" />
                  {t.admin.uploadLogo}
                  <input type="file" accept="image/*" className="hidden" onChange={handleLogoUpload} />
                </label>
              </div>
            )}
          </div>

          <div className="flex gap-2">
            <button type="submit" className="btn-primary px-6"><Save className="w-4 h-4" /> {t.common.save}</button>
            <button type="button" onClick={() => { setEditing(null); setCreating(false); }} className="btn-secondary">{t.common.cancel}</button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {state.teams.map((tm) => (
          <div key={tm.id} className="glass-card rounded-2xl p-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <TeamLogo team={tm} size={46} />
              <div className="min-w-0">
                <p className="font-bold text-sm truncate">{pick(lang, tm.nameEn, tm.nameAr)}</p>
                <p className="text-xs text-slate-400">
                  {t.common.group} {tm.group} • {getPlayersByTeam(tm.id).length} {t.common.playersCount}
                </p>
              </div>
            </div>
            <div className="flex gap-1.5 shrink-0">
              <button type="button" onClick={() => openEdit(tm)} className="btn-secondary py-1.5 px-2.5 text-xs"><Edit3 className="w-3.5 h-3.5" /></button>
              <button
                type="button"
                onClick={async () => {
                  await deleteItem('teams', tm.id);
                  pushToast(lang === 'ar' ? 'تم حذف الفريق' : 'Team deleted', 'info');
                }}
                className="btn-danger py-1.5 px-2.5 text-xs"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
