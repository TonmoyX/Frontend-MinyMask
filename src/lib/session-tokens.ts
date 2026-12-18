/**
 * Sign-in for browsers that refuse our cookie. The website and the API are on different sites (two *.onrender.com
 * addresses), so the cookie is a cross-site one: it needs CHIPS ("Partitioned"), which Safari only has in recent
 * versions. An older one drops it without a word: you log in, every request answers 401, and a reload signs you out.
 *
 * So right after logging in we check whether the cookie came back. If it did, nothing is kept here and everything
 * stays on the HttpOnly cookie. If not, this browser keeps the session itself, the way the mobile app does (the API
 * hands it over to "X-Client: mobile"). Scripts on the page could read that copy, which is why it's only the fallback.
 *
 * With the website and the API under one domain of our own (example.com + api.example.com) this can go.
 */
export interface Tokens { accessToken: string; refreshToken: string }

const KEY = "ds_session";
let memory: Tokens | null = null; // when storage is blocked: signed in until the tab closes
let lastSent: string | null = null;

/** Read every time: another tab may have renewed or ended the session. */
export function sessionTokens(): Tokens | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Tokens) : memory;
  } catch {
    return memory;
  }
}

export function saveTokens(t: Partial<Tokens> | null) {
  const next = t ? ({ ...sessionTokens(), ...t } as Tokens) : null;
  memory = null;
  try {
    if (next) localStorage.setItem(KEY, JSON.stringify(next));
    else localStorage.removeItem(KEY);
  } catch {
    memory = next;
  }
}

/** What to add to a request; nothing for browsers on the cookie. */
export function authHeaders(): Record<string, string> {
  const t = sessionTokens();
  if (!t) return {};
  lastSent = t.accessToken;
  return { Authorization: `Bearer ${t.accessToken}`, "X-Client": "mobile" };
}

/** Another tab renewed the session after our last request: use that instead of renewing again. */
export const renewedElsewhere = () => {
  const t = sessionTokens();
  return !!t && !!lastSent && t.accessToken !== lastSent && secondsLeft() > 30;
};

/** Seconds until the access token expires (it's in the token itself); 0 if unknown. */
export function secondsLeft(): number {
  try {
    const part = sessionTokens()!.accessToken.split(".")[1]!;
    const { exp } = JSON.parse(atob(part.replace(/-/g, "+").replace(/_/g, "/"))) as { exp?: number };
    return exp ? exp - Date.now() / 1000 : 0;
  } catch {
    return 0;
  }
}
