const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = () =>
  Boolean(SUPABASE_URL && SUPABASE_KEY);

async function supabaseFetch(
  path: string,
  options: RequestInit = {},
  timeoutMs = 3000
) {
  if (!SUPABASE_URL || !SUPABASE_KEY) {
    return { ok: false, data: null as unknown, error: "Supabase env vars missing" };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        apikey: SUPABASE_KEY,
        Authorization: `Bearer ${SUPABASE_KEY}`,
        ...(options.headers || {}),
      },
      signal: controller.signal,
    });
    clearTimeout(timer);

    if (!res.ok) {
      return { ok: false, data: null as unknown, error: await res.text() };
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
