import type { TranslationKeys } from '../types';

export const en: TranslationKeys = {
  // Nav
  'nav.chart': 'Chart',
  'nav.simulation': 'Simulation',

  // Header
  'header.tradingViewClone': 'TradingView Clone',
  'header.binanceData': 'Binance Data',

  // Chart
  'chart.loading': 'Loading...',

  // Chart Types
  'chartType.candles': 'Candles',
  'chartType.line': 'Line',
  'chartType.area': 'Area',
  'chartType.bars': 'Bars',

  // Indicators
  'indicator.title': 'Indicators',
  'indicator.active': 'Active',
  'indicator.searchPlaceholder': 'Search indicators...',
  'indicator.overlay': 'Overlay',
  'indicator.pane': 'Pane',
  'indicator.name.sma': 'SMA',
  'indicator.name.ema': 'EMA',
  'indicator.name.rsi': 'RSI',
  'indicator.name.macd': 'MACD',
  'indicator.name.bollingerBands': 'Bollinger Bands',
  'indicator.name.volume': 'Volume',
  'indicator.name.vwap': 'VWAP',
  'indicator.name.stochastic': 'Stochastic',
  'indicator.name.atr': 'ATR',
  'indicator.name.ichimoku': 'Ichimoku',
  'indicator.name.orderBlock': 'Order Block',
  'indicator.name.fvg': 'FVG (Fair Value Gap)',

  // Drawings
  'drawing.trendLine': 'Trend Line',
  'drawing.horizontalLine': 'Horizontal Line',
  'drawing.verticalLine': 'Vertical Line',
  'drawing.ray': 'Ray',
  'drawing.fibonacci': 'Fibonacci',
  'drawing.clearAll': 'Clear All',

  // Watchlist
  'watchlist.title': 'Watchlist',
  'watchlist.addSymbol': 'Add Symbol',
  'watchlist.searchPlaceholder': 'Search symbol...',
  'watchlist.added': 'Added',

  // Alerts
  'alert.title': 'Alerts',
  'alert.noAlerts': 'No alerts set',
  'alert.triggered': 'Triggered',
  'alert.createTitle': 'Create Alert',
  'alert.symbol': 'Symbol',
  'alert.condition': 'Condition',
  'alert.price': 'Price',
  'alert.enterPrice': 'Enter price...',
  'alert.messageOptional': 'Message (optional)',
  'alert.messagePlaceholder': 'Alert message...',
  'alert.createButton': 'Create Alert',
  'alert.conditionAbove': 'Above',
  'alert.conditionBelow': 'Below',
  'alert.conditionCross': 'Cross',

  // Search
  'search.symbolPlaceholder': 'Search symbol...',

  // Language
  'lang.ko': '한국어',
  'lang.en': 'English',

  // Educational Tooltips
  'edu.chartType.candles':
    'Candlestick charts show Open, High, Low, Close for each period. A bullish (green) candle means close > open; bearish (red) means close < open. The most popular chart type for trading.',
  'edu.chartType.line':
    'Line charts connect closing prices to show a simple trend view. Useful for seeing the overall direction but lacks volatility details.',
  'edu.chartType.area':
    'Area charts fill the space below a line chart with color. They visually emphasize the price level and make cumulative value changes more intuitive.',
  'edu.chartType.bars':
    'Bar charts (OHLC) show Open/High/Low/Close similar to candlesticks. The left tick is the open price, the right tick is the close price.',
  'edu.indicator.sma':
    'SMA (Simple Moving Average) is the average closing price over a period. It identifies trend direction and acts as support/resistance. A golden cross (short > long SMA) signals bullish, death cross signals bearish.',
  'edu.indicator.ema':
    'EMA (Exponential Moving Average) gives more weight to recent prices. It reacts faster to price changes than SMA, making it better suited for short-term trading.',
  'edu.indicator.rsi':
    'RSI (Relative Strength Index) is a momentum oscillator ranging 0-100. Above 70 is overbought (consider selling), below 30 is oversold (consider buying). Divergences are also important signals.',
  'edu.indicator.macd':
    'MACD measures trend strength using two moving averages. When MACD crosses above the signal line, it\'s bullish; below is bearish. The histogram visualizes the difference between the two lines.',
  'edu.indicator.bollingerBands':
    'Bollinger Bands show standard deviation ranges around a moving average. Narrow bands predict volatility expansion (squeeze). Price touching the upper band suggests overbought; lower band suggests oversold.',
  'edu.indicator.volume':
    'Volume shows the number of units traded in a period. Rising prices with increasing volume confirms a strong trend; price movement with declining volume suggests a weak trend.',
  'edu.indicator.vwap':
    'VWAP (Volume Weighted Average Price) is the average price weighted by volume. Used as an institutional benchmark. Price above VWAP is bullish, below is bearish.',
  'edu.indicator.stochastic':
    'Stochastic shows where the current price sits within a period\'s price range. %K (fast) and %D (slow) crossovers generate signals. Above 80 is overbought, below 20 is oversold.',
  'edu.indicator.atr':
    'ATR (Average True Range) measures price volatility. Higher values mean more volatility. Used for setting stop-losses and position sizing. It does not indicate direction.',
  'edu.indicator.ichimoku':
    'Ichimoku consists of Tenkan, Kijun, Senkou Span (cloud), and Chikou Span. Above the cloud is bullish, below is bearish. Tenkan crossing above Kijun is a buy signal.',
  'edu.indicator.orderBlock':
    'Order Blocks identify the last opposing candle before a significant price move that breaks market structure. Bullish OBs (green) form before upward breakouts and act as support zones. Bearish OBs (red) form before downward breakouts and act as resistance. Faded blocks have been mitigated (price returned to the zone).',
  'edu.indicator.fvg':
    'FVG (Fair Value Gap) detects price imbalances where a gap exists between three consecutive candles. A bullish FVG occurs when candle 3\'s low is above candle 1\'s high, indicating strong buying pressure. A bearish FVG occurs when candle 3\'s high is below candle 1\'s low, indicating strong selling pressure. Unfilled FVGs often act as magnets where price tends to return.',
  'edu.drawing.trendLine':
    'Trend lines connect two or more highs or lows to visualize trend direction. Uptrend lines connect lows; downtrend lines connect highs. A break of the trend line may signal a reversal.',
  'edu.drawing.horizontalLine':
    'Horizontal lines mark specific price levels. Primarily used to identify support (price floor) and resistance (price ceiling) levels.',
  'edu.drawing.verticalLine':
    'Vertical lines mark specific points in time. Used to note important events such as earnings announcements or economic data releases.',
  'edu.drawing.ray':
    'A ray extends infinitely in one direction from a starting point. Useful for projecting trend direction or price targets from a specific moment.',
  'edu.drawing.fibonacci':
    'Fibonacci retracement shows potential reversal levels at 23.6%, 38.2%, 50%, and 61.8%. Used to predict how far a price might retrace after a trend move.',
  'edu.timeframe':
    'Timeframe is the time period each candle/bar represents. Ranges from 1m (1 minute) to 1M (1 month). Shorter timeframes suit day trading; longer timeframes suit position trading and investing.',
  'edu.alert.conditionAbove':
    '"Above" triggers when the price rises above the set level. Use it to detect resistance breakouts or target price achievement.',
  'edu.alert.conditionBelow':
    '"Below" triggers when the price falls below the set level. Use it to detect support breakdowns or stop-loss triggers.',
  'edu.alert.conditionCross':
    '"Cross" triggers when the price passes through the set level in either direction. Detects price approaching a key level from both sides.',
  'edu.watchlist':
    'The watchlist stores symbols you want to monitor. View real-time prices of multiple assets at a glance and quickly switch between charts.',
  'edu.alert':
    'Alerts notify you when specific price conditions are met. Stay informed about important price movements without constantly watching the market.',

  // Backtest
  'backtest.title': 'Backtest',
  'backtest.strategy': 'Strategy',
  'backtest.params': 'Parameters',
  'backtest.config': 'Configuration',
  'backtest.initialCapital': 'Initial Capital',
  'backtest.commission': 'Commission (%)',
  'backtest.slippage': 'Slippage (%)',
  'backtest.positionSize': 'Position Size (%)',
  'backtest.run': 'Run Backtest',
  'backtest.running': 'Running...',
  'backtest.reset': 'Reset',
  'backtest.results': 'Results',
  'backtest.noResults': 'Run a backtest to see results',
  'backtest.netProfit': 'Net Profit',
  'backtest.winRate': 'Win Rate',
  'backtest.totalTrades': 'Total Trades',
  'backtest.profitFactor': 'Profit Factor',
  'backtest.maxDrawdown': 'Max Drawdown',
  'backtest.sharpeRatio': 'Sharpe Ratio',
  'backtest.avgWin': 'Avg Win',
  'backtest.avgLoss': 'Avg Loss',
  'backtest.largestWin': 'Largest Win',
  'backtest.largestLoss': 'Largest Loss',
  'backtest.avgBars': 'Avg Bars in Trade',
  'backtest.payoffRatio': 'Payoff Ratio',
  'backtest.equityCurve': 'Equity Curve',
  'backtest.trades': 'Trade List',
  'backtest.trade.id': '#',
  'backtest.trade.side': 'Side',
  'backtest.trade.entry': 'Entry',
  'backtest.trade.exit': 'Exit',
  'backtest.trade.pnl': 'P&L',
  'backtest.trade.bars': 'Bars',
  'backtest.trade.score': 'Score',
  'backtest.trade.ob': 'OB',
  'backtest.trade.fvg': 'FVG',
  'backtest.trade.overlap': 'OL',
  'backtest.trade.weight': 'Weight',
  'backtest.trade.entryScore': 'Entry Score',
  'backtest.trade.exitScore': 'Exit Score',
  'backtest.trade.entryTime': 'Entry Time',
  'backtest.trade.exitTime': 'Exit Time',
  'backtest.trade.size': 'Size',
  'backtest.trade.commission': 'Commission',
  'backtest.trade.holdBars': 'bars',
  'backtest.trade.detail': 'Details',
  'backtest.long': 'Long',
  'backtest.short': 'Short',
  'backtest.strategy.smaCrossover': 'SMA Crossover',
  'backtest.strategy.rsiOversoldOverbought': 'RSI Overbought/Oversold',
  'backtest.strategy.macdCrossover': 'MACD Crossover',
  'backtest.strategy.bollingerBounce': 'Bollinger Bands Bounce',
  'backtest.strategy.duckStrategy': 'Duck Strategy (OB + FVG)',
  'backtest.testPeriod': 'Test Period',
  'backtest.startDate': 'Start Date',
  'backtest.endDate': 'End Date',
  'backtest.allPeriod': 'All Data',

  // Simulation
  'simulation.title': 'Simulation',
  'simulation.market': 'Market',
  'simulation.timeframe': 'Timeframe',
  'simulation.loadData': 'Load Data',
  'simulation.loadDescription': 'Set period and strategy, then load data to start simulation.',
  'simulation.loading': 'Loading data...',
  'simulation.play': 'Play',
  'simulation.pause': 'Pause',
  'simulation.stepForward': 'Step Forward',
  'simulation.stepBack': 'Step Back',
  'simulation.reset': 'Reset',
  'simulation.speed': 'Speed',
  'simulation.currentBar': 'Current Bar',
  'simulation.signal': 'Signal',
  'simulation.noSignal': 'No signal at this bar',
  'simulation.buy': 'BUY',
  'simulation.sell': 'SELL',
  'simulation.totalScore': 'Total Score',
  'simulation.position': 'Position',
  'simulation.noPosition': 'No open position',
  'simulation.summary': 'Summary',
  'simulation.equity': 'Equity',
  'simulation.pnl': 'P&L',
  'simulation.recentTrades': 'Recent Trades',

  // Performance Panel
  'performance.overview': 'Overview',
  'performance.tradeList': 'Trade List',
  'performance.charts': 'Charts',
  'performance.profitability': 'Profitability',
  'performance.risk': 'Risk',
  'performance.tradeStats': 'Trade Statistics',
  'performance.netProfit': 'Net Profit',
  'performance.netProfitPercent': 'Net Profit %',
  'performance.grossProfit': 'Gross Profit',
  'performance.grossLoss': 'Gross Loss',
  'performance.profitFactor': 'Profit Factor',
  'performance.expectedPayoff': 'Expected Payoff',
  'performance.returnOnCapital': 'Return on Capital',
  'performance.maxDrawdown': 'Max Drawdown',
  'performance.maxDrawdownPercent': 'Max Drawdown %',
  'performance.maxDrawdownDuration': 'Max DD Duration',
  'performance.sharpeRatio': 'Sharpe Ratio',
  'performance.sortinoRatio': 'Sortino Ratio',
  'performance.calmarRatio': 'Calmar Ratio',
  'performance.winRate': 'Win Rate',
  'performance.longWinRate': 'Long Win Rate',
  'performance.shortWinRate': 'Short Win Rate',
  'performance.avgWin': 'Avg Win',
  'performance.avgLoss': 'Avg Loss',
  'performance.payoffRatio': 'Payoff Ratio',
  'performance.maxConsecutiveWins': 'Max Consec. Wins',
  'performance.maxConsecutiveLosses': 'Max Consec. Losses',
  'performance.avgBarsInTrade': 'Avg Bars in Trade',
  'performance.largestWin': 'Largest Win',
  'performance.largestLoss': 'Largest Loss',
  'performance.totalTrades': 'Total Trades',
  'performance.winningTrades': 'Winning Trades',
  'performance.losingTrades': 'Losing Trades',
  'performance.longTrades': 'Long Trades',
  'performance.shortTrades': 'Short Trades',
  'performance.all': 'All',
  'performance.long': 'Long',
  'performance.short': 'Short',
  'performance.colId': '#',
  'performance.colSide': 'Side',
  'performance.colEntryTime': 'Entry Time',
  'performance.colEntryPrice': 'Entry Price',
  'performance.colExitTime': 'Exit Time',
  'performance.colExitPrice': 'Exit Price',
  'performance.colPnl': 'P&L',
  'performance.colPnlPercent': 'P&L %',
  'performance.colCommission': 'Comm.',
  'performance.colBars': 'Bars',
  'performance.equityCurve': 'Equity Curve',
  'performance.drawdown': 'Drawdown',
  'performance.pnlDistribution': 'P&L Distribution',
  'performance.cumulativePnl': 'Cumulative P&L',
  'performance.bars': 'bars',

  // SL/TP
  'backtest.stopLoss': 'Stop Loss (%)',
  'backtest.takeProfit': 'Take Profit (%)',
};
