/** Offline storage in the browser. */
export const storage = {
  get: async (key: string): Promise<string | null> => localStorage.getItem(key),
  set: async (key: string, value: string): Promise<void> => localStorage.setItem(key, value),
  onOutsideChange(key: string, listener: (value: string) => void): () => void {
    const handle = (event: StorageEvent) => { if (event.key === key && event.newValue) listener(event.newValue); };
    window.addEventListener('storage', handle);
    return () => window.removeEventListener('storage', handle);
  },
};
