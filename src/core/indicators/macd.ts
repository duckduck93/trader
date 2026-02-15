import type { OHLCV } from '@/shared/types/market';

export interface MACDResult {
  time: number;
  macd: number;
  signal: number;
  histogram: number;
}

function emaArray(values: number[], period: number): number[] {
  const result: number[] = [];
  if (values.length < period) return result;

  const multiplier = 2 / (period + 1);
  let sum = 0;
  for (let i = 0; i < period; i++) sum += values[i];
  let ema = sum / period;
  result.push(ema);

  for (let i = period; i < values.length; i++) {
    ema = (values[i] - ema) * multiplier + ema;
    result.push(ema);
  }
  return result;
}

export function calculateMACD(
  data: OHLCV[],
  fastPeriod = 12,
  slowPeriod = 26,
  signalPeriod = 9,
): MACDResult[] {
  const closes = data.map((d) => d.close);
  const fastEma = emaArray(closes, fastPeriod);
  const slowEma = emaArray(closes, slowPeriod);

  const offset = slowPeriod - fastPeriod;
  const macdLine: number[] = [];
  for (let i = 0; i < slowEma.length; i++) {
    macdLine.push(fastEma[i + offset] - slowEma[i]);
  }

  const signalLine = emaArray(macdLine, signalPeriod);
  const signalOffset = signalPeriod - 1;

  const result: MACDResult[] = [];
  const dataOffset = slowPeriod - 1 + signalOffset;

  for (let i = 0; i < signalLine.length; i++) {
    const macdVal = macdLine[i + signalOffset];
    const signalVal = signalLine[i];
    result.push({
      time: data[i + dataOffset].time,
      macd: macdVal,
      signal: signalVal,
      histogram: macdVal - signalVal,
    });
  }

  return result;
}
