import { NextRequest, NextResponse } from "next/server";
import { generateMockRows } from "@/lib/mock";
import { fetchPerpRowsFromCoinGlass } from "@/lib/providers/coinglass";
import type { PerpRow } from "@/lib/types";

export const runtime = "edge"; // fast

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const start = searchParams.get("start");
  const end = searchParams.get("end");
  const source = searchParams.get("source") || "mock"; // mock | coinglass

  if (!start || !end) {
    return NextResponse.json({ error: "Missing start or end" }, { status: 400 });
  }

  try {
    let rows: PerpRow[] = [];
    if (source === "coinglass") {
      rows = await fetchPerpRowsFromCoinGlass(start, end);
    } else {
      const diffDays = Math.max(1, Math.ceil((new Date(end).getTime() - new Date(start).getTime()) / 86400000) + 1);
      rows = generateMockRows(diffDays);
      const startDay = new Date(start).getTime();
      const endDay = new Date(end).getTime();
      rows = rows.filter(r => {
        const t = new Date(r.date).getTime();
        return t >= startDay && t <= endDay;
      });
    }

    return NextResponse.json(rows, { status: 200 });
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || "Failed" }, { status: 500 });
  }
}
