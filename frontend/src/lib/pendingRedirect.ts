const STORAGE_KEY = 'nisia_pending_redirect_v1';

export interface PendingRedirect {
  pathname: string;
  search?: string;
  state?: unknown;
}

export function savePendingRedirect(redirect: PendingRedirect) {
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(redirect));
  } catch {
   
  }
}

export function consumePendingRedirect(): PendingRedirect | null {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    sessionStorage.removeItem(STORAGE_KEY);
    if (!raw) return null;

    const parsed = JSON.parse(raw) as PendingRedirect;
    if (!parsed?.pathname || !parsed.pathname.startsWith('/')) return null;
    return parsed;
  } catch {
    return null;
  }
}