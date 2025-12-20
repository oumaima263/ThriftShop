import type { PromoCode, Merchant } from '@dealdrop/shared';

const API_BASE = process.env.EXPO_PUBLIC_API_URL || '';

export interface CodesResponse {
  codes: Array<PromoCode & { merchant: Merchant }>;
  total?: number;
}

function assertApiBase() {
  if (!API_BASE) {
    throw new Error('EXPO_PUBLIC_API_URL is not set');
  }
}

export async function fetchFeaturedCodes({
  limit = 10,
  sortBy = 'quality',
}: {
  limit?: number;
  sortBy?: string;
} = {}): Promise<CodesResponse> {
  assertApiBase();
  const url = `${API_BASE}/api/codes?limit=${limit}&sortBy=${encodeURIComponent(sortBy)}`;
  const res = await fetch(url, {
    headers: { Accept: 'application/json' },
  });
  if (!res.ok) {
    throw new Error(`Failed to fetch codes (${res.status})`);
  }
  const json = await res.json();
  return json?.data ?? { codes: [], total: 0 };
}






















