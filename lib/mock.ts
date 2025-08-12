import type { PerpRow } from "./types";

export function generateMockRows(days = 30): PerpRow[] {
  const venues = [
    { name: "Binance", type: "CEX" as const },
    { name: "OKX", type: "CEX" as const },
    { name: "Bybit", type: "CEX" as const },
    { name: "Bitget", type: "CEX" as const },
    { name: "Deribit", type: "CEX" as const },
    { name: "Hyperliquid", type: "DEX" as const },
    { name: "dYdX", type: "DEX" as const },
    { name: "GMX", type: "DEX" as const },
    { name: "Aevo", type: "DEX" as const },
  ];
  const today = new Date();
  const rows: PerpRow[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const date = d.toISOString().slice(0, 10);
    venues.forEach((v, idx) => {
      const base = v.type === "CEX" ? 10e9 : 2.5e9;
      const wave = 1 + 0.2 * Math.sin((i + idx) * 0.7) + 0.1 * Math.cos((i - idx) * 0.3);
      const noise = 0.8 + Math.random() * 0.4;
      rows.push({ date, venue: v.name, type: v.type, volume_usd: Math.max(0, base * wave * noise) });
    });
  }
  return rows;
}
