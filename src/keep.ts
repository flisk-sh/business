// Work that goes on while a person moves between screens: a running check, a plan being written. A screen that opens later joins it.
import { useSyncExternalStore } from 'react';

export function keep<T>(empty: T) {
  const all = new Map<string, T>();
  const listeners = new Set<() => void>();
  const get = (key: string) => all.get(key) ?? empty;
  const listen = (tell: () => void) => { listeners.add(tell); return () => { listeners.delete(tell); }; };
  return {
    get,
    set(key: string, to: T) { all.set(key, to); listeners.forEach((tell) => tell()); },
    use: (key: string) => { const now = () => get(key); return useSyncExternalStore(listen, now, now); },
  };
}
