# Perp Volume Tracker

A Next.js app to visualize **daily perpetual futures volumes** (USD) stacked by venue (CEX/DEX).

## Quick Start (Local)
```bash
npm i
npm run dev
# open http://localhost:3000
```

## CSV Upload (no coding)
Prepare a CSV like:
```csv
date,venue,type,volume_usd
2025-08-01,Binance,CEX,13800000000
2025-08-01,Hyperliquid,DEX,3000000000
```

Upload it via the UI. The chart updates instantly.

## Live Data via Provider (optional)
Create `.env.local` and set:
```
COINGLASS_API_KEY=your_key_here
```
Then switch the **Data** selector to **CoinGlass**. The adapter is at `lib/providers/coinglass.ts`. Map the endpoint/fields per your plan.

## Deploy to Vercel (Upload ZIP)
1. Zip this folder.
2. In Vercel: **Add New → Project → Import → Upload**.
3. Upload the ZIP and click **Deploy**.
4. (Optional) Add `COINGLASS_API_KEY` in Project Settings → Environment Variables and redeploy.
