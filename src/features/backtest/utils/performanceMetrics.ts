import type { Trade, EquityPoint, BacktestConfig } from '@/core/backtest-engine/types';

export interface PerformanceMetrics {
  // Profitability
  netProfit: number;
  netProfitPercent: number;
  grossProfit: number;
  grossLoss: number;
  profitFactor: number;
  expectedPayoff: number;
  returnOnCapital: number;

  // Risk
  maxDrawdown: number;
  maxDrawdownPercent: number;
  maxDrawdownDuration: number; // in bars
  sharpeRatio: number;
  sortinoRatio: number;
  calmarRatio: number;

  // Trade Statistics
  totalTrades: number;
  winningTrades: number;
  losingTrades: number;
  longTrades: number;
  shortTrades: number;
  winRate: number;
  longWinRate: number;
  shortWinRate: number;
  avgWin: number;
  avgLoss: number;
  payoffRatio: number;
  maxConsecutiveWins: number;
  maxConsecutiveLosses: number;
  avgBarsInTrade: number;
  largestWin: number;
  largestLoss: number;
}

export function calculatePerformanceMetrics(
  trades: Trade[],
  equityCurve: EquityPoint[],
  config: BacktestConfig,
): PerformanceMetrics {
  const winTrades = trades.filter((t) => t.pnl > 0);
  const loseTrades = trades.filter((t) => t.pnl <= 0);
  const longTrades = trades.filter((t) => t.side === 'long');
  const shortTrades = trades.filter((t) => t.side === 'short');
  const longWins = longTrades.filter((t) => t.pnl > 0);
  const shortWins = shortTrades.filter((t) => t.pnl > 0);

  const grossProfit = winTrades.reduce((s, t) => s + t.pnl, 0);
  const grossLoss = Math.abs(loseTrades.reduce((s, t) => s + t.pnl, 0));
  const netProfit = grossProfit - grossLoss;
  const netProfitPercent = config.initialCapital > 0
    ? (netProfit / config.initialCapital) * 100
    : 0;

  const profitFactor = grossLoss === 0
    ? (grossProfit > 0 ? Infinity : 0)
    : grossProfit / grossLoss;

  const expectedPayoff = trades.length > 0 ? netProfit / trades.length : 0;
  const returnOnCapital = config.initialCapital > 0
    ? (netProfit / config.initialCapital) * 100
    : 0;

  // Risk metrics from equity curve
  const maxDrawdown = equityCurve.length > 0
    ? Math.max(...equityCurve.map((p) => p.drawdown))
    : 0;
  const maxDrawdownPercent = equityCurve.length > 0
    ? Math.max(...equityCurve.map((p) => p.drawdownPercent))
    : 0;

  const maxDrawdownDuration = calcMaxDrawdownDuration(equityCurve);
  const sharpeRatio = calcSharpe(trades, config.initialCapital);
  const sortinoRatio = calcSortino(trades, config.initialCapital);
  const calmarRatio = maxDrawdownPercent > 0
    ? (netProfitPercent / maxDrawdownPercent)
    : (netProfitPercent > 0 ? Infinity : 0);

  // Trade stats
  const winRate = trades.length > 0 ? (winTrades.length / trades.length) * 100 : 0;
  const longWinRate = longTrades.length > 0 ? (longWins.length / longTrades.length) * 100 : 0;
  const shortWinRate = shortTrades.length > 0 ? (shortWins.length / shortTrades.length) * 100 : 0;

  const avgWin = winTrades.length > 0 ? grossProfit / winTrades.length : 0;
  const avgLoss = loseTrades.length > 0 ? grossLoss / loseTrades.length : 0;
  const payoffRatio = avgLoss === 0
    ? (avgWin > 0 ? Infinity : 0)
    : avgWin / avgLoss;

  const { maxWins, maxLosses } = calcMaxConsecutive(trades);

  const avgBarsInTrade = trades.length > 0
    ? trades.reduce((s, t) => s + t.bars, 0) / trades.length
    : 0;

  const largestWin = winTrades.length > 0 ? Math.max(...winTrades.map((t) => t.pnl)) : 0;
  const largestLoss = loseTrades.length > 0 ? Math.min(...loseTrades.map((t) => t.pnl)) : 0;

  return {
    netProfit,
    netProfitPercent,
    grossProfit,
    grossLoss,
    profitFactor,
    expectedPayoff,
    returnOnCapital,
    maxDrawdown,
    maxDrawdownPercent,
    maxDrawdownDuration,
    sharpeRatio,
    sortinoRatio,
    calmarRatio,
    totalTrades: trades.length,
    winningTrades: winTrades.length,
    losingTrades: loseTrades.length,
    longTrades: longTrades.length,
    shortTrades: shortTrades.length,
    winRate,
    longWinRate,
    shortWinRate,
    avgWin,
    avgLoss,
    payoffRatio,
    maxConsecutiveWins: maxWins,
    maxConsecutiveLosses: maxLosses,
    avgBarsInTrade,
    largestWin,
    largestLoss,
  };
}

function calcSharpe(trades: Trade[], initialCapital: number): number {
  if (trades.length < 2) return 0;
  const returns = trades.map((t) => t.pnl / initialCapital);
  const avg = returns.reduce((s, r) => s + r, 0) / returns.length;
  const variance = returns.reduce((s, r) => s + (r - avg) ** 2, 0) / (returns.length - 1);
  const stdDev = Math.sqrt(variance);
  if (stdDev === 0) return 0;
  return (avg * Math.sqrt(252)) / (stdDev * Math.sqrt(252));
}

function calcSortino(trades: Trade[], initialCapital: number): number {
  if (trades.length < 2) return 0;
  const returns = trades.map((t) => t.pnl / initialCapital);
  const avg = returns.reduce((s, r) => s + r, 0) / returns.length;
  const downside = returns.filter((r) => r < 0);
  if (downside.length === 0) return avg > 0 ? Infinity : 0;
  const downsideVar = downside.reduce((s, r) => s + r ** 2, 0) / downside.length;
  const downsideDev = Math.sqrt(downsideVar);
  if (downsideDev === 0) return 0;
  return (avg * Math.sqrt(252)) / (downsideDev * Math.sqrt(252));
}

function calcMaxDrawdownDuration(equityCurve: EquityPoint[]): number {
  if (equityCurve.length === 0) return 0;
  let maxDuration = 0;
  let currentDuration = 0;
  for (const point of equityCurve) {
    if (point.drawdown > 0) {
      currentDuration++;
      maxDuration = Math.max(maxDuration, currentDuration);
    } else {
      currentDuration = 0;
    }
  }
  return maxDuration;
}

function calcMaxConsecutive(trades: Trade[]): { maxWins: number; maxLosses: number } {
  let maxWins = 0;
  let maxLosses = 0;
  let currentWins = 0;
  let currentLosses = 0;
  for (const trade of trades) {
    if (trade.pnl > 0) {
      currentWins++;
      currentLosses = 0;
      maxWins = Math.max(maxWins, currentWins);
    } else {
      currentLosses++;
      currentWins = 0;
      maxLosses = Math.max(maxLosses, currentLosses);
    }
  }
  return { maxWins, maxLosses };
}
