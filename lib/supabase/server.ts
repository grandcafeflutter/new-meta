const required = (name: string) => {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is not configured.`);
  return value;
};

export async function supabaseRest(
  table: string,
  init: RequestInit = {},
  query = "",
) {
  const url = required("NEXT_PUBLIC_SUPABASE_URL").replace(/\/$/, "");
  const keys = [process.env.SUPABASE_SECRET_KEY, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY].filter(Boolean) as string[];
  let lastError = "Supabase request failed.";
  for (const key of keys) {
    const headers = new Headers(init.headers);
    headers.set("apikey", key);
    headers.set("Authorization", `Bearer ${key}`);
    headers.set("Accept", "application/json");
    if (init.body) headers.set("Content-Type", "application/json");
    const response = await fetch(`${url}/rest/v1/${table}${query}`, { ...init, headers, cache: "no-store" });
    const body = await response.text();
    let data: unknown = null;
    try { data = body ? JSON.parse(body) : null; } catch { data = body; }
    if (response.ok) return data;
    lastError = typeof data === "object" && data && "message" in data ? String(data.message) : `Supabase request failed (${response.status}).`;
    if (response.status !== 401) break;
  }
  throw new Error(lastError);
}
