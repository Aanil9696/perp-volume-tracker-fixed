"use client";
import React, { useEffect, useMemo, useState } from "react";
import { Download, RefreshCw, BarChart3, Settings2, Filter } from "lucide-react";
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend, CartesianGrid,
} from "recharts";
import { parsePerpCSV, toCSV } from "@/lib/csv";
import type { PerpRow } from "@/lib/types";

const PALETTE = [
  "#4e79a7", "#f28e2b", "#e15759", "#76b7b2", "#59a14f", "#edc948",
  "#b07aa1", "#ff9da7", "#9c755f", "#bab0ab", "#2f4b7c", "#ffa600"
];

function formatUSD(n: number): string {
  if (n >= 1e12) return `$${(n / 1e12).toFixed(2)}T`;
  if (n >= 1e9) return `$${(n / 1e9).toFixed(2)}B`;
  if (n >= 1e6) return `$${(n / 1e6).toFixed(2)}M`;
  if (n >= 1e3) return `$${(n / 1e3).toFixed(2)}K`;
  return `$${n.toFixed(0)}`;
}

export default function PerpVolumesDashboard() {
  const [source, setSource] = useState<"mock" | "coinglass">("mock");
  const [start, setStart] = useState<string>(() => {
    const d = new Date();
    d.setDate(d.getDate() - 29);
    return d.toISOString().slice(0, 10);
  });
  const [end, setEnd] = useState<string>(() => new Date().toISOString().slice(0, 10));
  const [includeCEX, setIncludeCEX] = useState(true);
  const [includeDEX, setIncludeDEX] = useState(true);
  const [topN, setTopN] = useState(10);
  const [filterText, setFilterText] = useState("");
  const [loading, setLoading] = useState(false);
  const [rows, setRows] = useState<PerpRow[]>([]);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const url = `/api/perp-volumes?start=${start}&end=${end}&source=${source}`;
      const res = await fetch(url);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      setRows(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, [source]);

  const onApplyRange = () => fetchData();

  const setQuickRange = (days: number) => {
    const e = new Date();
    const s = new Date();
    s.setDate(s.getDate() - (days - 1));
    setStart(s.toISOString().slice(0, 10));
    setEnd(e.toISOString().slice(0, 10));
  };

  const onUploadCSV: React.ChangeEventHandler<HTMLInputElement> = async (ev) => {
    const file = ev.target.files?.[0];
    if (!file) return;
    try {
      const parsed = await parsePerpCSV(file);
      setRows(parsed);
      setUploadError(null);
      setSource("mock");
    } catch (e: any) {
      setUploadError(e?.message || "Failed to parse CSV");
    }
  };

  const filteredRows = useMemo(() => rows.filter(r => {
    if (!includeCEX && r.type === "CEX") return false;
    if (!includeDEX && r.type === "DEX") return false;
    if (filterText && !r.venue.toLowerCase().includes(filterText.toLowerCase())) return false;
    return true;
  }), [rows, includeCEX, includeDEX, filterText]);

  const byDay = useMemo(() => {
    const m = new Map<string, Record<string, number>>();
    for (const r of filteredRows) {
      const key = r.date;
      if (!m.has(key)) m.set(key, {});
      m.get(key)![r.venue] = (m.get(key)![r.venue] || 0) + r.volume_usd;
    }
    return m;
  }, [filteredRows]);

  const topVenues = useMemo(() => {
    const totals: Record<string, number> = {};
    for (const r of filteredRows) totals[r.venue] = (totals[r.venue] || 0) + r.volume_usd;
    return Object.entries(totals)
      .sort((a, b) => b[1] - a[1])
      .slice(0, topN)
      .map(([v]) => v);
  }, [filteredRows, topN]);

  const chartData = useMemo(() => {
    const dates = Array.from(byDay.keys()).sort();
    return dates.map(date => {
      const rec: any = { date };
      const dayMap = byDay.get(date)!;
      let others = 0;
      for (const [venue, vol] of Object.entries(dayMap)) {
        if (topVenues.includes(venue)) rec[venue] = vol; else others += vol;
      }
      if (others > 0) rec["Others"] = others;
      return rec;
    });
  }, [byDay, topVenues]);

  const seriesKeys = useMemo(() => {
    const keys = new Set<string>();
    chartData.forEach(row => Object.keys(row).forEach(k => { if (k !== "date") keys.add(k); }));
    return Array.from(keys);
  }, [chartData]);

  const totalPerDay = useMemo(() => chartData.map(r => ({ date: (r as any).date, total: Object.keys(r).filter(k => k !== "date").reduce((s, k) => s + (r as any)[k], 0) })), [chartData]);

  const downloadCSV = () => {
    const flat: any[] = [];
    for (const row of chartData) {
      const { date, ...rest } = row as any;
      for (const [venue, vol] of Object.entries(rest)) flat.push({ date, venue, volume_usd: vol });
    }
    const csv = toCSV(flat);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `perp_volumes_${start}_to_${end}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen w-full bg-gradient-to-b from-slate-50 to-white p-6">
      <div className="mx-auto max-w-7xl grid gap-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl md:text-3xl font-semibold tracking-tight flex items-center gap-2">
              <BarChart3 className="h-7 w-7" /> Daily Perpetual Futures Volumes (USD)
            </h1>
            <p className="text-slate-600 mt-1">Stacked by venue • CEX/DEX filters • CSV import/export</p>
          </div>
          <div className="flex items-center gap-2">
            <button className="px-3 py-2 rounded-md border" onClick={() => { setQuickRange(7); }}>7D</button>
            <button className="px-3 py-2 rounded-md border" onClick={() => { setQuickRange(30); }}>30D</button>
            <button className="px-3 py-2 rounded-md border" onClick={() => { setQuickRange(90); }}>90D</button>
            <button className="px-3 py-2 rounded-md border" onClick={() => { setQuickRange(365); }}>1Y</button>
          </div>
        </div>

        <div className="rounded-2xl bg-white border p-4 md:p-6 shadow-sm">
          <div className="grid md:grid-cols-3 gap-4 items-end">
            <div className="grid gap-2">
              <label className="text-sm">Date range</label>
              <div className="flex gap-2">
                <input className="border rounded-md px-3 py-2" type="date" value={start} onChange={(e) => setStart(e.target.value)} />
                <input className="border rounded-md px-3 py-2" type="date" value={end} onChange={(e) => setEnd(e.target.value)} />
                <button className="inline-flex items-center gap-2 px-3 py-2 rounded-md bg-black text-white" onClick={onApplyRange} disabled={loading}>
                  <RefreshCw className={"h-4 w-4" + (loading ? " animate-spin" : "")} /> Apply
                </button>
              </div>
            </div>

            <div className="grid gap-2">
              <label className="text-sm flex items-center gap-2"><Filter className="h-4 w-4"/>Filter venues</label>
              <input className="border rounded-md px-3 py-2" placeholder="Search (e.g., Binance, dYdX)" value={filterText} onChange={e => setFilterText(e.target.value)} />
              <div className="text-xs text-slate-500">Show top <input className="w-16 border rounded-md p-1 mx-1" type="number" value={topN} min={3} max={30} onChange={(e) => setTopN(Math.max(3, Math.min(30, Number(e.target.value) || 10)))} /> venues; others grouped.</div>
            </div>

            <div className="grid gap-2">
              <label className="text-sm flex items-center gap-2"><Settings2 className="h-4 w-4"/>Data</label>
              <div className="flex items-center gap-2 text-sm">
                <select className="border rounded-md px-3 py-2" value={source} onChange={(e) => setSource(e.target.value as any)}>
                  <option value="mock">Mock (instant)</option>
                  <option value="coinglass">CoinGlass (requires key)</option>
                </select>
                <label className="flex items-center gap-2 ml-4">
                  <input type="checkbox" checked={includeCEX} onChange={e => setIncludeCEX(e.target.checked)} /> CEX
                </label>
                <label className="flex items-center gap-2">
                  <input type="checkbox" checked={includeDEX} onChange={e => setIncludeDEX(e.target.checked)} /> DEX
                </label>
                <button className="px-3 py-2 border rounded-md" onClick={downloadCSV}><Download className="h-4 w-4 inline mr-1"/>CSV</button>
              </div>
              <div className="flex items-center gap-2">
                <label className="text-xs text-slate-600">Upload CSV:</label>
                <input type="file" accept=".csv" onChange={onUploadCSV} className="text-xs" />
                <span className="text-xs text-slate-400">Columns: date, venue, type (CEX|DEX), volume_usd</span>
              </div>
              {uploadError && <div className="text-xs text-red-600">{uploadError}</div>}
            </div>
          </div>
        </div>

        <div className="rounded-2xl bg-white border p-2 md:p-4 shadow-sm">
          <div className="h-[460px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 16, right: 24, left: 4, bottom: 8 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                <YAxis tickFormatter={(v) => formatUSD(v)} width={80} />
                <Tooltip formatter={(value: any) => formatUSD(Number(value))} />
                <Legend />
                {seriesKeys.map((k, idx) => (
                  <Bar key={k} dataKey={k} stackId="a" fill={PALETTE[idx % PALETTE.length]} maxBarSize={42} />
                ))}
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl bg-white border p-4 md:p-6 shadow-sm grid md:grid-cols-3 gap-4">
          <div>
            <div className="text-sm text-slate-500">Dates</div>
            <div className="text-lg font-semibold">{start} → {end}</div>
          </div>
          <div>
            <div className="text-sm text-slate-500">Source</div>
            <div className="text-lg font-semibold">{source === "mock" ? "Mock data" : "CoinGlass"}</div>
          </div>
          <div>
            <div className="text-sm text-slate-500">Avg daily notional</div>
            <div className="text-lg font-semibold">
              {totalPerDay.length ? formatUSD(totalPerDay.reduce((s, r) => s + r.total, 0) / Math.max(1, totalPerDay.length)) : "$0"}
              <span className="text-sm text-slate-500 ml-1">per day</span>
            </div>
          </div>
        </div>

        <div className="text-xs text-slate-500 leading-relaxed">
          <p className="mb-1 font-medium">Data options:</p>
          <ul className="list-disc pl-5 space-y-1">
            <li>Use <strong>Mock</strong> to explore instantly.</li>
            <li><strong>Upload CSV</strong> (columns: date, venue, type, volume_usd) for your own data without coding.</li>
            <li>Set <code>COINGLASS_API_KEY</code> and switch to <strong>CoinGlass</strong> to fetch programmatically (adapter included; map fields per your plan).</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
