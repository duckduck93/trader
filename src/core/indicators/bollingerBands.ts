import type { OHLCV } from '@/shared/types/market';

export interface BollingerBandsResult {
  time: number;
  upper: number;
  middle: number;
  lower: number;
}

export function calculateBollingerBands(
  data: OHLCV[],
  period = 20,
  stdDev = 2,
): BollingerBandsResult[] {
  const result: BollingerBandsResult[] = [];
  if (data.length < period) return result;

  for (let i = period - 1; i < data.length; i++) {
    let sum = 0;
    for (let j = i - period + 1; j <= i; j++) {
      sum += data[j].close;
    }
    const mean = sum / period;

    let sqSum = 0;
    for (let j = i - period + 1; j <= i; j++) {
      sqSum += (data[j].close - mean) ** 2;
    }
    const std = Math.sqrt(sqSum / period);

    result.push({
      time: data[i].time,
      upper: mean + stdDev * std,
      middle: mean,
      lower: mean - stdDev * std,
    });
  }

  return result;
}
