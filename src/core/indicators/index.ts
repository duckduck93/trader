import type { IndicatorType } from '@/shared/types/market';

export { calculateSMA } from './sma';
export { calculateEMA } from './ema';
export { calculateRSI } from './rsi';
export { calculateMACD } from './macd';
export { calculateBollingerBands } from './bollingerBands';
export { calculateVolumeMA } from './volume';
export { calculateVWAP } from './vwap';
export { calculateStochastic } from './stochastic';
export { calculateATR } from './atr';
export { calculateIchimoku } from './ichimoku';
export { calculateOrderBlocks } from './orderBlock';
export { calculateFVG } from './fvg';

interface IndicatorMeta {
  nameKey: string;
  type: IndicatorType;
  overlay: boolean;
  defaultParams: Record<string, number>;
  defaultColor: string;
  descKey: string;
}

export const INDICATOR_REGISTRY: IndicatorMeta[] = [
  { nameKey: 'indicator.name.sma', type: 'SMA', overlay: true, defaultParams: { period: 20 }, defaultColor: '#2196f3', descKey: 'edu.indicator.sma' },
  { nameKey: 'indicator.name.ema', type: 'EMA', overlay: true, defaultParams: { period: 20 }, defaultColor: '#ff9800', descKey: 'edu.indicator.ema' },
  { nameKey: 'indicator.name.rsi', type: 'RSI', overlay: false, defaultParams: { period: 14 }, defaultColor: '#ab47bc', descKey: 'edu.indicator.rsi' },
  { nameKey: 'indicator.name.macd', type: 'MACD', overlay: false, defaultParams: { fast: 12, slow: 26, signal: 9 }, defaultColor: '#2196f3', descKey: 'edu.indicator.macd' },
  { nameKey: 'indicator.name.bollingerBands', type: 'BollingerBands', overlay: true, defaultParams: { period: 20, stdDev: 2 }, defaultColor: '#7e57c2', descKey: 'edu.indicator.bollingerBands' },
  { nameKey: 'indicator.name.volume', type: 'Volume', overlay: false, defaultParams: { maPeriod: 20 }, defaultColor: '#26a69a', descKey: 'edu.indicator.volume' },
  { nameKey: 'indicator.name.vwap', type: 'VWAP', overlay: true, defaultParams: {}, defaultColor: '#e91e63', descKey: 'edu.indicator.vwap' },
  { nameKey: 'indicator.name.stochastic', type: 'Stochastic', overlay: false, defaultParams: { k: 14, d: 3, smooth: 3 }, defaultColor: '#2196f3', descKey: 'edu.indicator.stochastic' },
  { nameKey: 'indicator.name.atr', type: 'ATR', overlay: false, defaultParams: { period: 14 }, defaultColor: '#ff5722', descKey: 'edu.indicator.atr' },
  { nameKey: 'indicator.name.ichimoku', type: 'Ichimoku', overlay: true, defaultParams: { tenkan: 9, kijun: 26, senkouB: 52 }, defaultColor: '#e91e63', descKey: 'edu.indicator.ichimoku' },
  { nameKey: 'indicator.name.orderBlock', type: 'OrderBlock', overlay: true, defaultParams: { swingLength: 5, maxBlocks: 10 }, defaultColor: '#26a69a', descKey: 'edu.indicator.orderBlock' },
  { nameKey: 'indicator.name.fvg', type: 'FVG', overlay: true, defaultParams: { filterPercent: 0, maxGaps: 20 }, defaultColor: '#42a5f5', descKey: 'edu.indicator.fvg' },
];
