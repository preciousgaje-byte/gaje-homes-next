import { getSession } from "./supabase-auth";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = () =>
  Boolean(SUPABASE_URL && SUPABASE_KEY);

async function supabaseFetch(
  path: string,
  options: RequestInit = {},
  timeoutMs = 6000
) {
  if (!SUPABASE_URL || !SUPABASE_KEY) {
    return { ok: false, data: null as unknown, error: "Supabase env vars missing" };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    // Use the signed-in customer's token when there is one, so rows are tied to them.
    const session = await getSession();
    const bearer = session?.access_token || SUPABASE_KEY;

    const res = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        apikey: SUPABASE_KEY,
        Authorization: `Bearer ${bearer}`,
        ...(options.headers || {}),
      },
      signal: controller.signal,
    });
    clearTimeout(timer);

    if (!res.ok) {
      const errText = await res.text();
      console.warn(`[Supabase] ${options.method || "GET"} ${path} failed:`, errText);
      return { ok: false, data: null as unknown, error: errText };
    }

    const text = await res.text();
    return { ok: true, data: text ? JSON.parse(text) : null };
  } catch (err) {
    clearTimeout(timer);
    return {
      ok: false,
      data: null as unknown,
      error: err instanceof Error ? err.message : "Network error",
    };
  }
}

export async function insertRow(table: string, row: Record<string, unknown>) {
  return supabaseFetch(table, {
    method: "POST",
    headers: { Prefer: "return=minimal" },
    body: JSON.stringify(row),
  });
}

export async function selectRows<T = Record<string, unknown>>(
  table: string,
  query = "select=*"
): Promise<T[] | null> {
  const res = await supabaseFetch(`${table}?${query}`);
  return res.ok && Array.isArray(res.data) ? (res.data as T[]) : null;
}

/** Insert, or update the row if the primary key already exists. */
export async function upsertRow(table: string, row: Record<string, unknown>) {
  return supabaseFetch(table, {
    method: "POST",
    headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
    body: JSON.stringify(row),
  });
}

/** Delete rows matching a PostgREST filter, e.g. "id=eq.abc". */
export async function deleteRows(table: string, filter: string) {
  return supabaseFetch(`${table}?${filter}`, {
    method: "DELETE",
    headers: { Prefer: "return=minimal" },
  });
}

/** Update rows matching a PostgREST filter. */
export async function updateRows(
  table: string,
  filter: string,
  patch: Record<string, unknown>
) {
  return supabaseFetch(`${table}?${filter}`, {
    method: "PATCH",
    headers: { Prefer: "return=minimal" },
    body: JSON.stringify(patch),
  });
}
