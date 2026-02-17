import type { BacktestConfig, BacktestResult, EquityPoint, Trade } from './types';

export function calculateMetrics(
  trades: Trade[],
  equityCurve: EquityPoint[],
  config: BacktestConfig,
  strategyName: string,
  symbol: string,
  timeframe: string,
): BacktestResult {
  const winningTrades = trades.filter((t) => t.pnl > 0);
  const losingTrades = trades.filter((t) => t.pnl <= 0);

  const grossProfit = winningTrades.reduce((sum, t) => sum + t.pnl, 0);
  const grossLoss = Math.abs(losingTrades.reduce((sum, t) => sum + t.pnl, 0));
  const netProfit = grossProfit - grossLoss;
  const netProfitPercent = (netProfit / config.initialCapital) * 100;

  const profitFactor = grossLoss === 0
    ? grossProfit > 0 ? Infinity : 0
    : grossProfit / grossLoss;

  const winRate = trades.length > 0
    ? (winningTrades.length / trades.length) * 100
    : 0;

  const avgWin = winningTrades.length > 0
    ? grossProfit / winningTrades.length
    : 0;
  const avgLoss = losingTrades.length > 0
    ? grossLoss / losingTrades.length
    : 0;

  const avgWinPercent = winningTrades.length > 0
    ? winningTrades.reduce((sum, t) => sum + t.pnlPercent, 0) / winningTrades.length
    : 0;
  const avgLossPercent = losingTrades.length > 0
    ? Math.abs(losingTrades.reduce((sum, t) => sum + t.pnlPercent, 0) / losingTrades.length)
    : 0;

  const largestWin = winningTrades.length > 0
    ? Math.max(...winningTrades.map((t) => t.pnl))
    : 0;
  const largestLoss = losingTrades.length > 0
    ? Math.min(...losingTrades.map((t) => t.pnl))
    : 0;

  const avgBarsInTrade = trades.length > 0
    ? trades.reduce((sum, t) => sum + t.bars, 0) / trades.length
    : 0;

  const payoffRatio = avgLoss === 0
    ? avgWin > 0 ? Infinity : 0
    : avgWin / avgLoss;

  // Max drawdown from equity curve
  const maxDrawdown = equityCurve.length > 0
    ? Math.max(...equityCurve.map((p) => p.drawdown))
    : 0;
  const maxDrawdownPercent = equityCurve.length > 0
    ? Math.max(...equityCurve.map((p) => p.drawdownPercent))
    : 0;

  // Sharpe & Sortino ratios (using per-trade returns)
  const sharpeRatio = calcSharpeRatio(trades, config.initialCapital);
  const sortinoRatio = calcSortinoRatio(trades, config.initialCapital);

  return {
    netProfit,
    netProfitPercent,
    grossProfit,
    grossLoss,
    profitFactor,
    maxDrawdown,
    maxDrawdownPercent,
    sharpeRatio,
    sortinoRatio,
    winRate,
    totalTrades: trades.length,
    winningTrades: winningTrades.length,
    losingTrades: losingTrades.length,
    avgWin,
    avgLoss,
    avgWinPercent,
    avgLossPercent,
    largestWin,
    largestLoss,
    avgBarsInTrade,
    payoffRatio,
    trades,
    equityCurve,
    config,
    strategyName,
    symbol,
    timeframe,
  };
}

function calcSharpeRatio(trades: Trade[], initialCapital: number): number {
  if (trades.length < 2) return 0;

  const returns = trades.map((t) => t.pnl / initialCapital);
  const avgReturn = returns.reduce((s, r) => s + r, 0) / returns.length;
  const variance =
    returns.reduce((s, r) => s + (r - avgReturn) ** 2, 0) / (returns.length - 1);
  const stdDev = Math.sqrt(variance);

  if (stdDev === 0) return 0;

  // Annualize: assume ~252 trading days
  const annualizedReturn = avgReturn * Math.sqrt(252);
  const annualizedStdDev = stdDev * Math.sqrt(252);

  return annualizedReturn / annualizedStdDev;
}

function calcSortinoRatio(trades: Trade[], initialCapital: number): number {
  if (trades.length < 2) return 0;

  const returns = trades.map((t) => t.pnl / initialCapital);
  const avgReturn = returns.reduce((s, r) => s + r, 0) / returns.length;

  const downsideReturns = returns.filter((r) => r < 0);
  if (downsideReturns.length === 0) return avgReturn > 0 ? Infinity : 0;

  const downsideVariance =
    downsideReturns.reduce((s, r) => s + r ** 2, 0) / downsideReturns.length;
  const downsideDev = Math.sqrt(downsideVariance);

  if (downsideDev === 0) return 0;

  return (avgReturn * Math.sqrt(252)) / (downsideDev * Math.sqrt(252));
}
