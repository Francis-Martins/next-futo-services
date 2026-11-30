// Client only. Replaces getToken / saveAuth / getUser / logout from js/api.js
'use client';

import { useMemo, useSyncExternalStore } from 'react';
import type { User } from './types';

const AUTH_EVENT = 'futo-auth-change';

export const getToken = () =>
  typeof window === 'undefined' ? null : localStorage.getItem('token');

export function saveAuth(token: string, user: User) {
  localStorage.setItem('token', token);
  localStorage.setItem('user', JSON.stringify(user));
  window.dispatchEvent(new Event(AUTH_EVENT));
}

export function updateStoredUser(patch: Partial<User>) {
  const raw = localStorage.getItem('user');
  if (!raw) return;
  localStorage.setItem('user', JSON.stringify({ ...JSON.parse(raw), ...patch }));
  window.dispatchEvent(new Event(AUTH_EVENT));
}

export function clearAuth() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  window.dispatchEvent(new Event(AUTH_EVENT));
}

function subscribe(onChange: () => void) {
  window.addEventListener('storage', onChange);
  window.addEventListener(AUTH_EVENT, onChange);
  return () => {
    window.removeEventListener('storage', onChange);
    window.removeEventListener(AUTH_EVENT, onChange);
  };
}

/** `ready` is false on the server and first paint, so pages can wait before redirecting. */
export function useUser() {
  const raw = useSyncExternalStore(subscribe, () => localStorage.getItem('user'), () => null);
  const ready = useSyncExternalStore(() => () => {}, () => true, () => false);
  const user = useMemo<User | null>(() => {
    try { return raw ? (JSON.parse(raw) as User) : null; } catch { return null; }
  }, [raw]);
  return { user, ready };
}
