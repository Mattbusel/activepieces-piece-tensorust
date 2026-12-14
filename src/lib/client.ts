/** Plain-fetch transport for the Tensorust APIs. */

export type Product = 'feed' | 'prices' | 'uas' | 'sbom' | 'router';

export const BASE_URLS: Record<Product, string> = {
  feed: 'https://feed.tensorust.com',
  prices: 'https://prices.tensorust.com',
  uas: 'https://uas.tensorust.com',
  sbom: 'https://sbom.tensorust.com',
  router: 'https://router.tensorust.com',
};

/** Authenticated read-only endpoint per product, used to validate a key. */
export const KEY_CHECK_PATHS: Record<Product, string> = {
  feed: '/v1/watchlist',
  prices: '/v1/me',
  uas: '/api/v1/me',
  sbom: '/api/me',
  router: '/v1/usage',
};

export const CHECKOUT_URLS: Record<Product, string> = {
  feed: 'https://tensorust.com/restricted-parties?channel=activepieces',
  prices: 'https://prices.tensorust.com/checkout?plan=pro&interval=month&channel=activepieces',
  uas: 'https://uas.tensorust.com/api/checkout?plan=pro&channel=activepieces',
  sbom: 'https://sbom.tensorust.com/api/checkout?product=sbom&plan=pro&channel=activepieces',
  router: 'https://router.tensorust.com/api/checkout?plan=pro&channel=activepieces',
};

export class TensorustError extends Error {
  readonly status: number;
  readonly body: unknown;
  constructor(status: number, body: unknown) {
    const detail =
      body && typeof body === 'object' && typeof (body as { error?: unknown }).error === 'string'
        ? (body as { error: string }).error
        : body && typeof body === 'object' && typeof (body as { error?: { message?: unknown } }).error?.message === 'string'
          ? String((body as { error: { message: string } }).error.message)
          : typeof body === 'string' && body
          ? body.slice(0, 200)
          : `HTTP ${status}`;
    super(`Tensorust API ${status}: ${detail}`);
    this.name = 'TensorustError';
    this.status = status;
    this.body = body;
  }
}

export interface TensorustRequest {
  method: 'GET' | 'POST';
  path: string;
  query?: Record<string, string | number | boolean | undefined | null>;
  body?: unknown;
}

export async function tensorustRequest(
  product: Product,
  apiKey: string | undefined,
  req: TensorustRequest,
  fetchImpl: typeof fetch = fetch,
): Promise<unknown> {
  const url = new URL(BASE_URLS[product] + req.path);
  for (const [k, v] of Object.entries(req.query ?? {})) {
    if (v !== undefined && v !== null && v !== '') url.searchParams.set(k, String(v));
  }
  const headers: Record<string, string> = { accept: 'application/json' };
  if (apiKey) headers['authorization'] = `Bearer ${apiKey}`;
  let body: string | undefined;
  if (req.body !== undefined) {
    body = JSON.stringify(req.body);
    headers['content-type'] = 'application/json';
  }
  const res = await fetchImpl(url.toString(), { method: req.method, headers, body });
  const text = await res.text();
  let parsed: unknown = text;
  try {
    parsed = text ? JSON.parse(text) : null;
  } catch {
    parsed = text;
  }
  if (!res.ok) throw new TensorustError(res.status, parsed);
  return parsed;
}

/** Accepts a JSON string or an already-parsed value. */
export function asJson(value: unknown, field: string): unknown {
  if (typeof value !== 'string') return value;
  try {
    return JSON.parse(value);
  } catch {
    throw new Error(`${field} is not valid JSON`);
  }
}
