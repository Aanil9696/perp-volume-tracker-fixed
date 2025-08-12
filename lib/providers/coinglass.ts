import type { PerpRow } from "../types";

/**
 * CoinGlass provider adapter (template):
 * - Requires process.env.COINGLASS_API_KEY
 * - You must map their response to the PerpRow[] shape
 * - Endpoint & mapping depend on your plan; check their docs and adjust here
 */
export async function fetchPerpRowsFromCoinGlass(start: string, end: string): Promise<PerpRow[]> {
  const key = process.env.COINGLASS_API_KEY;
  if (!key) throw new Error("Missing COINGLASS_API_KEY");

  // Example template (replace with the real endpoint + mapping)
  // const url = `https://open-api.coinglass.com/public/v2/xxx?start=${start}&end=${end}`;
  // const res = await fetch(url, { headers: { 'coinglassSecret': key } });
  // if (!res.ok) throw new Error(`CoinGlass HTTP ${res.status}`);
  // const json = await res.json();
  // return transformCoinGlass(json);

  // Placeholder: return empty until you map the real fields
  return [];
}

// function transformCoinGlass(apiResponse: any): PerpRow[] {
//   // TODO: map API rows into { date, venue, type, volume_usd }
//   return [] as PerpRow[];
// }
