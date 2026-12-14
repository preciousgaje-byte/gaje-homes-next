import { SUPABASE_SESSION_KEY } from "./storage-keys";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export interface SupabaseSession {
  access_token: string;
  refresh_token: string;
  expires_at: number; // unix seconds
  user: {
    id: string;
    email: string;
    full_name: string;
    phone: string;
  };
}

export type AuthResult =
  | { ok: true; session: SupabaseSession }
  | { ok: true; session: null; needsConfirmation: true }
  | { ok: false; error: string };

const authConfigured = () => Boolean(SUPABASE_URL && SUPABASE_KEY);

async function authFetch(path: string, body?: unknown, token?: string) {
  const res = await fetch(`${SUPABASE_URL}/auth/v1/${path}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      apikey: SUPABASE_KEY as string,
      Authorization: `Bearer ${token || SUPABASE_KEY}`,
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await res.text();
  let data: Record<string, any> = {};
  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    data = {};
  }
  return { ok: res.ok, data };
}

function friendlyError(data: Record<string, any>): string {
  const msg: string =
    data.msg || data.error_description || data.message || data.error || "";
  const code: string = data.error_code || "";
  if (code === "invalid_credentials" || /invalid login/i.test(msg))
    return "Incorrect email or password.";
  if (code === "email_not_confirmed" || /not confirmed/i.test(msg))
    return "Please confirm your email first. Check your inbox for the link.";
  if (code === "user_already_exists" || /already registered/i.test(msg))
    return "An account with this email already exists. Try signing in.";
  if (code === "weak_password" || /password/i.test(msg))
    return msg || "Password is too weak.";
  if (code === "over_email_send_rate_limit" || /rate limit/i.test(msg))
    return "Too many attempts. Please wait a minute and try again.";
  return msg || "Something went wrong. Please try again.";
}

function toSession(data: Record<string, any>): SupabaseSession {
  const meta = data.user?.user_metadata || {};
  return {
    access_token: data.access_token,
    refresh_token: data.refresh_token,
    expires_at:
      data.expires_at || Math.floor(Date.now() / 1000) + (data.expires_in || 3600),
    user: {
      id: data.user.id,
      email: data.user.email,
      full_name: meta.full_name || "",
      phone: meta.phone || "",
    },
  };
}

export function saveSession(session: SupabaseSession | null) {
  try {
    if (session) localStorage.setItem(SUPABASE_SESSION_KEY, JSON.stringify(session));
    else localStorage.removeItem(SUPABASE_SESSION_KEY);
  } catch {
    // ignore storage errors
  }
}

export function readStoredSession(): SupabaseSession | null {
  try {
    const raw = localStorage.getItem(SUPABASE_SESSION_KEY);
    return raw ? (JSON.parse(raw) as SupabaseSession) : null;
  } catch {
    return null;
  }
}

/** Returns a valid session (refreshing it if it is about to expire), or null. */
export async function getSession(): Promise<SupabaseSession | null> {
  if (typeof window === "undefined" || !authConfigured()) return null;
  const stored = readStoredSession();
  if (!stored) return null;
  const now = Math.floor(Date.now() / 1000);
  if (stored.expires_at - 60 > now) return stored;

  const r = await authFetch("token?grant_type=refresh_token", {
    refresh_token: stored.refresh_token,
  });
  if (!r.ok || !r.data.access_token) {
    saveSession(null);
    return null;
  }
  const fresh = toSession(r.data);
  saveSession(fresh);
  return fresh;
}

export async function signUpWithEmail(input: {
  email: string;
  password: string;
  fullName: string;
  phone: string;
}): Promise<AuthResult> {
  if (!authConfigured()) return { ok: false, error: "Supabase is not configured." };
  const r = await authFetch("signup", {
    email: input.email,
    password: input.password,
    data: { full_name: input.fullName, phone: input.phone },
  });
  if (!r.ok) return { ok: false, error: friendlyError(r.data) };
  if (r.data.access_token) {
    const session = toSession(r.data);
    saveSession(session);
    return { ok: true, session };
  }
  // Email confirmation is turned on in Supabase: account created, no session yet.
  return { ok: true, session: null, needsConfirmation: true };
}

export async function signInWithEmail(
  email: string,
  password: string
): Promise<AuthResult> {
  if (!authConfigured()) return { ok: false, error: "Supabase is not configured." };
  const r = await authFetch("token?grant_type=password", { email, password });
  if (!r.ok || !r.data.access_token) return { ok: false, error: friendlyError(r.data) };
  const session = toSession(r.data);
  saveSession(session);
  return { ok: true, session };
}

export async function sendPasswordReset(email: string) {
  if (!authConfigured()) return { ok: false as const, error: "Supabase is not configured." };
  const r = await authFetch("recover", {
    email,
    ...(typeof window !== "undefined" ? { redirect_to: window.location.origin } : {}),
  });
  return r.ok
    ? { ok: true as const }
    : { ok: false as const, error: friendlyError(r.data) };
}

export async function signOutSupabase() {
  const stored = readStoredSession();
  saveSession(null);
  if (stored && authConfigured()) {
    try {
      await authFetch("logout", undefined, stored.access_token);
    } catch {
      // already signed out locally
    }
  }
}
