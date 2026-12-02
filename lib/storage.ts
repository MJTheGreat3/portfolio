// localStorage can throw (private mode, blocked site data); the site must work without it.
export function safeGet(k: string): string | null {
  try {
    return localStorage.getItem(k);
  } catch {
    return null;
  }
}

export function safeSet(k: string, v: string): void {
  try {
    localStorage.setItem(k, v);
  } catch {
    /* storage unavailable: the choice is simply not remembered */
  }
}
