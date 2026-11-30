'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

type ToastState = { msg: string; type: 'success' | 'error'; show: boolean };

/** Replaces the per-page showToast() helpers. Render `toastEl` once in the page. */
export function useToast() {
  const [state, setState] = useState<ToastState>({ msg: '', type: 'success', show: false });
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = useCallback((msg: string, type: 'success' | 'error' = 'success') => {
    if (timer.current) clearTimeout(timer.current);
    setState({ msg, type, show: true });
    timer.current = setTimeout(() => setState((s) => ({ ...s, show: false })), 3000);
  }, []);

  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  const toastEl = (
    <div
      className={`toast${state.show ? ' show' : ''}`}
      style={{ backgroundColor: state.type === 'error' ? '#e74c3c' : '#1E293B' }}
    >
      {state.msg}
    </div>
  );

  return { showToast, toastEl };
}
