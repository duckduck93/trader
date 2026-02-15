import type { OHLCV } from '@/shared/types/market';

export interface VolumeMAResult {
  time: number;
  volume: number;
  ma: number | null;
  color: string;
}

export function calculateVolumeMA(data: OHLCV[], maPeriod = 20): VolumeMAResult[] {
  const result: VolumeMAResult[] = [];

  for (let i = 0; i < data.length; i++) {
    result.push({
      time: data[i].time,
      volume: data[i].volume,
      ma: i >= maPeriod - 1 ? calculateSimpleMA(data, i, maPeriod) : null,
      color: data[i].close >= data[i].open ? 'rgba(38,166,154,0.5)' : 'rgba(239,83,80,0.5)',
    });
  }

  return result;
}

function calculateSimpleMA(data: OHLCV[], endIdx: number, period: number): number {
  let sum = 0;
  for (let i = endIdx - period + 1; i <= endIdx; i++) {
    sum += data[i].volume;
  }
  return sum / period;
}
