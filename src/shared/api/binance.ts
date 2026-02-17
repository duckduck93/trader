import type { OHLCV, SymbolInfo, Ticker24hr, Timeframe } from '@/shared/types/market';

const BASE_URL = 'https://api.binance.com/api/v3';

export async function fetchKlines(
  symbol: string,
  interval: Timeframe,
  limit = 500,
  endTime?: number,
  startTime?: number,
): Promise<OHLCV[]> {
  let url = `${BASE_URL}/klines?symbol=${symbol}&interval=${interval}&limit=${limit}`;
  if (startTime !== undefined) {
    url += `&startTime=${startTime}`;
  }
  if (endTime !== undefined) {
    url += `&endTime=${endTime}`;
  }
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Failed to fetch klines: ${res.status}`);
  const data: unknown[][] = await res.json();
  return data.map((k) => ({
    time: (k[0] as number) / 1000,
    open: parseFloat(k[1] as string),
    high: parseFloat(k[2] as string),
    low: parseFloat(k[3] as string),
    close: parseFloat(k[4] as string),
    volume: parseFloat(k[5] as string),
  }));
}

/**
 * Fetch all klines in a date range by paginating (Binance max 1000 per request).
 */
export async function fetchKlinesRange(
  symbol: string,
  interval: Timeframe,
  startTimeMs: number,
  endTimeMs: number,
): Promise<OHLCV[]> {
  const allBars: OHLCV[] = [];
  let cursor = startTimeMs;
  const BATCH = 1000;

  while (cursor < endTimeMs) {
    const batch = await fetchKlines(symbol, interval, BATCH, endTimeMs, cursor);
    if (batch.length === 0) break;

    allBars.push(...batch);

    // Next cursor = last bar's open time in ms + 1
    const lastTimeMs = batch[batch.length - 1].time * 1000;
    const nextCursor = lastTimeMs + 1;
    if (nextCursor <= cursor) break; // safety: no progress
    cursor = nextCursor;

    if (batch.length < BATCH) break; // no more data
  }

  return allBars;
}

export async function fetchExchangeInfo(): Promise<SymbolInfo[]> {
  const res = await fetch(`${BASE_URL}/exchangeInfo`);
  if (!res.ok) throw new Error(`Failed to fetch exchange info: ${res.status}`);
  const data = await res.json();
  return (data.symbols as Array<{
    symbol: string;
    baseAsset: string;
    quoteAsset: string;
    status: string;
  }>)
    .filter((s) => s.status === 'TRADING' && s.quoteAsset === 'USDT')
    .map((s) => ({
      symbol: s.symbol,
      baseAsset: s.baseAsset,
      quoteAsset: s.quoteAsset,
      status: s.status,
    }));
}

export async function fetch24hrTicker(symbol: string): Promise<Ticker24hr> {
  const res = await fetch(`${BASE_URL}/ticker/24hr?symbol=${symbol}`);
  if (!res.ok) throw new Error(`Failed to fetch ticker: ${res.status}`);
  return res.json();
}

export function searchSymbols(symbols: SymbolInfo[], query: string): SymbolInfo[] {
  const q = query.toUpperCase();
  return symbols.filter(
    (s) => s.symbol.includes(q) || s.baseAsset.includes(q),
  );
}
