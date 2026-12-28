import { readFileSync, readdirSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
import { afterAll, beforeAll, describe, expect, test } from 'vitest';

/** Runs the real migrations in an in-memory Postgres with a stand-in for Supabase Auth. */
const [ANN, BEN] = ['00000000-0000-0000-0000-00000000000a', '00000000-0000-0000-0000-00000000000b'];
const FOLDER = 'supabase/migrations';
let db: PGlite;

async function as<T>(user: string | null, sql: string, params: unknown[] = []): Promise<T[]> {
  await db.exec(`set role ${user ? 'authenticated' : 'anon'}; set test.uid = '${user ?? ''}'`);
  try { return (await db.query<T>(sql, params)).rows; } finally { await db.exec('reset role'); }
}
const book = (user: string, daily: number, monthly: number, reserve = 0.01) => db.query<{ booking: number; calls_left: number }>('select * from public.book_ai_call($1, $2, $3, $4)', [user, daily, monthly, reserve]).then(({ rows }) => rows);

beforeAll(async () => {
  db = new PGlite();
  await db.exec(`
    create role anon; create role authenticated; create role service_role bypassrls;
    create schema auth; grant usage on schema auth to anon, authenticated;
    create table auth.users (id uuid primary key);
    create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('test.uid', true), '')::uuid $$;
    insert into auth.users values ('${ANN}'), ('${BEN}');`);
  for (const file of readdirSync(FOLDER).sort()) await db.exec(readFileSync(`${FOLDER}/${file}`, 'utf8'));
}, 60_000);
afterAll(() => db.close());

describe('protection', () => {
  test('every table has row-level security and a policy', async () => {
    const { rows } = await db.query<{ relname: string }>(`select relname from pg_class c where relnamespace = 'public'::regnamespace and relkind = 'r'
      and (not relrowsecurity or not exists (select 1 from pg_policy where polrelid = c.oid))`);
    expect(rows).toEqual([]);
  });
  test('every entity of the specification exists', async () => {
    const { rows } = await db.query<{ relname: string }>(`select relname from pg_class where relnamespace = 'public'::regnamespace and relkind = 'r'`);
    const names = rows.map(({ relname }) => relname);
    for (const name of ['profiles', 'language_profiles', 'courses', 'course_levels', 'modules', 'lessons', 'vocabulary', 'vocabulary_translations', 'grammar', 'example_sentences', 'audio_assets', 'exercises', 'questions', 'answers',
      'learning_progress', 'skill_assessments', 'pronunciation_assessments', 'speaking_sessions', 'writing_submissions', 'ai_feedback', 'conversations', 'review_schedules', 'study_sessions', 'learning_goals', 'notifications', 'content_versions']) expect(names).toContain(name);
  });
  test('visitors who are not signed in can read nothing', async () => {
    await expect(as(null, 'select * from public.lessons')).rejects.toThrow(/permission denied/);
    await expect(as(null, 'select * from public.learner_states')).rejects.toThrow(/permission denied/);
  });
  test('learners read lessons but cannot change them', async () => {
    expect(await as(ANN, 'select * from public.lessons')).toEqual([]);
    await expect(as(ANN, `insert into public.content_versions (version, framework) values ('x', 'x')`)).rejects.toThrow(/permission denied/);
  });
  test('learners see only their own rows and cannot fill tables the app does not use', async () => {
    await db.exec(`insert into public.study_sessions (user_id, lang, skill, studied_on, seconds) values ('${ANN}', 'zh', 'listening', current_date, 60)`);
    expect(await as(ANN, 'select * from public.study_sessions')).toHaveLength(1);
    expect(await as(BEN, 'select * from public.study_sessions')).toEqual([]);
    await expect(as(BEN, `insert into public.study_sessions (user_id, lang, skill, studied_on, seconds) values ('${BEN}', 'zh', 'listening', current_date, 60)`)).rejects.toThrow(/permission denied/);
  });
  test('feedback cannot point at another learner’s conversation', async () => {
    const { rows: [talk] } = await db.query<{ id: string }>(`insert into public.conversations (user_id, mode) values ('${ANN}', 'zh') returning id`);
    await expect(db.query(`insert into public.ai_feedback (user_id, conversation_id, feedback) values ('${BEN}', '${talk!.id}', '{}')`)).rejects.toThrow(/foreign key/);
  });
});

describe('sync', () => {
  const save = (user: string | null, state: unknown, revision: number) => as<{ ok: boolean }>(user, 'select public.save_learner_state($1, $2) as ok', [JSON.stringify(state), revision]).then(([row]) => row!.ok);
  test('a second device with an old revision cannot overwrite', async () => {
    expect(await save(ANN, { n: 1 }, 0)).toBe(true);
    expect(await save(ANN, { n: 'other device' }, 0)).toBe(false);
    expect(await save(ANN, { n: 2 }, 1)).toBe(true);
    expect(await save(ANN, { n: 'stale' }, 1)).toBe(false);
    expect(await as(ANN, 'select state, revision from public.learner_states')).toEqual([{ state: { n: 2 }, revision: 2 }]);
  });
  test('the revision check cannot be bypassed, and visitors cannot save', async () => {
    await expect(as(ANN, `update public.learner_states set state = '{}'`)).rejects.toThrow(/permission denied/);
    await expect(save(null, {}, 0)).rejects.toThrow(/permission denied/);
  });
  test('deleting removes the learner’s own data only', async () => {
    await save(BEN, { ben: true }, 0);
    await as(ANN, 'select public.delete_my_data()');
    expect((await db.query(`select 1 from public.learner_states where user_id = '${ANN}' union all select 1 from public.conversations where user_id = '${ANN}'`)).rows).toEqual([]);
    expect(await as(BEN, 'select state from public.learner_states')).toEqual([{ state: { ben: true } }]);
  });
});

describe('AI limits', () => {
  test('stops at the daily number of calls, for each learner', async () => {
    expect((await book(ANN, 2, 5))[0]!.calls_left).toBe(1);
    expect((await book(ANN, 2, 5))[0]!.calls_left).toBe(0);
    expect(await book(ANN, 2, 5)).toEqual([]);
    expect(await book(BEN, 2, 5)).toHaveLength(1);
  });
  test('stops before the monthly budget is passed', async () => {
    expect(await book(BEN, 100, 0.03)).toEqual([]);
    expect(await book(BEN, 100, 0.04)).toHaveLength(1);
  });
  test('learners cannot book or change usage, but can read their own', async () => {
    await expect(as(ANN, `select * from public.book_ai_call('${ANN}', 999, 999, 0)`)).rejects.toThrow(/permission denied/);
    await expect(as(ANN, 'delete from public.ai_usage')).rejects.toThrow(/permission denied/);
    expect(await as(ANN, 'select * from public.ai_usage')).toHaveLength(2);
  });
  test('money already spent still counts after an account is deleted', async () => {
    const spent = () => db.query<{ usd: number }>('select sum(usd)::float as usd from public.ai_usage').then(({ rows }) => rows[0]!.usd);
    const before = await spent();
    await db.exec(`delete from auth.users where id = '${BEN}'`);
    expect(await spent()).toBe(before);
  });
});
