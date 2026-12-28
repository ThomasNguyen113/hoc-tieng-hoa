import Storage from 'expo-sqlite/kv-store';

/** Offline storage on phones (SQLite). */
export const storage = {
  get: (key: string): Promise<string | null> => Storage.getItem(key),
  set: (key: string, value: string): Promise<void> => Storage.setItem(key, value),
  /** Another window changed the data. Phones have only one window. */
  onOutsideChange: (_key: string, _listener: (value: string) => void): (() => void) => () => undefined,
};
