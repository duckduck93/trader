import type { OHLCV } from '@/shared/types/market';

export interface VWAPResult {
  time: number;
  value: number;
}

export function calculateVWAP(data: OHLCV[]): VWAPResult[] {
  const result: VWAPResult[] = [];
  if (data.length === 0) return result;

  let cumulativeTPV = 0;
  let cumulativeVolume = 0;

  for (const bar of data) {
    const typicalPrice = (bar.high + bar.low + bar.close) / 3;
    cumulativeTPV += typicalPrice * bar.volume;
    cumulativeVolume += bar.volume;

    if (cumulativeVolume > 0) {
      result.push({
        time: bar.time,
        value: cumulativeTPV / cumulativeVolume,
      });
    }
  }

  return result;
}
