import type { OHLCV } from '@/shared/types/market';

export interface ATRResult {
  time: number;
  value: number;
}

export function calculateATR(data: OHLCV[], period = 14): ATRResult[] {
  const result: ATRResult[] = [];
  if (data.length < period + 1) return result;

  // Calculate true ranges
  const trueRanges: number[] = [];
  for (let i = 1; i < data.length; i++) {
    const tr = Math.max(
      data[i].high - data[i].low,
      Math.abs(data[i].high - data[i - 1].close),
      Math.abs(data[i].low - data[i - 1].close),
    );
    trueRanges.push(tr);
  }

  // First ATR is simple average
  let sum = 0;
  for (let i = 0; i < period; i++) sum += trueRanges[i];
  let atr = sum / period;
  result.push({ time: data[period].time, value: atr });

  // Subsequent ATR uses smoothing
  for (let i = period; i < trueRanges.length; i++) {
    atr = (atr * (period - 1) + trueRanges[i]) / period;
    result.push({ time: data[i + 1].time, value: atr });
  }

  return result;
}
