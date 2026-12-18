// Typed API client. Auth uses HttpOnly cookies (never readable by JS);
// expired access tokens are refreshed transparently, once, with single-flight.
// Browsers that refuse the cookie (older Safari) keep the session themselves: lib/session-tokens.
import { authHeaders, renewedElsewhere, saveTokens, secondsLeft, sessionTokens, type Tokens } from "./session-tokens";

export const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000").replace(/\/$/, "");

export class ApiError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
    public details?: unknown,
  ) {
    super(message);
  }
}

export const SUSPENDED_EVENT = "ds:suspended";
/** Fired when the API answers 503 MAINTENANCE — the settings provider flips the site into its maintenance screen. */
export const MAINTENANCE_EVENT = "ds:maintenance";

/**
 * "ok" = new access token issued · "invalid" = the session is really over (sign in again)
 * "unreachable" = server asleep / network down / 5xx — NOT a reason to sign the user out.
 */
type RefreshResult = "ok" | "invalid" | "unreachable";
let refreshing: Promise<RefreshResult> | null = null;

/** fetch with a time limit, so a stuck request (server waking up, database hiccup) can't spin forever. */
async function timedFetch(url: string, init: RequestInit = {}, ms = 20_000): Promise<Response> {
  const ctrl = new AbortController();
  const outer = init.signal;
  const onAbort = () => ctrl.abort();
  if (outer) { if (outer.aborted) ctrl.abort(); else outer.addEventListener("abort", onAbort); }
  const timer = setTimeout(() => ctrl.abort(), ms);
  try {
    return await fetch(url, { ...init, signal: ctrl.signal });
  } finally {
    clearTimeout(timer);
    outer?.removeEventListener("abort", onAbort);
  }
}

async function doRefresh(): Promise<RefreshResult> {
  if (renewedElsewhere()) return "ok";
  const own = sessionTokens();
  try {
    const r = await timedFetch(`${API_URL}/api/v1/auth/refresh`, {
      method: "POST",
      credentials: "include",
      ...(own ? { headers: { "Content-Type": "application/json", "X-Client": "mobile" }, body: JSON.stringify({ refreshToken: own.refreshToken }) } : null),
    });
    const data = await r.json().catch(() => null);
    if (r.ok) {
      if (own && data?.tokens) saveTokens(data.tokens);
      return "ok";
    }
    // Only our API's own "session over" answer signs out — not a proxy / edge error page that happens to be 401/403
    if (r.status !== 401 || !data?.error) return "unreachable";
    if (own) saveTokens(null);
    return "invalid";
  } catch {
    return "unreachable";
  }
}

async function refreshSession(): Promise<RefreshResult> {
  // Several open tabs refresh one after another (Web Locks), each with the newest cookie — never two at once with
  // the same refresh token
  refreshing ??= (typeof navigator !== "undefined" && navigator.locks
    ? navigator.locks.request("ds-auth-refresh", () => doRefresh()).then((r) => r)
    : doRefresh()
  ).finally(() => setTimeout(() => (refreshing = null), 0));
  return refreshing as Promise<RefreshResult>;
}

// Auth endpoints answer 401 for wrong passwords etc. — never try to refresh on those.
const NO_REFRESH = ["/auth/login", "/auth/refresh", "/auth/logout", "/auth/signup", "/auth/login/mfa"];

const SIGNS_IN = ["/auth/login", "/auth/login/mfa", "/auth/signup"];

/** Just signed in: did this browser keep the cookie? Only if not, hold on to the session here. */
async function keepSession(tokens: Tokens) {
  saveTokens(null); // an earlier account's
  for (let i = 0; i < 2; i++) {
    try {
      const r = await timedFetch(`${API_URL}/api/v1/auth/me`, { credentials: "include" }, 10_000);
      if (r.status === 401) saveTokens(tokens);
      return;
    } catch { /* connection dropped: once more */ }
  }
}

/** For the live connection: the session this browser keeps itself, renewed if it's about to expire. Null: on the cookie. */
export async function ownAccessToken(): Promise<string | null> {
  if (!sessionTokens()) return null;
  if (secondsLeft() < 60) await refreshSession();
  return sessionTokens()?.accessToken ?? null;
}

type Opts = Omit<RequestInit, "body"> & { body?: unknown; retry?: boolean };

export async function api<T = unknown>(path: string, opts: Opts = {}): Promise<T> {
  const { body, retry = true, headers, ...rest } = opts;
  const method = (rest.method ?? "GET").toUpperCase();
  const signsIn = SIGNS_IN.includes(path);
  let payload = body;
  if (path === "/auth/logout") {
    // Without the cookie the server can't tell which session to end
    const own = sessionTokens();
    if (own) payload = { refreshToken: own.refreshToken };
    saveTokens(null);
  }
  let res: Response;
  try {
    res = await timedFetch(`${API_URL}/api/v1${path}`, {
    ...rest,
    credentials: "include",
    // A Blob (e.g. an ID photo) goes as the raw body with its own type; anything else is JSON.
    headers: {
      ...(payload instanceof Blob ? { "Content-Type": payload.type || "application/octet-stream" } : payload !== undefined ? { "Content-Type": "application/json" } : {}),
      ...(signsIn ? { "X-Client": "mobile" } : authHeaders()),
      ...headers,
    },
    body: payload instanceof Blob ? payload : payload !== undefined ? JSON.stringify(payload) : undefined,
    }, body instanceof Blob ? 120_000 : method === "GET" ? 20_000 : 45_000);
  } catch (e) {
    if (rest.signal?.aborted) throw e; // cancelled by the caller
    throw new ApiError(0, "NETWORK", "Can't reach MinyMask right now — check your connection and try again");
  }

  // Expired or missing access token: refresh once and retry. The access cookie is deleted by the browser when it
  // expires (15 min), so a request can arrive with no token at all and get a plain 401 — refresh on ANY 401, not
  // only TOKEN_EXPIRED. Only a refresh that says "invalid" ends the session; an unreachable server doesn't.
  if (retry && !NO_REFRESH.includes(path) && (res.headers.get("x-auth-expired") === "1" || res.status === 401)) {
    const r = await refreshSession();
    if (r === "ok") return api<T>(path, { ...opts, retry: false });
    if (r === "unreachable") throw new ApiError(503, "SERVER_UNREACHABLE", "Can't reach the server right now — try again in a moment");
  }

  if (!res.ok) {
    const data = await res.json().catch(() => null);
    // Account suspended (possibly while browsing): the app swaps every page for the suspension screen
    if (res.status === 403 && data?.error?.code === "BANNED" && typeof window !== "undefined") {
      window.dispatchEvent(new Event(SUSPENDED_EVENT));
    }
    if (res.status === 503 && data?.error?.code === "MAINTENANCE" && typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent(MAINTENANCE_EVENT, { detail: data.error.message }));
    }
    throw new ApiError(
      res.status,
      data?.error?.code ?? "HTTP_ERROR",
      data?.error?.message ?? `Request failed (${res.status})`,
      data?.error?.details,
    );
  }
  if (res.status === 204) return undefined as T;
  const data = await res.json();
  if (signsIn && data?.tokens) {
    const { tokens, ...answer } = data as { tokens: Tokens };
    await keepSession(tokens);
    return answer as T;
  }
  return data as T;
}

export const get = <T>(path: string) => api<T>(path);
export const post = <T>(path: string, body?: unknown) => api<T>(path, { method: "POST", body: body ?? {} });
export const put = <T>(path: string, body?: unknown) => api<T>(path, { method: "PUT", body: body ?? {} });
export const patch = <T>(path: string, body?: unknown) => api<T>(path, { method: "PATCH", body: body ?? {} });
export const del = <T>(path: string, body?: unknown) => api<T>(path, { method: "DELETE", body });

/**
 * POST that returns the raw Response for reading a stream (e.g. the AI assistant's server-sent events). Same
 * cookie auth and one refresh-and-retry as `api`; errors are thrown as ApiError like everywhere else.
 */
export async function postStream(path: string, body: unknown, signal?: AbortSignal, retry = true): Promise<Response> {
  let res: Response;
  try {
    res = await fetch(`${API_URL}/api/v1${path}`, {
      method: "POST", credentials: "include", signal,
      headers: { "Content-Type": "application/json", Accept: "text/event-stream", ...authHeaders() },
      body: JSON.stringify(body),
    });
  } catch (e) {
    if (signal?.aborted) throw e;
    throw new ApiError(0, "NETWORK", "Can't reach MinyMask right now — check your connection and try again");
  }
  if (retry && (res.headers.get("x-auth-expired") === "1" || res.status === 401)) {
    const r = await refreshSession();
    if (r === "ok") return postStream(path, body, signal, false);
  }
  if (!res.ok) {
    const data = await res.json().catch(() => null);
    throw new ApiError(res.status, data?.error?.code ?? "HTTP_ERROR", data?.error?.message ?? `Request failed (${res.status})`);
  }
  return res;
}

/** Keeps the session warm so access tokens rarely expire mid-use. */
export async function refreshNow() {
  return (await refreshSession()) === "ok";
}

export function errorMessage(err: unknown): string {
  if (err instanceof ApiError) return err.message;
  if (err instanceof Error) return err.message;
  return "Something went wrong";
}
