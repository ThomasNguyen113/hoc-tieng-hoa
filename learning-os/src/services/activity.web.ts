const EVENTS = ['keydown', 'pointerdown', 'wheel'] as const;

/** Typing and scrolling count as studying too. */
export function onActivity(listener: () => void): () => void {
  EVENTS.forEach((name) => window.addEventListener(name, listener, { passive: true }));
  return () => EVENTS.forEach((name) => window.removeEventListener(name, listener));
}
