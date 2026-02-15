import type { OHLCV } from '@/shared/types/market';

export interface IchimokuResult {
  time: number;
  tenkan: number | null;
  kijun: number | null;
  senkouA: number | null;
  senkouB: number | null;
  chikou: number | null;
}

function highLowAvg(data: OHLCV[], start: number, end: number): number {
  let highest = -Infinity;
  let lowest = Infinity;
  for (let i = start; i <= end; i++) {
    if (data[i].high > highest) highest = data[i].high;
    if (data[i].low < lowest) lowest = data[i].low;
  }
  return (highest + lowest) / 2;
}

export function calculateIchimoku(
  data: OHLCV[],
  tenkanPeriod = 9,
  kijunPeriod = 26,
  senkouBPeriod = 52,
  _displacement = 26,
): IchimokuResult[] {
  const result: IchimokuResult[] = [];
  if (data.length < senkouBPeriod) return result;

  for (let i = 0; i < data.length; i++) {
    const tenkan = i >= tenkanPeriod - 1 ? highLowAvg(data, i - tenkanPeriod + 1, i) : null;
    const kijun = i >= kijunPeriod - 1 ? highLowAvg(data, i - kijunPeriod + 1, i) : null;
    const senkouA = tenkan !== null && kijun !== null ? (tenkan + kijun) / 2 : null;
    const senkouB = i >= senkouBPeriod - 1 ? highLowAvg(data, i - senkouBPeriod + 1, i) : null;
    const chikou = data[i].close;

    result.push({
      time: data[i].time,
      tenkan,
      kijun,
      senkouA,
      senkouB,
      chikou,
    });
  }

  return result;
}
