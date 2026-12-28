import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { AppState as DeviceState } from 'react-native';
import * as act from '../core/actions';
import { dayOf } from '../core/day';
import { mergeStates } from '../core/merge';
import { emptyState, fromLegacy, parseState, type AppState } from '../core/state';
import type { Bi, Lang, Skill } from '../core/types';
import { messageOf } from '../services/speech-types';
import { onActivity } from '../services/activity';
import { speak } from '../services/speech';
import { storage } from '../services/storage';

const KEY = 'learning-os:state';
const DAMAGED_KEY = 'learning-os:damaged';
const LEGACY_KEY = 'hoc-ngoai-ngu:progress';
const DEVICE_KEY = 'learning-os:device';

interface App {
  state: AppState;
  update: (change: (state: AppState) => AppState) => void;
  today: number;
  device: string;
  /** Text in the learner's explanation language. */
  t: (vi: string, en: string) => string;
  b: (text: Bi) => string;
  say: (text: string, lang?: Lang, speed?: AppState['settings']['speed']) => void;
  notice: Bi | null;
  notify: (message: Bi | null) => void;
  touch: () => void;
  lastTouch: { readonly current: number };
}

const Context = createContext<App | null>(null);

export function useApp(): App {
  const app = useContext(Context);
  if (!app) throw new Error('useApp needs the provider');
  return app;
}

async function load(): Promise<{ state: AppState; notice: Bi | null }> {
  const saved = await storage.get(KEY);
  if (saved) {
    try {
      return { state: parseState(saved), notice: null };
    } catch {
      await storage.set(DAMAGED_KEY, saved);
      return { state: emptyState(), notice: { vi: 'Dữ liệu cũ bị hỏng nên ứng dụng bắt đầu lại. Bản hỏng vẫn được giữ trên máy; bạn có thể nhập lại bản sao lưu trong Cài đặt.', en: 'Saved data was damaged, so the app started fresh. The damaged copy is kept; you can import a backup in Settings.' } };
    }
  }
  const legacy = await storage.get(LEGACY_KEY);
  if (!legacy) return { state: emptyState(), notice: null };
  try {
    return { state: fromLegacy(legacy, dayOf(new Date())), notice: { vi: 'Đã chuyển tiến độ từ phiên bản trước sang.', en: 'Progress from the previous version was carried over.' } };
  } catch {
    return { state: emptyState(), notice: null };
  }
}

async function deviceId(): Promise<string> {
  const fresh = Math.random().toString(36).slice(2, 10);
  try {
    const known = await storage.get(DEVICE_KEY);
    if (!known) await storage.set(DEVICE_KEY, fresh);
    return known ?? fresh;
  } catch {
    // The id only separates study time by device; a new one for this visit does no harm.
    return fresh;
  }
}

function readOutside(value: string): AppState | null {
  try { return parseState(value); } catch { return null; }
}

const SAVE_FAILED: Bi = { vi: 'Không lưu được tiến độ: bộ nhớ của trình duyệt đã đầy hoặc bị chặn.', en: 'Progress could not be saved: storage is full or blocked.' };
const LOAD_FAILED: Bi = { vi: 'Không đọc được tiến độ đã lưu. Dữ liệu cũ vẫn còn nguyên; những gì bạn học trong lần mở này sẽ không được lưu. Hãy tải lại trang.', en: 'Saved progress could not be read. It has not been changed, and nothing from this visit will be saved. Please reload.' };

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState | null>(null);
  const [device, setDevice] = useState('');
  const [notice, notify] = useState<Bi | null>(null);
  const [today, setToday] = useState(() => dayOf(new Date()));
  const lastTouch = useRef(Date.now());
  /** False when loading failed: an empty state must never be written over real progress. */
  const canSave = useRef(true);

  useEffect(() => {
    load().then(async (loaded) => {
      setDevice(await deviceId());
      setState(loaded.state);
      notify(loaded.notice);
    }).catch(() => { canSave.current = false; setState(emptyState()); notify(LOAD_FAILED); });
  }, []);

  useEffect(() => {
    if (state && canSave.current) storage.set(KEY, JSON.stringify(state)).catch(() => notify(SAVE_FAILED));
  }, [state]);

  useEffect(() => storage.onOutsideChange(KEY, (value) => {
    // Another window saved: join both instead of overwriting, and change nothing when it brings nothing new.
    const theirs = readOutside(value);
    if (!theirs) return;
    setState((mine) => {
      if (!mine) return mine;
      const joined = mergeStates(mine, theirs);
      return JSON.stringify(joined) === JSON.stringify(mine) ? mine : joined;
    });
  }), []);

  useEffect(() => {
    const refresh = () => setToday(dayOf(new Date()));
    const timer = setInterval(refresh, 60_000);
    const subscription = DeviceState.addEventListener('change', refresh);
    return () => { clearInterval(timer); subscription.remove(); };
  }, []);

  const update = useCallback((change: (current: AppState) => AppState) => setState((current) => (current ? change(current) : current)), []);
  const touch = useCallback(() => { lastTouch.current = Date.now(); }, []);
  useEffect(() => onActivity(touch), [touch]);
  const explain = state?.settings.explain ?? 'vi';
  const speed = state?.settings.speed ?? 'normal';

  // Kept in a ref so that `say` never changes: screens play audio when a question appears, not when progress is saved.
  const speedNow = useRef(speed);
  useEffect(() => { speedNow.current = speed; }, [speed]);
  const say = useCallback((text: string, lang: Lang = 'zh', at = speedNow.current) => {
    speak(text, lang, at).catch((error: unknown) => notify(messageOf(error)));
  }, []);

  const app = useMemo(() => state && ({
    state, update, today, device, notice, notify, touch, lastTouch,
    t: (vi: string, en: string) => (explain === 'vi' ? vi : en),
    b: (text: Bi) => text[explain],
    say,
  }), [state, update, today, device, notice, touch, explain, say]);

  return app ? <Context.Provider value={app}>{children}</Context.Provider> : null;
}

const TICK_SECONDS = 10;
const IDLE_MS = 90_000;

/** Counts study time only while the learner is active; an open but forgotten page adds nothing. */
export function useStudyTime(lang: Lang, skill: Skill): void {
  const { update, device, lastTouch } = useApp();
  useEffect(() => {
    let from = Date.now();
    const count = () => {
      const now = new Date();
      const seconds = Math.min(TICK_SECONDS, Math.round((now.getTime() - from) / 1000));
      from = now.getTime();
      if (seconds < 1 || DeviceState.currentState !== 'active' || from - lastTouch.current > IDLE_MS) return;
      update((state) => act.addStudyTime(state, { day: dayOf(now), at: now.getTime(), lang, skill, seconds, device }));
    };
    const timer = setInterval(count, TICK_SECONDS * 1000);
    // Moving on to the next step keeps the seconds since the last count.
    return () => { clearInterval(timer); count(); };
  }, [lang, skill, update, device, lastTouch]);
}

/** Saves the result of one exercise both as lesson progress and as a skill measurement. */
export function useRecord() {
  const { update } = useApp();
  return useCallback((entry: { id: string; step: string; lang: Lang; skill: Skill; score: number; selfRated?: boolean }) => {
    const now = new Date();
    const { id, step, lang, skill, score, selfRated } = entry;
    update((state) => {
      const saved = act.recordStep(state, id, step, { score, day: dayOf(now), ...(selfRated ? { selfRated } : {}) });
      return selfRated ? saved : act.recordScore(saved, { day: dayOf(now), at: now.getTime(), lang, skill, score, source: `${id}:${step}` });
    });
  }, [update]);
}
