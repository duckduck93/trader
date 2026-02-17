import type { OHLCV } from '@/shared/types/market';
import type {
  BacktestConfig,
  EquityPoint,
  Position,
  ScoreDetail,
  Signal,
  Strategy,
  Trade,
} from './types';
import { DEFAULT_CONFIG } from './types';

export interface SimulationState {
  currentIndex: number;
  totalBars: number;
  bar: OHLCV | null;
  signal: Signal | null;
  position: Position | null;
  equity: number;
  trades: Trade[];
  equityCurve: EquityPoint[];
  visibleData: OHLCV[];
  isFinished: boolean;
}

/**
 * Step-by-step simulation engine.
 * Unlike BacktestEngine which runs all bars at once,
 * this engine advances one bar at a time for visual playback.
 */
export class SimulationEngine {
  private config: BacktestConfig;
  private strategy: Strategy | null = null;
  private data: OHLCV[] = [];

  // Execution state
  private currentIndex = -1;
  private trades: Trade[] = [];
  private equityCurve: EquityPoint[] = [];
  private position: Position | null = null;
  private equity = 0;
  private peakEquity = 0;
  private tradeIdCounter = 0;
  private lastSignal: Signal | null = null;

  constructor(config: Partial<BacktestConfig> = {}) {
    this.config = { ...DEFAULT_CONFIG, ...config };
  }

  /** Initialize with data and strategy. Must be called before step(). */
  init(strategy: Strategy, data: OHLCV[]): void {
    this.strategy = strategy;
    this.data = data;
    this.currentIndex = -1;
    this.trades = [];
    this.equityCurve = [];
    this.position = null;
    this.equity = this.config.initialCapital;
    this.peakEquity = this.config.initialCapital;
    this.tradeIdCounter = 0;
    this.lastSignal = null;

    // Pre-compute indicators
    strategy.init(data);
  }

  /** Advance one bar. Returns the new state. */
  step(): SimulationState {
    if (!this.strategy || this.data.length === 0) {
      return this.getState();
    }

    if (this.currentIndex >= this.data.length - 1) {
      // Already at the end — close any open position
      if (this.position && this.currentIndex === this.data.length - 1) {
        const lastBar = this.data[this.currentIndex];
        this.closePosition(lastBar.close, lastBar.time, this.currentIndex);
        this.updateEquityCurveAtIndex(this.currentIndex);
      }
      return this.getState();
    }

    this.currentIndex++;
    const bar = this.data[this.currentIndex];

    // Run strategy
    const signal = this.strategy.next({
      bar,
      barIndex: this.currentIndex,
      data: this.data.slice(0, this.currentIndex + 1),
      position: this.getCurrentPositionSide(),
      equity: this.equity,
    });

    this.lastSignal = signal;

    // Check SL/TP before processing new signal
    this.checkStopLossTakeProfit(bar, this.currentIndex);

    if (signal) {
      this.processSignal(signal, bar, this.currentIndex);
    }

    this.recordEquity(bar);

    return this.getState();
  }

  /** Step backward one bar (re-simulates from start up to currentIndex - 1). */
  stepBack(): SimulationState {
    if (this.currentIndex <= 0) return this.getState();
    return this.seekTo(this.currentIndex - 1);
  }

  /** Jump to a specific bar index by re-simulating from scratch. */
  seekTo(targetIndex: number): SimulationState {
    if (!this.strategy || this.data.length === 0) return this.getState();

    const clamped = Math.max(-1, Math.min(targetIndex, this.data.length - 1));

    // Reset state
    this.currentIndex = -1;
    this.trades = [];
    this.equityCurve = [];
    this.position = null;
    this.equity = this.config.initialCapital;
    this.peakEquity = this.config.initialCapital;
    this.tradeIdCounter = 0;
    this.lastSignal = null;

    // Re-init strategy
    this.strategy.init(this.data);

    // Replay up to target
    for (let i = 0; i <= clamped; i++) {
      this.currentIndex = i;
      const bar = this.data[i];

      const signal = this.strategy.next({
        bar,
        barIndex: i,
        data: this.data.slice(0, i + 1),
        position: this.getCurrentPositionSide(),
        equity: this.equity,
      });

      this.lastSignal = signal;

      // Check SL/TP before processing new signal
      this.checkStopLossTakeProfit(bar, i);

      if (signal) {
        this.processSignal(signal, bar, i);
      }

      this.recordEquity(bar);
    }

    return this.getState();
  }

  /** Get current simulation state snapshot. */
  getState(): SimulationState {
    const bar = this.currentIndex >= 0 && this.currentIndex < this.data.length
      ? this.data[this.currentIndex]
      : null;

    return {
      currentIndex: this.currentIndex,
      totalBars: this.data.length,
      bar,
      signal: this.lastSignal,
      position: this.position ? { ...this.position } : null,
      equity: this.equity + this.getUnrealizedPnl(),
      trades: [...this.trades],
      equityCurve: [...this.equityCurve],
      visibleData: this.data.slice(0, this.currentIndex + 1),
      isFinished: this.currentIndex >= this.data.length - 1,
    };
  }

  /** Helper to get current position side (breaks TS narrowing). */
  private getCurrentPositionSide(): 'long' | 'short' | 'flat' {
    return this.position ? this.position.side : 'flat';
  }

  /** Get unrealized P&L of current position. */
  private getUnrealizedPnl(): number {
    if (!this.position || this.currentIndex < 0) return 0;
    const bar = this.data[this.currentIndex];
    return this.position.side === 'long'
      ? (bar.close - this.position.entryPrice) * this.position.size
      : (this.position.entryPrice - bar.close) * this.position.size;
  }

  private processSignal(signal: Signal, bar: OHLCV, barIndex: number): void {
    const hasPosition = this.position !== null;

    if (signal.side === 'buy') {
      if (hasPosition && this.position!.side === 'short') {
        this.closePosition(bar.close, bar.time, barIndex, signal.scoreDetails);
        this.openPosition('long', bar, barIndex, signal);
      } else if (!hasPosition) {
        this.openPosition('long', bar, barIndex, signal);
      }
    } else if (signal.side === 'sell') {
      if (hasPosition && this.position!.side === 'long') {
        this.closePosition(bar.close, bar.time, barIndex, signal.scoreDetails);
        this.openPosition('short', bar, barIndex, signal);
      } else if (!hasPosition) {
        this.openPosition('short', bar, barIndex, signal);
      }
    }
  }

  private openPosition(
    side: 'long' | 'short',
    bar: OHLCV,
    barIndex: number,
    signal: Signal,
  ): void {
    // Use current bar close as entry (simulation shows entry at signal bar)
    const rawPrice = signal.price ?? bar.close;
    const slippage = rawPrice * (this.config.slippagePercent / 100);
    const entryPrice = side === 'long' ? rawPrice + slippage : rawPrice - slippage;

    const allocPercent = (signal.size ?? this.config.defaultQty) / 100;
    const allocAmount = this.equity * allocPercent;
    const commission = allocAmount * (this.config.commissionPercent / 100);
    const size = (allocAmount - commission) / entryPrice;

    // Calculate SL/TP price levels
    const slPct = this.config.stopLossPercent;
    const tpPct = this.config.takeProfitPercent;

    let stopLoss: number | null = null;
    let takeProfit: number | null = null;

    if (slPct > 0) {
      stopLoss = side === 'long'
        ? entryPrice * (1 - slPct / 100)
        : entryPrice * (1 + slPct / 100);
    }
    if (tpPct > 0) {
      takeProfit = side === 'long'
        ? entryPrice * (1 + tpPct / 100)
        : entryPrice * (1 - tpPct / 100);
    }

    this.position = {
      side,
      entryPrice,
      entryTime: bar.time,
      entryBarIndex: barIndex,
      size,
      stopLoss,
      takeProfit,
      entryScoreDetails: signal.scoreDetails,
    };
  }

  private closePosition(
    rawExitPrice: number,
    exitTime: number,
    exitBarIndex: number,
    exitScoreDetails?: ScoreDetail,
  ): void {
    if (!this.position) return;

    const pos = this.position;
    const slippage = rawExitPrice * (this.config.slippagePercent / 100);
    const exitPrice = pos.side === 'long'
      ? rawExitPrice - slippage
      : rawExitPrice + slippage;

    const exitValue = pos.size * exitPrice;
    const exitCommission = exitValue * (this.config.commissionPercent / 100);

    const entryValue = pos.size * pos.entryPrice;
    const rawPnl = pos.side === 'long'
      ? (exitPrice - pos.entryPrice) * pos.size
      : (pos.entryPrice - exitPrice) * pos.size;

    const totalCommission = entryValue * (this.config.commissionPercent / 100) + exitCommission;
    const pnl = rawPnl - totalCommission;
    const pnlPercent = (pnl / entryValue) * 100;

    this.trades.push({
      id: ++this.tradeIdCounter,
      side: pos.side,
      entryPrice: pos.entryPrice,
      entryTime: pos.entryTime,
      exitPrice,
      exitTime,
      size: pos.size,
      pnl,
      pnlPercent,
      commission: totalCommission,
      bars: exitBarIndex - pos.entryBarIndex,
      entryScoreDetails: pos.entryScoreDetails,
      exitScoreDetails,
    });

    this.equity += pnl;
    this.position = null;
  }

  private checkStopLossTakeProfit(bar: OHLCV, barIndex: number): void {
    if (!this.position) return;

    const pos = this.position;

    // Check take-profit first (more favorable exit)
    if (pos.takeProfit !== null) {
      const tpHit = pos.side === 'long'
        ? bar.high >= pos.takeProfit
        : bar.low <= pos.takeProfit;

      if (tpHit) {
        this.closePosition(pos.takeProfit, bar.time, barIndex);
        return;
      }
    }

    // Check stop-loss
    if (pos.stopLoss !== null) {
      const slHit = pos.side === 'long'
        ? bar.low <= pos.stopLoss
        : bar.high >= pos.stopLoss;

      if (slHit) {
        this.closePosition(pos.stopLoss, bar.time, barIndex);
        return;
      }
    }
  }

  private recordEquity(bar: OHLCV): void {
    const unrealizedPnl = this.getUnrealizedPnl();
    const currentEquity = this.equity + unrealizedPnl;

    if (currentEquity > this.peakEquity) {
      this.peakEquity = currentEquity;
    }

    const drawdown = this.peakEquity - currentEquity;
    const drawdownPercent = this.peakEquity > 0 ? (drawdown / this.peakEquity) * 100 : 0;

    this.equityCurve.push({
      time: bar.time,
      equity: currentEquity,
      drawdown,
      drawdownPercent,
    });
  }

  private updateEquityCurveAtIndex(index: number): void {
    if (index < this.equityCurve.length) {
      const bar = this.data[index];
      const currentEquity = this.equity;
      if (currentEquity > this.peakEquity) {
        this.peakEquity = currentEquity;
      }
      const drawdown = this.peakEquity - currentEquity;
      this.equityCurve[index] = {
        time: bar.time,
        equity: currentEquity,
        drawdown,
        drawdownPercent: this.peakEquity > 0 ? (drawdown / this.peakEquity) * 100 : 0,
      };
    }
  }
}
