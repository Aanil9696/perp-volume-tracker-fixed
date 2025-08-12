export type VenueType = "CEX" | "DEX";

export interface PerpRow {
  date: string;            // YYYY-MM-DD
  venue: string;           // e.g., "Binance", "dYdX"
  type: VenueType;         // "CEX" | "DEX"
  volume_usd: number;      // daily notional in USD
}
