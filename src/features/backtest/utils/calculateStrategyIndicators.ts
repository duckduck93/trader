import type { OHLCV } from '@/shared/types/market';
import type { BuiltinStrategyType } from '@/core/backtest-engine/types';
import type { SMAResult } from '@/core/indicators/sma';
import type { BollingerBandsResult } from '@/core/indicators/bollingerBands';
import type { RSIResult } from '@/core/indicators/rsi';
import type { MACDResult } from '@/core/indicators/macd';
import type { OrderBlockResult } from '@/core/indicators/orderBlock';
import type { FVGResult } from '@/core/indicators/fvg';
import {
  calculateSMA,
  calculateBollingerBands,
  calculateRSI,
  calculateMACD,
  calculateOrderBlocks,
  calculateFVG,
} from '@/core/indicators';

export interface PrecomputedIndicators {
  type: BuiltinStrategyType;
  // SMA Crossover
  smaFast?: SMAResult[];
  smaSlow?: SMAResult[];
  // Bollinger Bands
  bollinger?: BollingerBandsResult[];
  // RSI
  rsi?: RSIResult[];
  rsiOverbought?: number;
  rsiOversold?: number;
  // MACD
  macd?: MACDResult[];
  // Duck Strategy
  orderBlocks?: OrderBlockResult[];
  fvgZones?: FVGResult[];
}

export function calculateStrategyIndicators(
  strategyType: BuiltinStrategyType,
  params: Record<string, number>,
  data: OHLCV[],
): PrecomputedIndicators {
  switch (strategyType) {
    case 'SMA_CROSSOVER': {
      const fastPeriod = params.fastPeriod ?? 10;
      const slowPeriod = params.slowPeriod ?? 20;
      return {
        type: strategyType,
        smaFast: calculateSMA(data, fastPeriod),
        smaSlow: calculateSMA(data, slowPeriod),
      };
    }
    case 'RSI_OVERBOUGHT_OVERSOLD': {
      const period = params.period ?? 14;
      return {
        type: strategyType,
        rsi: calculateRSI(data, period),
        rsiOverbought: params.overbought ?? 70,
        rsiOversold: params.oversold ?? 30,
      };
    }
    case 'MACD_CROSSOVER': {
      const fast = params.fast ?? 12;
      const slow = params.slow ?? 26;
      const signal = params.signal ?? 9;
      return {
        type: strategyType,
        macd: calculateMACD(data, fast, slow, signal),
      };
    }
    case 'BOLLINGER_BOUNCE': {
      const period = params.period ?? 20;
      const stdDev = params.stdDev ?? 2;
      return {
        type: strategyType,
        bollinger: calculateBollingerBands(data, period, stdDev),
      };
    }
    case 'DUCK_STRATEGY': {
      const swingLength = params.swingLength ?? 5;
      return {
        type: strategyType,
        orderBlocks: calculateOrderBlocks(data, swingLength),
        fvgZones: calculateFVG(data),
      };
    }
  }
}
