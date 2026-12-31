import { supabase, isSupabaseConfigured } from './supabase';
import type { TournamentState } from '../types';

const STATE_ROW_ID = 'main';
const MEDIA_BUCKET = 'tournament-media';

export { isSupabaseConfigured };

export async function fetchCloudState(): Promise<TournamentState | null> {
  if (!supabase) return null;
  const { data, error } = await supabase
    .from('tournament_state')
    .select('data')
    .eq('id', STATE_ROW_ID)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }
  return (data?.data as TournamentState) || null;
}

export async function saveCloudState(next: TournamentState): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase.from('tournament_state').upsert(
    {
      id: STATE_ROW_ID,
      data: next,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'id' },
  );
  if (error) {
    throw new Error(error.message);
  }
}

export async function signInCloudAdmin(email: string, password: string): Promise<string> {
  if (!supabase) throw new Error('Supabase is not configured');
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error || !data.session) {
    throw new Error(error?.message || 'Invalid credentials');
  }
  return data.session.access_token;
}

export async function signOutCloudAdmin(): Promise<void> {
  if (!supabase) return;
  await supabase.auth.signOut();
}

export async function getCloudSessionToken(): Promise<string | null> {
  if (!supabase) return null;
  const { data } = await supabase.auth.getSession();
  return data.session?.access_token || null;
}

export async function updateCloudPassword(newPassword: string): Promise<void> {
  if (!supabase) throw new Error('Supabase is not configured');
  const { error } = await supabase.auth.updateUser({ password: newPassword });
  if (error) throw new Error(error.message);
}

export async function uploadCloudImage(dataUrl: string, prefix = 'img'): Promise<string> {
  if (!supabase) return dataUrl;
  try {
    const res = await fetch(dataUrl);
    const blob = await res.blob();
    const ext = (blob.type.split('/')[1] || 'jpg').replace(/[^a-z0-9]/gi, '');
    const safePrefix = prefix.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 20) || 'img';
    const path = `${safePrefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}.${ext}`;

    const { error } = await supabase.storage.from(MEDIA_BUCKET).upload(path, blob, {
      cacheControl: '3600',
      upsert: false,
      contentType: blob.type || 'image/jpeg',
    });
    if (error) return dataUrl;

    const { data } = supabase.storage.from(MEDIA_BUCKET).getPublicUrl(path);
    return data.publicUrl || dataUrl;
  } catch {
    return dataUrl;
  }
}
