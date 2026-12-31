import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type {
  GalleryItem,
  Lang,
  Match,
  NewsItem,
  NotificationItem,
  Player,
  Sponsor,
  Team,
  TournamentSettings,
  TournamentState,
} from '../types';
import {
  apiRequest,
  getStoredToken,
  readFallbackState,
  setStoredToken,
  writeFallbackState,
} from '../lib/api';
import {
  fetchCloudState,
  getCloudSessionToken,
  isSupabaseConfigured,
  saveCloudState,
  signInCloudAdmin,
  signOutCloudAdmin,
  updateCloudPassword,
  uploadCloudImage,
} from '../lib/cloudStore';
import { translations } from '../lib/i18n';
import { createSeedData } from '../../server/seed.js';

type CollectionKey = 'teams' | 'players' | 'matches' | 'news' | 'gallery' | 'notifications' | 'sponsors';

export interface ToastMessage {
  id: string;
  text: string;
  type: 'success' | 'error' | 'info';
}

interface AppContextValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
  toggleLang: () => void;
  t: (typeof translations)['en'] | (typeof translations)['ar'];
  isRtl: boolean;
  dark: boolean;
  toggleDark: () => void;
  state: TournamentState;
  loading: boolean;
  error: string | null;
  apiOnline: boolean;
  cloudMode: boolean;
  refreshState: () => Promise<void>;
  // Search modal
  searchOpen: boolean;
  setSearchOpen: (open: boolean) => void;
  // Admin Auth
  token: string | null;
  isAdmin: boolean;
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
  changePassword: (currentPassword: string, newPassword: string) => Promise<void>;
  // CRUD mutations
  addItem: <K extends CollectionKey>(key: K, item: any) => Promise<any>;
  updateItem: <K extends CollectionKey>(key: K, id: string, patch: any) => Promise<any>;
  deleteItem: (key: CollectionKey, id: string) => Promise<void>;
  updateSettings: (patch: Partial<TournamentSettings>) => Promise<void>;
  uploadImage: (dataUrl: string, prefix?: string) => Promise<string>;
  resetDemoData: () => Promise<void>;
  // Toasts
  toasts: ToastMessage[];
  pushToast: (text: string, type?: ToastMessage['type']) => void;
  dismissToast: (id: string) => void;
  // Helpers
  getTeamById: (id: string | null | undefined) => Team | undefined;
  getPlayersByTeam: (teamId: string) => Player[];
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLangState] = useState<Lang>(() => {
    const saved = localStorage.getItem('amc_lang');
    return saved === 'ar' ? 'ar' : 'en';
  });
  const [dark, setDark] = useState<boolean>(() => {
    const saved = localStorage.getItem('amc_theme');
    return saved ? saved === 'dark' : true; // Default dark theme per spec
  });
  const [state, setState] = useState<TournamentState>(() => readFallbackState());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [apiOnline, setApiOnline] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [token, setToken] = useState<string | null>(() => getStoredToken());
  const [isAdmin, setIsAdmin] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const pushToast = useCallback((text: string, type: ToastMessage['type'] = 'success') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, text, type }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Apply language & RTL direction to <html>
  const setLang = useCallback((next: Lang) => {
    setLangState(next);
    localStorage.setItem('amc_lang', next);
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }, [lang]);

  // Apply dark mode class to <html>
  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    localStorage.setItem('amc_theme', dark ? 'dark' : 'light');
  }, [dark]);

  // Keyboard shortcut Ctrl/Cmd + K for search
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setSearchOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const refreshState = useCallback(async () => {
    setError(null);
    if (isSupabaseConfigured) {
      try {
        const cloudData = await fetchCloudState();
        if (cloudData) {
          setState(cloudData);
          writeFallbackState(cloudData);
        } else {
          setState(readFallbackState());
        }
        setApiOnline(true);
      } catch {
        setApiOnline(false);
        setState(readFallbackState());
      } finally {
        setLoading(false);
      }
      return;
    }
    try {
      const data = await apiRequest<TournamentState>('/state');
      setState(data);
      writeFallbackState(data);
      setApiOnline(true);
    } catch {
      // Fall back gracefully to localStorage/seed if backend is not reachable
      setApiOnline(false);
      const fallback = readFallbackState();
      setState(fallback);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshState();
  }, [refreshState]);

  // Verify existing admin token
  useEffect(() => {
    if (isSupabaseConfigured) {
      getCloudSessionToken()
        .then((tok) => {
          setToken(tok);
          setIsAdmin(Boolean(tok));
        })
        .catch(() => setIsAdmin(false));
      return;
    }
    if (!token) {
      setIsAdmin(false);
      return;
    }
    if (token.startsWith('local-demo-')) {
      setIsAdmin(true);
      return;
    }
    apiRequest<{ valid: boolean }>('/auth/verify', {}, token)
      .then((res) => setIsAdmin(Boolean(res.valid)))
      .catch(() => {
        if (apiOnline) {
          setToken(null);
          setStoredToken(null);
          setIsAdmin(false);
        }
      });
  }, [token, apiOnline]);

  const login = useCallback(
    async (username: string, password: string) => {
      if (isSupabaseConfigured) {
        const accessToken = await signInCloudAdmin(username, password);
        setToken(accessToken);
        setStoredToken(accessToken);
        setIsAdmin(true);
        setApiOnline(true);
        pushToast(lang === 'ar' ? 'تم تسجيل الدخول إلى السحابة بنجاح' : 'Signed in to Supabase Cloud');
        return;
      }
      const res = await apiRequest<{ token: string }>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ username, password }),
      });
      setToken(res.token);
      setStoredToken(res.token);
      setIsAdmin(true);
      setApiOnline(true);
      pushToast(lang === 'ar' ? 'تم تسجيل الدخول بنجاح' : 'Signed in to Admin Dashboard');
    },
    [lang, pushToast],
  );

  const logout = useCallback(() => {
    const activeToken = token;
    setToken(null);
    setStoredToken(null);
    setIsAdmin(false);
    if (isSupabaseConfigured) {
      signOutCloudAdmin().catch(() => {});
    } else if (activeToken && apiOnline) {
      apiRequest('/auth/logout', { method: 'POST' }, activeToken).catch(() => {});
    }
    pushToast(lang === 'ar' ? 'تم تسجيل الخروج' : 'Signed out', 'info');
  }, [token, apiOnline, lang, pushToast]);

  const changePassword = useCallback(
    async (currentPassword: string, newPassword: string) => {
      if (isSupabaseConfigured) {
        await updateCloudPassword(newPassword);
        pushToast(lang === 'ar' ? 'تم تغيير كلمة المرور بنجاح' : 'Admin password updated securely');
        return;
      }
      if (!token) throw new Error('Unauthorized');
      const res = await apiRequest<{ token: string }>(
        '/auth/change-password',
        {
          method: 'POST',
          body: JSON.stringify({ currentPassword, newPassword }),
        },
        token,
      );
      setToken(res.token);
      setStoredToken(res.token);
      pushToast(lang === 'ar' ? 'تم تغيير كلمة المرور بنجاح' : 'Admin password updated securely');
    },
    [token, lang, pushToast],
  );

  const persistLocal = useCallback((next: TournamentState) => {
    setState(next);
    writeFallbackState(next);
  }, []);

  const persistEverywhere = useCallback(
    async (next: TournamentState) => {
      persistLocal(next);
      if (isSupabaseConfigured && isAdmin) {
        await saveCloudState(next);
      }
    },
    [persistLocal, isAdmin],
  );

  const addItem = useCallback(
    async <K extends CollectionKey>(key: K, item: any) => {
      if (isSupabaseConfigured) {
        const created = {
          ...item,
          id: item.id || `${key.slice(0, 2)}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        };
        const next = { ...state, [key]: [created, ...(state[key] as any[])] };
        await persistEverywhere(next);
        return created;
      }
      if (apiOnline && token && !token.startsWith('local-demo-')) {
        const created = await apiRequest<any>(`/${key}`, { method: 'POST', body: JSON.stringify(item) }, token);
        const next = { ...state, [key]: [created, ...(state[key] as any[])] };
        persistLocal(next);
        return created;
      }
      const created = {
        ...item,
        id: item.id || `${key.slice(0, 2)}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      };
      const next = { ...state, [key]: [created, ...(state[key] as any[])] };
      persistLocal(next);
      return created;
    },
    [apiOnline, token, state, persistLocal, persistEverywhere],
  );

  const updateItem = useCallback(
    async <K extends CollectionKey>(key: K, id: string, patch: any) => {
      if (isSupabaseConfigured) {
        let updated: any = null;
        const nextList = (state[key] as any[]).map((x) => {
          if (x.id === id) {
            updated = { ...x, ...patch, id };
            return updated;
          }
          return x;
        });
        await persistEverywhere({ ...state, [key]: nextList });
        return updated;
      }
      if (apiOnline && token && !token.startsWith('local-demo-')) {
        const updated = await apiRequest<any>(
          `/${key}/${id}`,
          { method: 'PUT', body: JSON.stringify(patch) },
          token,
        );
        const nextList = (state[key] as any[]).map((x) => (x.id === id ? updated : x));
        persistLocal({ ...state, [key]: nextList });
        return updated;
      }
      let updated: any = null;
      const nextList = (state[key] as any[]).map((x) => {
        if (x.id === id) {
          updated = { ...x, ...patch, id };
          return updated;
        }
        return x;
      });
      persistLocal({ ...state, [key]: nextList });
      return updated;
    },
    [apiOnline, token, state, persistLocal, persistEverywhere],
  );

  const deleteItem = useCallback(
    async (key: CollectionKey, id: string) => {
      if (isSupabaseConfigured) {
        const next: TournamentState = {
          ...state,
          [key]: (state[key] as any[]).filter((x) => x.id !== id),
        };
        if (key === 'teams') {
          next.players = state.players.filter((p) => p.teamId !== id);
        }
        await persistEverywhere(next);
        return;
      }
      if (apiOnline && token && !token.startsWith('local-demo-')) {
        await apiRequest(`/${key}/${id}`, { method: 'DELETE' }, token);
      }
      const next: TournamentState = {
        ...state,
        [key]: (state[key] as any[]).filter((x) => x.id !== id),
      };
      if (key === 'teams') {
        next.players = state.players.filter((p) => p.teamId !== id);
      }
      persistLocal(next);
    },
    [apiOnline, token, state, persistLocal, persistEverywhere],
  );

  const updateSettings = useCallback(
    async (patch: Partial<TournamentSettings>) => {
      if (isSupabaseConfigured) {
        await persistEverywhere({ ...state, settings: { ...state.settings, ...patch } });
        return;
      }
      if (apiOnline && token && !token.startsWith('local-demo-')) {
        const updated = await apiRequest<TournamentSettings>(
          '/settings',
          { method: 'PUT', body: JSON.stringify(patch) },
          token,
        );
        persistLocal({ ...state, settings: updated });
        return;
      }
      persistLocal({ ...state, settings: { ...state.settings, ...patch } });
    },
    [apiOnline, token, state, persistLocal, persistEverywhere],
  );

  const uploadImage = useCallback(
    async (dataUrl: string, prefix = 'upload'): Promise<string> => {
      if (isSupabaseConfigured) {
        return uploadCloudImage(dataUrl, prefix);
      }
      if (apiOnline && token && !token.startsWith('local-demo-')) {
        const res = await apiRequest<{ url: string }>(
          '/upload',
          { method: 'POST', body: JSON.stringify({ dataUrl, prefix }) },
          token,
        );
        return res.url;
      }
      return dataUrl; // Browser-local fallback stores dataUrl cleanly
    },
    [apiOnline, token],
  );

  const resetDemoData = useCallback(async () => {
    if (isSupabaseConfigured) {
      await persistEverywhere(createSeedData() as TournamentState);
    } else if (apiOnline && token && !token.startsWith('local-demo-')) {
      const fresh = await apiRequest<TournamentState>('/reset', { method: 'POST' }, token);
      persistLocal(fresh);
    } else {
      persistLocal(createSeedData() as TournamentState);
    }
    pushToast(lang === 'ar' ? 'تمت استعادة البيانات التجريبية' : 'Demo data restored');
  }, [apiOnline, token, lang, persistLocal, persistEverywhere, pushToast]);

  const getTeamById = useCallback(
    (id: string | null | undefined) => state.teams.find((tm) => tm.id === id),
    [state.teams],
  );

  const getPlayersByTeam = useCallback(
    (teamId: string) => state.players.filter((p) => p.teamId === teamId),
    [state.players],
  );

  return (
    <AppContext.Provider
      value={{
        lang,
        setLang,
        toggleLang: () => setLang(lang === 'en' ? 'ar' : 'en'),
        t: translations[lang],
        isRtl: lang === 'ar',
        dark,
        toggleDark: () => setDark((d) => !d),
        state,
        loading,
        error,
        apiOnline,
        cloudMode: isSupabaseConfigured,
        refreshState,
        searchOpen,
        setSearchOpen,
        token,
        isAdmin,
        login,
        logout,
        changePassword,
        addItem,
        updateItem,
        deleteItem,
        updateSettings,
        uploadImage,
        resetDemoData,
        toasts,
        pushToast,
        dismissToast,
        getTeamById,
        getPlayersByTeam,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}

// Re-export common types for convenience
export type {
  Team,
  Player,
  Match,
  NewsItem,
  GalleryItem,
  NotificationItem,
  Sponsor,
  TournamentSettings,
};
