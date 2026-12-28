import { createClient } from 'npm:@supabase/supabase-js@2';
import { anthropic } from '../_shared/provider.ts';
import { handleTutor } from '../_shared/tutor.ts';

const need = (name: string): string => {
  const value = Deno.env.get(name);
  if (!value) throw new Error(`${name} is not set`);
  return value;
};
const secretKey = () => (JSON.parse(need('SUPABASE_SECRET_KEYS')) as Record<string, string>).default!;

const providerName = Deno.env.get('AI_PROVIDER') ?? 'anthropic';
if (providerName !== 'anthropic') throw new Error(`AI_PROVIDER ${providerName} has no adapter`);
const model = Deno.env.get('AI_MODEL') ?? 'claude-haiku-5-5';
const dailyLimit = Number(Deno.env.get('AI_DAILY_LIMIT') ?? 60);
const monthlyUsd = Number(Deno.env.get('AI_MONTHLY_USD') ?? 5);
if (!(dailyLimit >= 0) || !(monthlyUsd >= 0)) throw new Error('AI limits must be numbers');
const admin = createClient(need('SUPABASE_URL'), secretKey(), { auth: { persistSession: false } });
// The project address is public, so being signed in is not enough: only listed learners may spend money.
const allowedUsers = need('ALLOWED_USER_IDS').split(',').map((id) => id.trim());
const provider = anthropic(need('AI_API_KEY'), model);

Deno.serve((request) => handleTutor(request, {
  allowedOrigins: need('ALLOWED_ORIGINS').split(',').map((origin) => origin.trim()),
  model, provider,
  userOf: async (token) => {
    const id = (await admin.auth.getUser(token)).data.user?.id;
    return id && allowedUsers.includes(id) ? id : null;
  },
  book: async (userId, reserveUsd) => {
    const { data, error } = await admin.rpc('book_ai_call', { for_user: userId, daily_limit: dailyLimit, monthly_usd: monthlyUsd, reserve_usd: reserveUsd });
    if (error) throw new Error(`booking: ${error.code}`);
    const row = data?.[0];
    return row ? { id: row.booking, left: row.calls_left } : null;
  },
  settle: async (id, usage) => {
    const { error } = await admin.from('ai_usage').update({ model: usage.model, input_tokens: usage.inputTokens, output_tokens: usage.outputTokens, usd: usage.usd }).eq('id', id);
    if (error) throw new Error(`usage: ${error.code}`);
  },
  log: (message) => console.error(message),
}));
