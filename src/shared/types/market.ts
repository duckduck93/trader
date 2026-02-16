export interface OHLCV {
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface SymbolInfo {
  symbol: string;
  baseAsset: string;
  quoteAsset: string;
  status: string;
}

export type Timeframe =
  | '1m' | '3m' | '5m' | '15m' | '30m'
  | '1h' | '2h' | '4h' | '6h' | '8h' | '12h'
  | '1d' | '3d' | '1w' | '1M';

export type ChartType = 'Candlestick' | 'Line' | 'Area' | 'Bar';

export interface Ticker24hr {
  symbol: string;
  priceChange: string;
  priceChangePercent: string;
  lastPrice: string;
  highPrice: string;
  lowPrice: string;
  volume: string;
  quoteVolume: string;
}

export interface MiniTicker {
  symbol: string;
  close: string;
  open: string;
  high: string;
  low: string;
  volume: string;
  quoteVolume: string;
  eventTime: number;
}

export interface IndicatorConfig {
  id: string;
  type: IndicatorType;
  params: Record<string, number>;
  visible: boolean;
  color?: string;
}

export type IndicatorType =
  | 'SMA' | 'EMA' | 'RSI' | 'MACD'
  | 'BollingerBands' | 'Volume' | 'VWAP'
  | 'Stochastic' | 'ATR' | 'Ichimoku' | 'OrderBlock' | 'FVG';

export type OverlayIndicator = 'SMA' | 'EMA' | 'BollingerBands' | 'VWAP' | 'Ichimoku' | 'OrderBlock' | 'FVG';
export type PaneIndicator = 'RSI' | 'MACD' | 'Stochastic' | 'ATR' | 'Volume';

export interface DrawingTool {
  id: string;
  type: DrawingType;
  points: DrawingPoint[];
  color: string;
  lineWidth: number;
  visible: boolean;
}

export type DrawingType = 'TrendLine' | 'HorizontalLine' | 'VerticalLine' | 'Ray' | 'FibonacciRetracement';

export interface DrawingPoint {
  time: number;
  price: number;
}

export interface Alert {
  id: string;
  symbol: string;
  condition: 'above' | 'below' | 'cross';
  price: number;
  triggered: boolean;
  createdAt: number;
  message?: string;
}

export const TIMEFRAMES: { label: string; value: Timeframe }[] = [
  { label: '1m', value: '1m' },
  { label: '3m', value: '3m' },
  { label: '5m', value: '5m' },
  { label: '15m', value: '15m' },
  { label: '30m', value: '30m' },
  { label: '1H', value: '1h' },
  { label: '2H', value: '2h' },
  { label: '4H', value: '4h' },
  { label: '6H', value: '6h' },
  { label: '8H', value: '8h' },
  { label: '12H', value: '12h' },
  { label: '1D', value: '1d' },
  { label: '3D', value: '3d' },
  { label: '1W', value: '1w' },
  { label: '1M', value: '1M' },
];

export const CHART_TYPES: { labelKey: string; value: ChartType }[] = [
  { labelKey: 'chartType.candles', value: 'Candlestick' },
  { labelKey: 'chartType.line', value: 'Line' },
  { labelKey: 'chartType.area', value: 'Area' },
  { labelKey: 'chartType.bars', value: 'Bar' },
];
