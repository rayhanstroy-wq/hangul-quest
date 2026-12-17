import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { configureFeedback } from '@/lib/feedback';
import { hydrate, initialProgress, type ProgressState } from '@/lib/progress';

const STORAGE_KEY = 'hangul-quest/progress/v1';

interface ProgressContextValue {
  ready: boolean;
  state: ProgressState;
  /** Applies a pure update and saves the result to the device. */
  update: (fn: (s: ProgressState) => ProgressState) => void;
  reset: () => Promise<void>;
}

const ProgressContext = createContext<ProgressContextValue | null>(null);

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<ProgressState>(() => initialProgress());
  const [ready, setReady] = useState(false);
  const loaded = useRef(false);

  // Load saved progress once on start.
  useEffect(() => {
    let cancelled = false;
    AsyncStorage.getItem(STORAGE_KEY)
      .then((json) => {
        if (cancelled) return;
        if (json) setState(hydrate(JSON.parse(json)));
      })
      .catch(() => {
        // Corrupt or unreadable data: start fresh rather than crash.
      })
      .finally(() => {
        if (cancelled) return;
        loaded.current = true;
        setReady(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Save after every change (only once the saved copy has been read).
  useEffect(() => {
    if (!loaded.current) return;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state)).catch(() => {});
  }, [state]);

  useEffect(() => {
    configureFeedback({ sound: state.settings.sound, haptics: state.settings.haptics });
  }, [state.settings.sound, state.settings.haptics]);

  const update = useCallback((fn: (s: ProgressState) => ProgressState) => setState((s) => fn(s)), []);

  const reset = useCallback(async () => {
    await AsyncStorage.removeItem(STORAGE_KEY);
    setState(initialProgress());
  }, []);

  const value = useMemo(() => ({ ready, state, update, reset }), [ready, state, update, reset]);
  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>;
}

export function useProgress(): ProgressContextValue {
  const ctx = useContext(ProgressContext);
  if (!ctx) throw new Error('useProgress must be used inside <ProgressProvider>');
  return ctx;
}
