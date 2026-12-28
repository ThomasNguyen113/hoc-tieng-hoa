import { parseRequest } from './contract.ts';
import { MAX_OUTPUT_TOKENS, RefusedError, costOf, type Provider } from './provider.ts';

export interface TutorDeps {
  allowedOrigins: string[];
  model: string;
  provider: Provider;
  /** The signed-in learner behind a token, or null. */
  userOf: (token: string) => Promise<string | null>;
  /** Books the call; null when a limit is reached. */
  book: (userId: string, reserveUsd: number) => Promise<{ id: number; left: number } | null>;
  settle: (id: number, usage: { model: string; inputTokens: number; outputTokens: number; usd: number }) => Promise<void>;
  log: (message: string) => void;
}

const MAX_BODY = 60_000;
/** Above the longest prompt that LIMITS allow; held back before the real cost is known. */
const RESERVED_INPUT_TOKENS = 20_000;

function corsHeaders(origin: string | null, allowed: string[]): Record<string, string> {
  if (!origin || !allowed.includes(origin)) return { vary: 'Origin' };
  return { vary: 'Origin', 'access-control-allow-origin': origin, 'access-control-allow-headers': 'authorization, apikey, content-type, x-client-info', 'access-control-allow-methods': 'POST, OPTIONS' };
}

async function readBody(request: Request): Promise<unknown> {
  const body = await request.text();
  if (body.length > MAX_BODY) return null;
  try { return JSON.parse(body); } catch { return null; }
}

export async function handleTutor(request: Request, deps: TutorDeps): Promise<Response> {
  const headers = corsHeaders(request.headers.get('origin'), deps.allowedOrigins);
  const answer = (status: number, body: unknown) => Response.json(body, { status, headers });
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers });
  if (request.method !== 'POST') return answer(405, { error: 'method' });
  try {
    const token = request.headers.get('authorization')?.replace(/^Bearer\s+/i, '') ?? '';
    const userId = token ? await deps.userOf(token) : null;
    if (!userId) return answer(401, { error: 'sign-in' });
    const input = parseRequest(await readBody(request));
    if (!input) return answer(400, { error: 'request' });
    const booking = await deps.book(userId, costOf(deps.model, RESERVED_INPUT_TOKENS, MAX_OUTPUT_TOKENS));
    if (!booking) return answer(429, { error: 'limit' });
    const { reply, inputTokens, outputTokens } = await deps.provider(input).catch(async (error: unknown) => {
      // Only a clear refusal frees the money. After a timeout or a server fault the call may still have been charged.
      if (error instanceof RefusedError) await deps.settle(booking.id, { model: deps.model, inputTokens: 0, outputTokens: 0, usd: 0 });
      throw error;
    });
    const usd = costOf(deps.model, inputTokens, outputTokens);
    await deps.settle(booking.id, { model: deps.model, inputTokens, outputTokens, usd });
    if (!reply) return answer(502, { error: 'unavailable' });
    return answer(200, { reply, usage: { inputTokens, outputTokens, usd, left: booking.left } });
  } catch (error) {
    // The learner's words never go to the log.
    deps.log(`tutor failed: ${error instanceof Error ? error.message : 'unknown'}`);
    return answer(502, { error: 'unavailable' });
  }
}
