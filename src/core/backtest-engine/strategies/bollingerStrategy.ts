import type { OHLCV } from '@/shared/types/market';
import {
  calculateBollingerBands,
  type BollingerBandsResult,
} from '@/core/indicators/bollingerBands';
import type { Signal, Strategy, StrategyContext, StrategyParam } from '../types';

export class BollingerBounceStrategy implements Strategy {
  name = 'Bollinger Bands Bounce';
  description = 'Buy when price touches lower band, sell when price touches upper band (mean reversion)';

  params: Record<string, StrategyParam> = {
    period: { label: 'Period', defaultValue: 20, min: 5, max: 100, step: 1 },
    stdDev: { label: 'Std Deviation', defaultValue: 2, min: 1, max: 4, step: 0.5 },
  };

  private bb: BollingerBandsResult[] = [];
  private period: number;
  private stdDev: number;

  constructor(params?: Record<string, number>) {
    this.period = params?.period ?? this.params.period.defaultValue;
    this.stdDev = params?.stdDev ?? this.params.stdDev.defaultValue;
  }

  init(data: OHLCV[]): void {
    this.bb = calculateBollingerBands(data, this.period, this.stdDev);
  }

  next(ctx: StrategyContext): Signal | null {
    const band = this.getValueAtTime(ctx.bar.time);
    if (!band) return null;

    // Price closes below lower band → buy (expect bounce up)
    if (ctx.bar.close <= band.lower && ctx.position !== 'long') {
      return { side: 'buy', label: 'BB Lower Touch' };
    }

    // Price closes above upper band → sell (expect bounce down)
    if (ctx.bar.close >= band.upper && ctx.position !== 'short') {
      return { side: 'sell', label: 'BB Upper Touch' };
    }

    return null;
  }

  private getValueAtTime(time: number): BollingerBandsResult | null {
    return this.bb.find((b) => b.time === time) ?? null;
  }
}
