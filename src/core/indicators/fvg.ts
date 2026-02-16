import type { OHLCV } from '@/shared/types/market';

export interface FVGResult {
  time: number;
  top: number;
  bottom: number;
  type: 'bullish' | 'bearish';
  filled: boolean;
  filledIndex: number;
}

export function calculateFVG(
  data: OHLCV[],
  filterPercent = 0,
  maxGaps = 20,
): FVGResult[] {
  if (data.length < 3) return [];

  const gaps: FVGResult[] = [];

  for (let i = 2; i < data.length; i++) {
    const prev = data[i - 2];
    const curr = data[i];

    // Bullish FVG: gap between candle[i-2].high and candle[i].low
    // The middle candle (i-1) is the impulse candle
    if (curr.low > prev.high) {
      const gapSize = curr.low - prev.high;
      const midPrice = (prev.high + curr.low) / 2;
      const gapPercent = (gapSize / midPrice) * 100;

      if (gapPercent >= filterPercent) {
        gaps.push({
          time: data[i - 1].time,
          top: curr.low,
          bottom: prev.high,
          type: 'bullish',
          filled: false,
          filledIndex: data.length,
        });
      }
    }

    // Bearish FVG: gap between candle[i-2].low and candle[i].high
    if (curr.high < prev.low) {
      const gapSize = prev.low - curr.high;
      const midPrice = (prev.low + curr.high) / 2;
      const gapPercent = (gapSize / midPrice) * 100;

      if (gapPercent >= filterPercent) {
        gaps.push({
          time: data[i - 1].time,
          top: prev.low,
          bottom: curr.high,
          type: 'bearish',
          filled: false,
          filledIndex: data.length,
        });
      }
    }
  }

  // Check if FVGs have been filled
  for (const gap of gaps) {
    const startIdx = data.findIndex((d) => d.time === gap.time);
    if (startIdx === -1) continue;

    for (let i = startIdx + 1; i < data.length; i++) {
      if (gap.type === 'bullish' && data[i].low <= gap.bottom) {
        gap.filled = true;
        gap.filledIndex = i;
        break;
      }
      if (gap.type === 'bearish' && data[i].high >= gap.top) {
        gap.filled = true;
        gap.filledIndex = i;
        break;
      }
    }
  }

  const unfilled = gaps.filter((g) => !g.filled);
  const filled = gaps.filter((g) => g.filled);

  return [...unfilled.slice(-maxGaps), ...filled.slice(-maxGaps)].slice(-maxGaps);
}
