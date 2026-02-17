import type { OHLCV } from '@/shared/types/market';
import { calculateSMA, type SMAResult } from '@/core/indicators/sma';
import type { Signal, Strategy, StrategyContext, StrategyParam } from '../types';

export class SmaCrossoverStrategy implements Strategy {
  name = 'SMA Crossover';
  description = 'Buy when fast SMA crosses above slow SMA, sell when it crosses below';

  params: Record<string, StrategyParam> = {
    fastPeriod: { label: 'Fast Period', defaultValue: 10, min: 2, max: 200, step: 1 },
    slowPeriod: { label: 'Slow Period', defaultValue: 20, min: 5, max: 500, step: 1 },
  };

  private fastSMA: SMAResult[] = [];
  private slowSMA: SMAResult[] = [];
  private fastPeriod: number;
  private slowPeriod: number;

  constructor(params?: Record<string, number>) {
    this.fastPeriod = params?.fastPeriod ?? this.params.fastPeriod.defaultValue;
    this.slowPeriod = params?.slowPeriod ?? this.params.slowPeriod.defaultValue;
  }

  init(data: OHLCV[]): void {
    this.fastSMA = calculateSMA(data, this.fastPeriod);
    this.slowSMA = calculateSMA(data, this.slowPeriod);
  }

  next(ctx: StrategyContext): Signal | null {
    const fast = this.getValueAtTime(this.fastSMA, ctx.bar.time);
    const prevFast = this.getPrevValueAtTime(this.fastSMA, ctx.bar.time);
    const slow = this.getValueAtTime(this.slowSMA, ctx.bar.time);
    const prevSlow = this.getPrevValueAtTime(this.slowSMA, ctx.bar.time);

    if (fast === null || slow === null || prevFast === null || prevSlow === null) {
      return null;
    }

    // Golden cross: fast crosses above slow
    if (prevFast <= prevSlow && fast > slow && ctx.position !== 'long') {
      return { side: 'buy', label: 'SMA Cross ↑' };
    }

    // Death cross: fast crosses below slow
    if (prevFast >= prevSlow && fast < slow && ctx.position !== 'short') {
      return { side: 'sell', label: 'SMA Cross ↓' };
    }

    return null;
  }

  private getValueAtTime(sma: SMAResult[], time: number): number | null {
    const point = sma.find((s) => s.time === time);
    return point?.value ?? null;
  }

  private getPrevValueAtTime(sma: SMAResult[], time: number): number | null {
    const idx = sma.findIndex((s) => s.time === time);
    if (idx <= 0) return null;
    return sma[idx - 1].value;
  }
}
