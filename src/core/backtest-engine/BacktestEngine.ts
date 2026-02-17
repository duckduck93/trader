import type { OHLCV } from '@/shared/types/market';
import type {
  BacktestConfig,
  BacktestResult,
  EquityPoint,
  Position,
  ScoreDetail,
  Signal,
  Strategy,
  Trade,
} from './types';
import { DEFAULT_CONFIG } from './types';
import { calculateMetrics } from './metrics';

export class BacktestEngine {
  private config: BacktestConfig;
  private trades: Trade[] = [];
  private equityCurve: EquityPoint[] = [];
  private position: Position | null = null;
  private equity: number = 0;
  private peakEquity: number = 0;
  private tradeIdCounter: number = 0;

  constructor(config: Partial<BacktestConfig> = {}) {
    this.config = { ...DEFAULT_CONFIG, ...config };
  }

  run(
    strategy: Strategy,
    data: OHLCV[],
    meta: { symbol: string; timeframe: string } = { symbol: '', timeframe: '' },
  ): BacktestResult {
    this.reset();
    strategy.init(data);

    for (let i = 0; i < data.length; i++) {
      const bar = data[i];

      const signal = strategy.next({
        bar,
        barIndex: i,
        data: data.slice(0, i + 1),
        position: this.position ? this.position.side : 'flat',
        equity: this.equity,
      });

      // Check SL/TP before processing new signal
      this.checkStopLossTakeProfit(bar, i);

      if (signal) {
        this.processSignal(signal, bar, i, data);
      }

      this.recordEquity(bar);
    }

    // Close any open position at last bar
    if (this.position && data.length > 0) {
      const lastBar = data[data.length - 1];
      this.closePosition(lastBar.close, lastBar.time, data.length - 1);
      // Update last equity point (already recorded in the loop) instead of pushing duplicate
      if (this.equityCurve.length > 0) {
        const last = this.equityCurve[this.equityCurve.length - 1];
        const currentEquity = this.equity;
        if (currentEquity > this.peakEquity) {
          this.peakEquity = currentEquity;
        }
        const drawdown = this.peakEquity - currentEquity;
        last.equity = currentEquity;
        last.drawdown = drawdown;
        last.drawdownPercent = this.peakEquity > 0 ? (drawdown / this.peakEquity) * 100 : 0;
      }
    }

    return calculateMetrics(
      this.trades,
      this.equityCurve,
      this.config,
      strategy.name,
      meta.symbol,
      meta.timeframe,
    );
  }

  private reset(): void {
    this.trades = [];
    this.equityCurve = [];
    this.position = null;
    this.equity = this.config.initialCapital;
    this.peakEquity = this.config.initialCapital;
    this.tradeIdCounter = 0;
  }

  private processSignal(
    signal: Signal,
    bar: OHLCV,
    barIndex: number,
    data: OHLCV[],
  ): void {
    const hasPosition = this.position !== null;

    if (signal.side === 'buy') {
      if (hasPosition && this.position!.side === 'short') {
        // Close short, then open long
        this.closePosition(bar.close, bar.time, barIndex, signal.scoreDetails);
        this.openPosition('long', bar, barIndex, signal, data);
      } else if (!hasPosition) {
        this.openPosition('long', bar, barIndex, signal, data);
      }
      // If already long and pyramiding is 0, ignore
    } else if (signal.side === 'sell') {
      if (hasPosition && this.position!.side === 'long') {
        // Close long, then open short
        this.closePosition(bar.close, bar.time, barIndex, signal.scoreDetails);
        this.openPosition('short', bar, barIndex, signal, data);
      } else if (!hasPosition) {
        this.openPosition('short', bar, barIndex, signal, data);
      }
    }
  }

  private openPosition(
    side: 'long' | 'short',
    bar: OHLCV,
    barIndex: number,
    signal: Signal,
    data: OHLCV[],
  ): void {
    // Use next bar open if available, otherwise current bar close
    const rawPrice = signal.price ?? (barIndex + 1 < data.length ? data[barIndex + 1].open : bar.close);
    const slippage = rawPrice * (this.config.slippagePercent / 100);
    const entryPrice = side === 'long' ? rawPrice + slippage : rawPrice - slippage;

    // Calculate position size
    const allocPercent = (signal.size ?? this.config.defaultQty) / 100;
    const allocAmount = this.equity * allocPercent;
    const commission = allocAmount * (this.config.commissionPercent / 100);
    const size = (allocAmount - commission) / entryPrice;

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

    if (pos.takeProfit !== null) {
      const tpHit = pos.side === 'long'
        ? bar.high >= pos.takeProfit
        : bar.low <= pos.takeProfit;

      if (tpHit) {
        this.closePosition(pos.takeProfit, bar.time, barIndex);
        return;
      }
    }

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
    // Mark-to-market: include unrealized P&L
    let unrealizedPnl = 0;
    if (this.position) {
      unrealizedPnl = this.position.side === 'long'
        ? (bar.close - this.position.entryPrice) * this.position.size
        : (this.position.entryPrice - bar.close) * this.position.size;
    }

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
}
