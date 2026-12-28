import type { SupabaseClient } from '@supabase/supabase-js';
import { mergeStates } from '../core/merge';
import { parseState, type AppState } from '../core/state';
import { parseReply, type TutorReply, type TutorRequest, type TutorUsage } from '../../supabase/functions/_shared/contract';
import { storage } from './storage';

/** Both values are public by design (the database is protected by row-level security). Secrets live only on the server. */
const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const key = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

export const isCloudReady = Boolean(url && key);
/** The tutor also needs its server function and a paid AI key, so it is switched on separately. */
export const isTutorReady = isCloudReady && process.env.EXPO_PUBLIC_TUTOR === 'on';
let client: Promise<SupabaseClient> | null = null;

/** The library is loaded only when the cloud is configured and used, which keeps the first page light. */
function need(): Promise<SupabaseClient> {
  if (!url || !key) return Promise.reject(new Error('not-configured'));
  client ??= import('@supabase/supabase-js').then(({ createClient }) => createClient(url, key, {
    auth: {
      persistSession: true, autoRefreshToken: true, detectSessionInUrl: false,
      storage: { getItem: storage.get, setItem: storage.set, removeItem: (name: string) => storage.set(name, '') },
    },
  }));
  return client;
}

/** Accounts are created by the owner in the Supabase dashboard; the app cannot create one. */
export async function signIn(email: string, password: string): Promise<void> {
  const { error } = await (await need()).auth.signInWithPassword({ email, password });
  if (error) throw error.code === 'invalid_credentials' ? new Error('wrong-password') : error;
}
export const signOut = async (): Promise<void> => { await (await need()).auth.signOut(); };
export async function currentUser(): Promise<{ id: string; email: string } | null> {
  if (!isCloudReady) return null;
  const { data } = await (await need()).auth.getSession();
  const user = data.session?.user;
  return user ? { id: user.id, email: user.email ?? '' } : null;
}

const SYNC_ATTEMPTS = 3;
/** Whose progress this device holds; set at the first sync. */
const OWNER_KEY = 'learning-os:owner';

/** Joins this device with the cloud copy. The revision number stops two devices from overwriting each other. */
export async function syncState(mine: AppState): Promise<AppState> {
  const cloud = await need();
  const user = await currentUser();
  if (!user) throw new Error('sign-in');
  const owner = await storage.get(OWNER_KEY);
  // On a shared device, one learner's progress must not flow into another learner's account.
  if (owner && owner !== user.id) throw new Error('other-account');
  for (let attempt = 0; attempt < SYNC_ATTEMPTS; attempt += 1) {
    const { data, error } = await cloud.from('learner_states').select('state, revision').maybeSingle();
    if (error) throw error;
    const joined = data ? mergeStates(mine, parseState(JSON.stringify(data.state))) : mine;
    const saved = await cloud.rpc('save_learner_state', { new_state: joined, expected_revision: data?.revision ?? 0 });
    if (saved.error) throw saved.error;
    if (saved.data === true) { await storage.set(OWNER_KEY, user.id); return joined; }
  }
  throw new Error('sync-conflict');
}

export async function deleteCloudData(): Promise<void> {
  const { error } = await (await need()).rpc('delete_my_data');
  if (error) throw error;
}

export async function askTutor(request: TutorRequest): Promise<{ reply: TutorReply; usage: TutorUsage }> {
  const { data, error } = await (await need()).functions.invoke('tutor', { body: request });
  if (error) {
    const status = (error as { context?: { status?: number } }).context?.status;
    throw new Error(status === 429 ? 'limit' : status === 401 ? 'sign-in' : 'unavailable');
  }
  const reply = parseReply((data as { reply?: unknown }).reply);
  if (!reply) throw new Error('unavailable');
  return { reply, usage: (data as { usage: TutorUsage }).usage };
}
