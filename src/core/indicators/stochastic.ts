import type { OHLCV } from '@/shared/types/market';

export interface StochasticResult {
  time: number;
  k: number;
  d: number;
}

export function calculateStochastic(
  data: OHLCV[],
  kPeriod = 14,
  dPeriod = 3,
  smooth = 3,
): StochasticResult[] {
  if (data.length < kPeriod) return [];

  // Calculate raw %K
  const rawK: { time: number; value: number }[] = [];
  for (let i = kPeriod - 1; i < data.length; i++) {
    let highest = -Infinity;
    let lowest = Infinity;
    for (let j = i - kPeriod + 1; j <= i; j++) {
      if (data[j].high > highest) highest = data[j].high;
      if (data[j].low < lowest) lowest = data[j].low;
    }
    const range = highest - lowest;
    const k = range === 0 ? 50 : ((data[i].close - lowest) / range) * 100;
    rawK.push({ time: data[i].time, value: k });
  }

  // Smooth %K
  const smoothedK = simpleMA(rawK, smooth);

  // Calculate %D (SMA of smoothed %K)
  const dLine = simpleMA(smoothedK, dPeriod);

  const result: StochasticResult[] = [];
  const dOffset = dPeriod - 1;
  for (let i = 0; i < dLine.length; i++) {
    result.push({
      time: dLine[i].time,
      k: smoothedK[i + dOffset].value,
      d: dLine[i].value,
    });
  }

  return result;
}

function simpleMA(
  data: { time: number; value: number }[],
  period: number,
): { time: number; value: number }[] {
  const result: { time: number; value: number }[] = [];
  if (data.length < period) return result;

  let sum = 0;
  for (let i = 0; i < period; i++) sum += data[i].value;
  result.push({ time: data[period - 1].time, value: sum / period });

  for (let i = period; i < data.length; i++) {
    sum += data[i].value - data[i - period].value;
    result.push({ time: data[i].time, value: sum / period });
  }
  return result;
}
