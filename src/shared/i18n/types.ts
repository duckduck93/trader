export type Locale = 'ko' | 'en';

export interface TranslationKeys {
  // Header
  'header.tradingViewClone': string;
  'header.binanceData': string;

  // Chart
  'chart.loading': string;

  // Chart Types
  'chartType.candles': string;
  'chartType.line': string;
  'chartType.area': string;
  'chartType.bars': string;

  // Indicators
  'indicator.title': string;
  'indicator.active': string;
  'indicator.searchPlaceholder': string;
  'indicator.overlay': string;
  'indicator.pane': string;
  'indicator.name.sma': string;
  'indicator.name.ema': string;
  'indicator.name.rsi': string;
  'indicator.name.macd': string;
  'indicator.name.bollingerBands': string;
  'indicator.name.volume': string;
  'indicator.name.vwap': string;
  'indicator.name.stochastic': string;
  'indicator.name.atr': string;
  'indicator.name.ichimoku': string;
  'indicator.name.orderBlock': string;
  'indicator.name.fvg': string;

  // Drawings
  'drawing.trendLine': string;
  'drawing.horizontalLine': string;
  'drawing.verticalLine': string;
  'drawing.ray': string;
  'drawing.fibonacci': string;
  'drawing.clearAll': string;

  // Watchlist
  'watchlist.title': string;
  'watchlist.addSymbol': string;
  'watchlist.searchPlaceholder': string;
  'watchlist.added': string;

  // Alerts
  'alert.title': string;
  'alert.noAlerts': string;
  'alert.triggered': string;
  'alert.createTitle': string;
  'alert.symbol': string;
  'alert.condition': string;
  'alert.price': string;
  'alert.enterPrice': string;
  'alert.messageOptional': string;
  'alert.messagePlaceholder': string;
  'alert.createButton': string;
  'alert.conditionAbove': string;
  'alert.conditionBelow': string;
  'alert.conditionCross': string;

  // Search
  'search.symbolPlaceholder': string;

  // Language
  'lang.ko': string;
  'lang.en': string;

  // Educational Tooltips
  'edu.chartType.candles': string;
  'edu.chartType.line': string;
  'edu.chartType.area': string;
  'edu.chartType.bars': string;
  'edu.indicator.sma': string;
  'edu.indicator.ema': string;
  'edu.indicator.rsi': string;
  'edu.indicator.macd': string;
  'edu.indicator.bollingerBands': string;
  'edu.indicator.volume': string;
  'edu.indicator.vwap': string;
  'edu.indicator.stochastic': string;
  'edu.indicator.atr': string;
  'edu.indicator.ichimoku': string;
  'edu.indicator.orderBlock': string;
  'edu.indicator.fvg': string;
  'edu.drawing.trendLine': string;
  'edu.drawing.horizontalLine': string;
  'edu.drawing.verticalLine': string;
  'edu.drawing.ray': string;
  'edu.drawing.fibonacci': string;
  'edu.timeframe': string;
  'edu.alert.conditionAbove': string;
  'edu.alert.conditionBelow': string;
  'edu.alert.conditionCross': string;
  'edu.watchlist': string;
  'edu.alert': string;

  // Backtest
  'backtest.title': string;
  'backtest.strategy': string;
  'backtest.params': string;
  'backtest.config': string;
  'backtest.initialCapital': string;
  'backtest.commission': string;
  'backtest.slippage': string;
  'backtest.positionSize': string;
  'backtest.run': string;
  'backtest.running': string;
  'backtest.reset': string;
  'backtest.results': string;
  'backtest.noResults': string;
  'backtest.netProfit': string;
  'backtest.winRate': string;
  'backtest.totalTrades': string;
  'backtest.profitFactor': string;
  'backtest.maxDrawdown': string;
  'backtest.sharpeRatio': string;
  'backtest.avgWin': string;
  'backtest.avgLoss': string;
  'backtest.largestWin': string;
  'backtest.largestLoss': string;
  'backtest.avgBars': string;
  'backtest.payoffRatio': string;
  'backtest.equityCurve': string;
  'backtest.trades': string;
  'backtest.trade.id': string;
  'backtest.trade.side': string;
  'backtest.trade.entry': string;
  'backtest.trade.exit': string;
  'backtest.trade.pnl': string;
  'backtest.trade.bars': string;
  'backtest.trade.score': string;
  'backtest.trade.ob': string;
  'backtest.trade.fvg': string;
  'backtest.trade.overlap': string;
  'backtest.trade.weight': string;
  'backtest.trade.entryScore': string;
  'backtest.trade.exitScore': string;
  'backtest.trade.entryTime': string;
  'backtest.trade.exitTime': string;
  'backtest.trade.size': string;
  'backtest.trade.commission': string;
  'backtest.trade.holdBars': string;
  'backtest.trade.detail': string;
  'backtest.long': string;
  'backtest.short': string;
  'backtest.strategy.smaCrossover': string;
  'backtest.strategy.rsiOversoldOverbought': string;
  'backtest.strategy.macdCrossover': string;
  'backtest.strategy.bollingerBounce': string;
  'backtest.strategy.duckStrategy': string;
  'backtest.testPeriod': string;
  'backtest.startDate': string;
  'backtest.endDate': string;
  'backtest.allPeriod': string;

  // Simulation
  'simulation.title': string;
  'simulation.market': string;
  'simulation.timeframe': string;
  'simulation.loadData': string;
  'simulation.loadDescription': string;
  'simulation.loading': string;
  'simulation.play': string;
  'simulation.pause': string;
  'simulation.stepForward': string;
  'simulation.stepBack': string;
  'simulation.reset': string;
  'simulation.speed': string;
  'simulation.currentBar': string;
  'simulation.signal': string;
  'simulation.noSignal': string;
  'simulation.buy': string;
  'simulation.sell': string;
  'simulation.totalScore': string;
  'simulation.position': string;
  'simulation.noPosition': string;
  'simulation.summary': string;
  'simulation.equity': string;
  'simulation.pnl': string;
  'simulation.recentTrades': string;
}

export type TranslationKey = keyof TranslationKeys;
