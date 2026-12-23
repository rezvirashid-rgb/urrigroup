export class ApiError extends Error {
  status: number;
  constructor(message: string, status = 0) { super(message); this.status = status; }
}

/** JSON request with a time limit. Error text never contains our key. */
export async function api<T = Record<string, unknown>>(method: string, url: string, headers: Record<string, string>, body?: unknown): Promise<T> {
  let res: Response;
  try {
    res = await fetch(url, { method, redirect: 'error', signal: AbortSignal.timeout(12000), headers: { accept: 'application/json', ...(body ? { 'content-type': 'application/json' } : {}), ...headers }, body: body ? JSON.stringify(body) : undefined });
  } catch (e) { throw new ApiError(`Could not reach ${new URL(url).host}: ${(e as Error).name}`); }
  const text = await res.text();
  let data: unknown = {}; try { data = text ? JSON.parse(text) : {}; } catch { /* not JSON */ }
  if (!res.ok) throw new ApiError(`HTTP ${res.status}: ${String((data as { message?: string }).message ?? text).slice(0, 300)}`, res.status);
  return data as T;
}
