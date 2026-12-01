/** Petit client fetch pour l'espace admin : renvoie les données ou lève une erreur lisible. */
export async function api<T = unknown>(url: string, method = "GET", body?: unknown): Promise<T> {
  const res = await fetch(url, {
    method,
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const detail = Array.isArray(data.details) && data.details[0]?.message ? ` (${data.details[0].message})` : "";
    throw new Error((data.error ?? "Erreur") + detail);
  }
  return data as T;
}
