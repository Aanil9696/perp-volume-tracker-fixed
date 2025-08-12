import Papa from "papaparse";
import type { PerpRow } from "./types";

export async function parsePerpCSV(file: File): Promise<PerpRow[]> {
  return new Promise((resolve, reject) => {
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        try {
          const rows: PerpRow[] = (results.data as any[]).map((r, i) => {
            const date = String(r.date || r.Date).slice(0, 10);
            const venue = String(r.venue || r.Venue || "").trim();
            const type = String(r.type || r.Type || "").toUpperCase() as "CEX" | "DEX";
            const volume = Number(r.volume_usd || r.Volume || r.volume || 0);
            if (!date || !venue || !["CEX", "DEX"].includes(type) || !isFinite(volume)) {
              throw new Error(`Bad row at line ${i + 2}`);
            }
            return { date, venue, type, volume_usd: volume };
          });
          resolve(rows);
        } catch (e) {
          reject(e);
        }
      },
      error: reject,
    });
  });
}

export function toCSV(rows: any[]): string {
  if (!rows.length) return "";
  const header = Object.keys(rows[0]).join(",");
  const body = rows
    .map((r) => Object.values(r).map((v) => (typeof v === "string" ? `"${(v as string).replaceAll('"','\\"')}"` : v)).join(","))
    .join("\n");
  return `${header}\n${body}`;
}
