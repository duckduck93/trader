import type { OHLCV } from '@/shared/types/market';

// ── Order & Position ────────────────────────────────────────────

export type OrderSide = 'buy' | 'sell';

export type PositionSide = 'long' | 'short' | 'flat';

export interface ScoreComponent {
  base: number;      // base param score (e.g., 40)
  weight: number;    // strength multiplier (0.2 ~ 1.5+)
  weighted: number;  // round(base × weight)
}

export interface ScoreDetail {
  ob: ScoreComponent;
  fvg: ScoreComponent;
  overlap: number;
  total: number;
}

export interface Signal {
  side: OrderSide;
  size?: number; // quantity override (defaults to config.defaultQty)
  price?: number; // limit price (defaults to market: next bar open)
  label?: string; // display label for chart markers
  scoreDetails?: ScoreDetail; // per-indicator score breakdown (duck strategy)
}

export interface Position {
  side: Exclude<PositionSide, 'flat'>;
  entryPrice: number;
  entryTime: number;
  entryBarIndex: number;
  size: number;
  stopLoss: number | null;   // SL price level (null = disabled)
  takeProfit: number | null;  // TP price level (null = disabled)
  entryScoreDetails?: ScoreDetail;
}

export interface Trade {
  id: number;
  side: Exclude<PositionSide, 'flat'>;
  entryPrice: number;
  entryTime: number;
  exitPrice: number;
  exitTime: number;
  size: number;
  pnl: number;
  pnlPercent: number;
  commission: number;
  bars: number; // how many bars the trade was held
  entryScoreDetails?: ScoreDetail; // score breakdown at entry
  exitScoreDetails?: ScoreDetail;  // score breakdown at exit
}

// ── Equity Curve ────────────────────────────────────────────────

export interface EquityPoint {
  time: number;
  equity: number;
  drawdown: number;
  drawdownPercent: number;
}

// ── Config ──────────────────────────────────────────────────────

export interface BacktestConfig {
  initialCapital: number;
  commissionPercent: number; // e.g. 0.1 = 0.1%
  slippagePercent: number; // e.g. 0.05 = 0.05%
  defaultQty: number; // percentage of equity per trade (0-100)
  pyramiding: number; // max concurrent same-direction entries (0 = no pyramiding)
  stopLossPercent: number; // e.g. 2 = 2% from entry (0 = disabled)
  takeProfitPercent: number; // e.g. 4 = 4% from entry (0 = disabled)
}

export const DEFAULT_CONFIG: BacktestConfig = {
  initialCapital: 10000,
  commissionPercent: 0.1,
  slippagePercent: 0.05,
  defaultQty: 100, // 100% of equity
  pyramiding: 0,
  stopLossPercent: 0,
  takeProfitPercent: 0,
};

// ── Result ──────────────────────────────────────────────────────

export interface BacktestResult {
  // Summary
  netProfit: number;
  netProfitPercent: number;
  grossProfit: number;
  grossLoss: number;
  profitFactor: number;
  maxDrawdown: number;
  maxDrawdownPercent: number;
  sharpeRatio: number;
  sortinoRatio: number;
  winRate: number;
  totalTrades: number;
  winningTrades: number;
  losingTrades: number;
  avgWin: number;
  avgLoss: number;
  avgWinPercent: number;
  avgLossPercent: number;
  largestWin: number;
  largestLoss: number;
  avgBarsInTrade: number;
  payoffRatio: number; // avgWin / avgLoss

  // Data
  trades: Trade[];
  equityCurve: EquityPoint[];
  config: BacktestConfig;
  strategyName: string;
  symbol: string;
  timeframe: string;
}

// ── Strategy Interface ──────────────────────────────────────────

export interface StrategyContext {
  bar: OHLCV;
  barIndex: number;
  data: OHLCV[]; // all bars up to current
  position: PositionSide;
  equity: number;
}

export interface Strategy {
  name: string;
  description: string;
  params: Record<string, StrategyParam>;

  /** Called once before backtest starts. Pre-compute indicators here. */
  init(data: OHLCV[]): void;

  /** Called for each bar. Return a Signal to open/close, or null to do nothing. */
  next(ctx: StrategyContext): Signal | null;
}

export interface StrategyParam {
  label: string;
  defaultValue: number;
  min: number;
  max: number;
  step: number;
}

// ── Built-in Strategy Type Registry ─────────────────────────────

export type BuiltinStrategyType =
  | 'SMA_CROSSOVER'
  | 'RSI_OVERBOUGHT_OVERSOLD'
  | 'MACD_CROSSOVER'
  | 'BOLLINGER_BOUNCE'
  | 'DUCK_STRATEGY';
