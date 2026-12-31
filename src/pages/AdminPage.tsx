import React, { useState } from 'react';
import {
  Bell,
  Calendar,
  LayoutDashboard,
  Lock,
  LogOut,
  Newspaper,
  RotateCcw,
  Save,
  Settings,
  Shield,
  ShieldCheck,
  Trash2,
  Users,
  Plus,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { pick } from '../lib/i18n';
import { AdminMatchesTab } from './admin/AdminMatchesTab';
import { AdminTeamsTab } from './admin/AdminTeamsTab';
import { AdminPlayersTab } from './admin/AdminPlayersTab';
import { AdminMediaTab } from './admin/AdminMediaTab';

type AdminTab = 'overview' | 'matches' | 'teams' | 'players' | 'media' | 'alerts' | 'settings';

export const AdminPage: React.FC = () => {
  const {
    lang,
    t,
    state,
    isAdmin,
    apiOnline,
    cloudMode,
    login,
    logout,
    changePassword,
    addItem,
    deleteItem,
    updateSettings,
    resetDemoData,
    pushToast,
  } = useApp();

  const [tab, setTab] = useState<AdminTab>('overview');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Change password form
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });

  // Alert form
  const [notifForm, setNotifForm] = useState({ level: 'INFO' as 'INFO' | 'LIVE' | 'ALERT' | 'RESULT', titleEn: '', titleAr: '', messageEn: '', messageAr: '' });
  // Sponsor form
  const [sponsorForm, setSponsorForm] = useState({ nameEn: '', nameAr: '', tier: 'OFFICIAL' as 'PLATINUM' | 'GOLD' | 'OFFICIAL' });
  // Settings form
  const [settingsForm, setSettingsForm] = useState(state.settings);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setSubmitting(true);
    try {
      await login(username.trim(), password);
      setPassword('');
    } catch (err: any) {
      setAuthError(err.message || 'Login failed');
    } finally {
      setSubmitting(false);
    }
  };

  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-md px-4 py-20">
        <div className="glass-card rounded-3xl p-8 border border-neon/30 shadow-2xl">
          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-neon/15 border border-neon/40 text-emerald-700 dark:text-neon">
            <Lock className="w-7 h-7" />
          </div>
          <h1 className="font-display text-3xl font-extrabold uppercase text-center">
            {t.admin.loginTitle}
          </h1>
          <p className="text-xs text-center text-slate-500 dark:text-slate-400 mt-1.5 mb-6">
            {t.admin.loginDesc}
          </p>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase mb-1 text-slate-500 dark:text-slate-400">
                {cloudMode ? (lang === 'ar' ? 'البريد الإلكتروني للأدمن' : 'Admin Email') : t.admin.username}
              </label>
              <input
                required
                type={cloudMode ? 'email' : 'text'}
                className="input-field"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                autoComplete={cloudMode ? 'email' : 'username'}
                placeholder={cloudMode ? 'admin@example.com' : ''}
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase mb-1 text-slate-500 dark:text-slate-400">
                {t.admin.password}
              </label>
              <input
                required
                type="password"
                className="input-field"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                placeholder="••••••••"
              />
            </div>
            {authError && (
              <div className="rounded-xl bg-rose-500/15 border border-rose-500/40 px-3 py-2 text-xs font-semibold text-rose-400">
                {authError}
              </div>
            )}
            <button type="submit" disabled={submitting} className="btn-primary w-full py-3">
              <ShieldCheck className="w-4 h-4" />
              {submitting ? '...' : t.admin.signIn}
            </button>
          </form>
        </div>
      </div>
    );
  }

  const tabs: { key: AdminTab; label: string; icon: React.ElementType }[] = [
    { key: 'overview', label: t.admin.tabs.overview, icon: LayoutDashboard },
    { key: 'matches', label: t.admin.tabs.matches, icon: Calendar },
    { key: 'teams', label: t.admin.tabs.teams, icon: Shield },
    { key: 'players', label: t.admin.tabs.players, icon: Users },
    { key: 'media', label: t.admin.tabs.news, icon: Newspaper },
    { key: 'alerts', label: t.admin.tabs.notifications, icon: Bell },
    { key: 'settings', label: t.admin.tabs.settings, icon: Settings },
  ];

  const totalGoals = state.matches.reduce((s, m) => s + (Number(m.homeScore) || 0) + (Number(m.awayScore) || 0), 0);

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="badge-neon">
              <ShieldCheck className="w-3 h-3" />
              {cloudMode ? 'Supabase Cloud Live' : apiOnline ? 'API Database Live' : 'Browser Storage Mode'}
            </span>
          </div>
          <h1 className="section-title">{t.admin.title}</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{t.admin.subtitle}</p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={resetDemoData} className="btn-secondary">
            <RotateCcw className="w-4 h-4" />
            {t.admin.resetDemo}
          </button>
          <button type="button" onClick={logout} className="btn-danger">
            <LogOut className="w-4 h-4" />
            {t.admin.signOut}
          </button>
        </div>
      </div>

      {/* Tabs navigation */}
      <div className="flex gap-2 overflow-x-auto pb-2 mb-8">
        {tabs.map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => {
              setTab(item.key);
              if (item.key === 'settings') setSettingsForm(state.settings);
            }}
            className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-bold uppercase whitespace-nowrap transition ${
              tab === item.key
                ? 'border-neon bg-neon text-pitch-950 shadow-neon'
                : 'border-slate-200 dark:border-white/10 bg-white dark:bg-pitch-900 text-slate-700 dark:text-slate-300 hover:border-neon/50'
            }`}
          >
            <item.icon className="w-4 h-4" />
            {item.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {tab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: t.nav.teams, value: state.teams.length },
              { label: t.nav.players, value: state.players.length },
              { label: t.nav.matches, value: state.matches.length },
              { label: t.hero.goalsLabel, value: totalGoals },
            ].map((stat) => (
              <div key={stat.label} className="glass-card rounded-2xl p-5">
                <p className="text-xs font-bold uppercase text-slate-400">{stat.label}</p>
                <p className="font-display text-4xl font-extrabold text-emerald-700 dark:text-neon mt-1">
                  {stat.value}
                </p>
              </div>
            ))}
          </div>
          <div className="glass-card rounded-2xl p-6">
            <h3 className="font-display text-xl font-extrabold uppercase mb-3">
              {lang === 'ar' ? 'إجراءات سريعة' : 'Quick Organizer Actions'}
            </h3>
            <div className="flex flex-wrap gap-3">
              <button type="button" onClick={() => setTab('matches')} className="btn-primary">Update Match Scores</button>
              <button type="button" onClick={() => setTab('teams')} className="btn-secondary">Manage Teams</button>
              <button type="button" onClick={() => setTab('players')} className="btn-secondary">Update Player Stats</button>
              <button type="button" onClick={() => setTab('media')} className="btn-secondary">Publish News</button>
            </div>
          </div>
        </div>
      )}

      {tab === 'matches' && <AdminMatchesTab />}
      {tab === 'teams' && <AdminTeamsTab />}
      {tab === 'players' && <AdminPlayersTab />}
      {tab === 'media' && <AdminMediaTab />}

      {tab === 'alerts' && (
        <div className="space-y-8">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await addItem('notifications', {
                ...notifForm,
                titleAr: notifForm.titleAr || notifForm.titleEn,
                messageAr: notifForm.messageAr || notifForm.messageEn,
                createdAt: new Date().toISOString(),
                active: true,
              });
              setNotifForm({ level: 'INFO', titleEn: '', titleAr: '', messageEn: '', messageAr: '' });
              pushToast(lang === 'ar' ? 'تم إرسال التنبيه للمشجعين' : 'Notification broadcasted');
            }}
            className="glass-card rounded-2xl p-5 space-y-3"
          >
            <h3 className="font-display text-xl font-extrabold uppercase">Broadcast Notification</h3>
            <div className="grid sm:grid-cols-3 gap-3">
              <select className="input-field" value={notifForm.level} onChange={(e) => setNotifForm({ ...notifForm, level: e.target.value as any })}>
                <option value="LIVE">LIVE</option>
                <option value="RESULT">RESULT</option>
                <option value="INFO">INFO</option>
                <option value="ALERT">ALERT</option>
              </select>
              <input required className="input-field sm:col-span-2" placeholder="Headline" value={notifForm.titleEn} onChange={(e) => setNotifForm({ ...notifForm, titleEn: e.target.value })} />
              <input required className="input-field sm:col-span-3" placeholder="Message details" value={notifForm.messageEn} onChange={(e) => setNotifForm({ ...notifForm, messageEn: e.target.value })} />
            </div>
            <button type="submit" className="btn-primary"><Bell className="w-4 h-4" /> Send Alert</button>
          </form>

          <div className="space-y-2.5">
            {state.notifications.map((n) => (
              <div key={n.id} className="glass-card rounded-2xl p-4 flex items-center justify-between gap-3">
                <div>
                  <span className="badge-neon text-[10px]">{n.level}</span>
                  <p className="font-bold text-sm mt-1">{pick(lang, n.titleEn, n.titleAr)}</p>
                </div>
                <button type="button" onClick={() => deleteItem('notifications', n.id)} className="btn-danger py-1.5 px-2.5"><Trash2 className="w-3.5 h-3.5" /></button>
              </div>
            ))}
          </div>

          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await addItem('sponsors', {
                ...sponsorForm,
                nameAr: sponsorForm.nameAr || sponsorForm.nameEn,
                websiteUrl: '#contact',
              });
              setSponsorForm({ nameEn: '', nameAr: '', tier: 'OFFICIAL' });
              pushToast('Sponsor added');
            }}
            className="glass-card rounded-2xl p-5 space-y-3"
          >
            <h3 className="font-display text-xl font-extrabold uppercase">Add Sponsor</h3>
            <div className="grid sm:grid-cols-3 gap-3">
              <input required className="input-field" placeholder="Sponsor Name (EN)" value={sponsorForm.nameEn} onChange={(e) => setSponsorForm({ ...sponsorForm, nameEn: e.target.value })} />
              <input className="input-field" placeholder="الاسم (عربي)" value={sponsorForm.nameAr} onChange={(e) => setSponsorForm({ ...sponsorForm, nameAr: e.target.value })} />
              <select className="input-field" value={sponsorForm.tier} onChange={(e) => setSponsorForm({ ...sponsorForm, tier: e.target.value as any })}>
                <option value="PLATINUM">PLATINUM</option>
                <option value="GOLD">GOLD</option>
                <option value="OFFICIAL">OFFICIAL</option>
              </select>
            </div>
            <button type="submit" className="btn-primary"><Plus className="w-4 h-4" /> Add Sponsor</button>
          </form>
        </div>
      )}

      {tab === 'settings' && (
        <div className="space-y-6">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await updateSettings(settingsForm);
              pushToast(lang === 'ar' ? 'تم حفظ الإعدادات ونظام البطولة' : 'Tournament settings & rules saved');
            }}
            className="glass-card rounded-2xl p-6 space-y-5"
          >
            <h3 className="font-display text-xl font-extrabold uppercase">
              {lang === 'ar' ? 'نظام البطولة (5 ضد 5 والتبديلات)' : 'Tournament Format & Squad Rules'}
            </h3>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="text-[11px] uppercase text-slate-400">{t.rules.onPitch}</label>
                <input
                  type="number"
                  min={3}
                  max={15}
                  className="input-field mt-1"
                  value={settingsForm.playersPerTeam ?? 5}
                  onChange={(e) => setSettingsForm({ ...settingsForm, playersPerTeam: Number(e.target.value) })}
                />
              </div>
              <div>
                <label className="text-[11px] uppercase text-slate-400">{t.rules.subs}</label>
                <input
                  type="number"
                  min={0}
                  max={20}
                  disabled={Boolean(settingsForm.subsTbd)}
                  className="input-field mt-1 disabled:opacity-40"
                  value={settingsForm.maxSubstitutes ?? 3}
                  onChange={(e) => setSettingsForm({ ...settingsForm, maxSubstitutes: Number(e.target.value) })}
                />
              </div>
              <label className="flex items-center gap-2.5 pt-5 text-xs font-bold cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(settingsForm.subsTbd)}
                  onChange={(e) => setSettingsForm({ ...settingsForm, subsTbd: e.target.checked })}
                  className="accent-[#39FF14] w-4 h-4"
                />
                <span>{lang === 'ar' ? 'عدد التبديلات غير محدد بعد' : 'Substitutes Not Decided Yet (TBD)'}</span>
              </label>
              <div>
                <label className="text-[11px] uppercase text-slate-400">{t.rules.duration} ({t.rules.mins})</label>
                <input
                  type="number"
                  min={10}
                  max={120}
                  className="input-field mt-1"
                  value={settingsForm.matchDurationMinutes ?? 40}
                  onChange={(e) => setSettingsForm({ ...settingsForm, matchDurationMinutes: Number(e.target.value) })}
                />
              </div>
            </div>

            <div className="h-px bg-white/10" />

            <h3 className="font-display text-xl font-extrabold uppercase">
              {lang === 'ar' ? 'الإعدادات العامة' : 'General Tournament Settings'}
            </h3>
            <div className="grid sm:grid-cols-2 gap-4">
              <div><label className="text-[11px] uppercase text-slate-400">Title (EN)</label><input className="input-field mt-1" value={settingsForm.tournamentNameEn} onChange={(e) => setSettingsForm({ ...settingsForm, tournamentNameEn: e.target.value })} /></div>
              <div><label className="text-[11px] uppercase text-slate-400">Title (AR)</label><input className="input-field mt-1" value={settingsForm.tournamentNameAr} onChange={(e) => setSettingsForm({ ...settingsForm, tournamentNameAr: e.target.value })} /></div>
              <div><label className="text-[11px] uppercase text-slate-400">Subtitle (EN)</label><input className="input-field mt-1" value={settingsForm.subtitleEn} onChange={(e) => setSettingsForm({ ...settingsForm, subtitleEn: e.target.value })} /></div>
              <div><label className="text-[11px] uppercase text-slate-400">Subtitle (AR)</label><input className="input-field mt-1" value={settingsForm.subtitleAr} onChange={(e) => setSettingsForm({ ...settingsForm, subtitleAr: e.target.value })} /></div>
              <div>
                <label className="text-[11px] uppercase text-slate-400">{lang === 'ar' ? 'موعد الانطلاق / رمضان' : 'Kickoff / Ramadan Date'}</label>
                <input
                  type="datetime-local"
                  className="input-field mt-1"
                  value={settingsForm.kickoffDate ? new Date(settingsForm.kickoffDate).toISOString().slice(0, 16) : ''}
                  onChange={(e) =>
                    setSettingsForm({
                      ...settingsForm,
                      kickoffDate: e.target.value ? new Date(e.target.value).toISOString() : settingsForm.kickoffDate,
                    })
                  }
                />
              </div>
              <div><label className="text-[11px] uppercase text-slate-400">Season</label><input className="input-field mt-1" value={settingsForm.season} onChange={(e) => setSettingsForm({ ...settingsForm, season: e.target.value })} /></div>
              <div><label className="text-[11px] uppercase text-slate-400">Trophy / Prize Label (EN)</label><input className="input-field mt-1" value={settingsForm.prizePoolEn} onChange={(e) => setSettingsForm({ ...settingsForm, prizePoolEn: e.target.value })} /></div>
              <div><label className="text-[11px] uppercase text-slate-400">Contact Email</label><input className="input-field mt-1" value={settingsForm.contactEmail} onChange={(e) => setSettingsForm({ ...settingsForm, contactEmail: e.target.value })} /></div>
              <div><label className="text-[11px] uppercase text-slate-400">Contact Phone</label><input className="input-field mt-1" value={settingsForm.contactPhone} onChange={(e) => setSettingsForm({ ...settingsForm, contactPhone: e.target.value })} /></div>
            </div>
            <button type="submit" className="btn-primary"><Save className="w-4 h-4" /> {t.common.save}</button>
          </form>

          {/* Change Admin Password */}
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (pwForm.newPassword !== pwForm.confirmPassword) {
                pushToast(lang === 'ar' ? 'كلمتا المرور غير متطابقتين' : 'New passwords do not match', 'error');
                return;
              }
              try {
                await changePassword(pwForm.currentPassword, pwForm.newPassword);
                setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
              } catch (err: any) {
                pushToast(err.message || 'Could not change password', 'error');
              }
            }}
            className="glass-card rounded-2xl p-6 space-y-4 border border-neon/25"
          >
            <h3 className="font-display text-xl font-extrabold uppercase flex items-center gap-2">
              <Lock className="w-5 h-5 text-neon" />
              {lang === 'ar' ? 'تغيير كلمة مرور الأدمن' : 'Change Admin Password'}
            </h3>
            <div className="grid sm:grid-cols-3 gap-4">
              <input
                required
                type="password"
                autoComplete="current-password"
                className="input-field"
                placeholder={lang === 'ar' ? 'كلمة المرور الحالية' : 'Current password'}
                value={pwForm.currentPassword}
                onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })}
              />
              <input
                required
                type="password"
                minLength={8}
                autoComplete="new-password"
                className="input-field"
                placeholder={lang === 'ar' ? 'كلمة المرور الجديدة (8+ حروف)' : 'New password (8+ chars)'}
                value={pwForm.newPassword}
                onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })}
              />
              <input
                required
                type="password"
                minLength={8}
                autoComplete="new-password"
                className="input-field"
                placeholder={lang === 'ar' ? 'تأكيد كلمة المرور الجديدة' : 'Confirm new password'}
                value={pwForm.confirmPassword}
                onChange={(e) => setPwForm({ ...pwForm, confirmPassword: e.target.value })}
              />
            </div>
            <button type="submit" className="btn-primary">
              <ShieldCheck className="w-4 h-4" />
              {lang === 'ar' ? 'تحديث كلمة المرور' : 'Update Password'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
