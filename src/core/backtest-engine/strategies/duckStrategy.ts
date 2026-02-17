import type { OHLCV } from '@/shared/types/market';
import { calculateOrderBlocks, type OrderBlockResult } from '@/core/indicators/orderBlock';
import { calculateFVG, type FVGResult } from '@/core/indicators/fvg';
import type { ScoreComponent, ScoreDetail, Signal, Strategy, StrategyContext, StrategyParam } from '../types';

export class DuckStrategy implements Strategy {
  name = 'Duck Strategy (OB + FVG)';
  description =
    'Score-based long strategy using Order Blocks and Fair Value Gaps. Scores OB/FVG touches with strength weighting and enters when threshold is met.';

  params: Record<string, StrategyParam> = {
    swingLength: { label: 'Swing Length', defaultValue: 5, min: 2, max: 20, step: 1 },
    obScore: { label: 'OB Base Score', defaultValue: 40, min: 10, max: 100, step: 5 },
    fvgScore: { label: 'FVG Base Score', defaultValue: 30, min: 10, max: 100, step: 5 },
    entryThreshold: { label: 'Entry Threshold', defaultValue: 40, min: 10, max: 200, step: 5 },
    exitThreshold: { label: 'Exit Threshold', defaultValue: 40, min: 10, max: 200, step: 5 },
    maxAge: { label: 'Max Age (bars)', defaultValue: 100, min: 20, max: 500, step: 10 },
  };

  private swingLength: number;
  private obScore: number;
  private fvgScore: number;
  private entryThreshold: number;
  private exitThreshold: number;
  private maxAge: number;

  private orderBlocks: OrderBlockResult[] = [];
  private fvgZones: FVGResult[] = [];
  private timeToIndex: Map<number, number> = new Map();
  private medianObSize = 0;
  private medianFvgSize = 0;

  constructor(params?: Record<string, number>) {
    this.swingLength = params?.swingLength ?? this.params.swingLength.defaultValue;
    this.obScore = params?.obScore ?? this.params.obScore.defaultValue;
    this.fvgScore = params?.fvgScore ?? this.params.fvgScore.defaultValue;
    this.entryThreshold = params?.entryThreshold ?? this.params.entryThreshold.defaultValue;
    this.exitThreshold = params?.exitThreshold ?? this.params.exitThreshold.defaultValue;
    this.maxAge = params?.maxAge ?? this.params.maxAge.defaultValue;
  }

  init(data: OHLCV[]): void {
    // Build time → index map
    this.timeToIndex.clear();
    for (let i = 0; i < data.length; i++) {
      this.timeToIndex.set(data[i].time, i);
    }

    // Pre-compute OB and FVG zones on full data (no maxBlocks limit)
    this.orderBlocks = calculateOrderBlocks(data, this.swingLength, data.length);
    this.fvgZones = calculateFVG(data, 0, data.length);

    // Compute median zone sizes for size weighting
    this.medianObSize = this.computeMedian(
      this.orderBlocks.map((ob) => ob.top - ob.bottom),
    );
    this.medianFvgSize = this.computeMedian(
      this.fvgZones.map((fvg) => fvg.top - fvg.bottom),
    );
  }

  next(ctx: StrategyContext): Signal | null {
    const { bar, barIndex, position } = ctx;

    if (position === 'flat') {
      // ── Long entry: check bullish zones ──
      const detail = this.calcScore(bar, barIndex, 'bullish');
      if (detail.total >= this.entryThreshold) {
        return { side: 'buy', label: `Duck BUY (${detail.total})`, scoreDetails: detail };
      }
    } else if (position === 'long') {
      // ── Exit long: check bearish zones ──
      const detail = this.calcScore(bar, barIndex, 'bearish');
      if (detail.total >= this.exitThreshold) {
        return { side: 'sell', label: `Duck SELL (${detail.total})`, scoreDetails: detail };
      }
    }

    return null;
  }

  private calcScore(
    bar: OHLCV,
    barIndex: number,
    type: 'bullish' | 'bearish',
  ): ScoreDetail {
    let bestObWeight = 0;
    let obTouch = false;

    // Check active OB zones — pick the strongest weight
    for (const ob of this.orderBlocks) {
      if (ob.type !== type) continue;
      const createdIdx = this.timeToIndex.get(ob.time);
      if (createdIdx === undefined || createdIdx > barIndex) continue;
      if (ob.mitigatedIndex <= barIndex) continue;
      if (bar.low <= ob.top && bar.high >= ob.bottom) {
        const w = this.calcObWeight(ob, barIndex, createdIdx);
        if (w > bestObWeight) bestObWeight = w;
        obTouch = true;
      }
    }

    let bestFvgWeight = 0;
    let fvgTouch = false;

    // Check active FVG zones — pick the strongest weight
    for (const fvg of this.fvgZones) {
      if (fvg.type !== type) continue;
      const createdIdx = this.timeToIndex.get(fvg.time);
      if (createdIdx === undefined || createdIdx > barIndex) continue;
      if (fvg.filledIndex <= barIndex) continue;
      if (bar.low <= fvg.top && bar.high >= fvg.bottom) {
        const w = this.calcFvgWeight(fvg, barIndex, createdIdx);
        if (w > bestFvgWeight) bestFvgWeight = w;
        fvgTouch = true;
      }
    }

    const obComp: ScoreComponent = {
      base: this.obScore,
      weight: obTouch ? bestObWeight : 0,
      weighted: obTouch ? Math.round(this.obScore * bestObWeight) : 0,
    };

    const fvgComp: ScoreComponent = {
      base: this.fvgScore,
      weight: fvgTouch ? bestFvgWeight : 0,
      weighted: fvgTouch ? Math.round(this.fvgScore * bestFvgWeight) : 0,
    };

    // Overlap bonus: both OB and FVG touched — use weighted values
    const overlap = obTouch && fvgTouch
      ? Math.round((obComp.weighted + fvgComp.weighted) * 0.2)
      : 0;

    return {
      ob: obComp,
      fvg: fvgComp,
      overlap,
      total: obComp.weighted + fvgComp.weighted + overlap,
    };
  }

  /** OB weight: freshness × size (thinner = stronger) */
  private calcObWeight(ob: OrderBlockResult, barIndex: number, createdIdx: number): number {
    const freshness = this.calcFreshness(barIndex, createdIdx);
    const zoneSize = ob.top - ob.bottom;
    const sizeWeight = this.medianObSize > 0
      ? clamp(this.medianObSize / zoneSize, 0.5, 1.5)
      : 1;
    return freshness * sizeWeight;
  }

  /** FVG weight: freshness × size (bigger gap = stronger) */
  private calcFvgWeight(fvg: FVGResult, barIndex: number, createdIdx: number): number {
    const freshness = this.calcFreshness(barIndex, createdIdx);
    const gapSize = fvg.top - fvg.bottom;
    const sizeWeight = this.medianFvgSize > 0
      ? clamp(gapSize / this.medianFvgSize, 0.5, 1.5)
      : 1;
    return freshness * sizeWeight;
  }

  /** Freshness: decays from 1.0 to 0.2 over maxAge bars */
  private calcFreshness(barIndex: number, createdIdx: number): number {
    const age = barIndex - createdIdx;
    return Math.max(0.2, 1 - age / this.maxAge);
  }

  private computeMedian(values: number[]): number {
    if (values.length === 0) return 0;
    const sorted = [...values].sort((a, b) => a - b);
    const mid = Math.floor(sorted.length / 2);
    return sorted.length % 2 === 0
      ? (sorted[mid - 1] + sorted[mid]) / 2
      : sorted[mid];
  }
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}
