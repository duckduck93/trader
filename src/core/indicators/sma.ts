import type { OHLCV } from '@/shared/types/market';

export interface SMAResult {
  time: number;
  value: number;
}

export function calculateSMA(data: OHLCV[], period: number): SMAResult[] {
  const result: SMAResult[] = [];
  if (data.length < period) return result;

  let sum = 0;
  for (let i = 0; i < period; i++) {
    sum += data[i].close;
  }
  result.push({ time: data[period - 1].time, value: sum / period });

  for (let i = period; i < data.length; i++) {
    sum += data[i].close - data[i - period].close;
    result.push({ time: data[i].time, value: sum / period });
  }

  return result;
}
