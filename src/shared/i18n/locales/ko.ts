import type { TranslationKeys } from '../types';

export const ko: TranslationKeys = {
  // Nav
  'nav.chart': '차트',
  'nav.simulation': '시뮬레이션',

  // Header
  'header.tradingViewClone': 'TradingView 클론',
  'header.binanceData': '바이낸스 데이터',

  // Chart
  'chart.loading': '로딩 중...',

  // Chart Types
  'chartType.candles': '캔들',
  'chartType.line': '라인',
  'chartType.area': '영역',
  'chartType.bars': '바',

  // Indicators
  'indicator.title': '지표',
  'indicator.active': '활성',
  'indicator.searchPlaceholder': '지표 검색...',
  'indicator.overlay': '오버레이',
  'indicator.pane': '패널',
  'indicator.name.sma': 'SMA (단순이동평균)',
  'indicator.name.ema': 'EMA (지수이동평균)',
  'indicator.name.rsi': 'RSI (상대강도지수)',
  'indicator.name.macd': 'MACD',
  'indicator.name.bollingerBands': '볼린저 밴드',
  'indicator.name.volume': '거래량',
  'indicator.name.vwap': 'VWAP (거래량가중평균)',
  'indicator.name.stochastic': '스토캐스틱',
  'indicator.name.atr': 'ATR (평균진폭)',
  'indicator.name.ichimoku': '일목균형표',
  'indicator.name.orderBlock': '오더블록 (OB)',
  'indicator.name.fvg': 'FVG (공정가치갭)',

  // Drawings
  'drawing.trendLine': '추세선',
  'drawing.horizontalLine': '수평선',
  'drawing.verticalLine': '수직선',
  'drawing.ray': '반직선',
  'drawing.fibonacci': '피보나치',
  'drawing.clearAll': '전체 삭제',

  // Watchlist
  'watchlist.title': '관심목록',
  'watchlist.addSymbol': '심볼 추가',
  'watchlist.searchPlaceholder': '심볼 검색...',
  'watchlist.added': '추가됨',

  // Alerts
  'alert.title': '알림',
  'alert.noAlerts': '설정된 알림 없음',
  'alert.triggered': '발동됨',
  'alert.createTitle': '알림 생성',
  'alert.symbol': '심볼',
  'alert.condition': '조건',
  'alert.price': '가격',
  'alert.enterPrice': '가격 입력...',
  'alert.messageOptional': '메시지 (선택)',
  'alert.messagePlaceholder': '알림 메시지...',
  'alert.createButton': '알림 생성',
  'alert.conditionAbove': '이상',
  'alert.conditionBelow': '이하',
  'alert.conditionCross': '교차',

  // Search
  'search.symbolPlaceholder': '심볼 검색...',

  // Language
  'lang.ko': '한국어',
  'lang.en': 'English',

  // Educational Tooltips
  'edu.chartType.candles':
    '캔들 차트는 각 봉이 시가(Open), 고가(High), 저가(Low), 종가(Close)를 나타냅니다. 양봉(상승)은 종가가 시가보다 높을 때, 음봉(하락)은 반대입니다. 가장 많이 사용되는 차트 유형입니다.',
  'edu.chartType.line':
    '라인 차트는 종가만을 연결하여 가격 추세를 단순하게 보여줍니다. 전체적인 추세 파악에 유용하지만 변동성 정보는 제한됩니다.',
  'edu.chartType.area':
    '영역 차트는 라인 차트 아래를 색으로 채운 형태입니다. 시각적으로 가격 수준을 강조하며, 누적 가치 변화를 직관적으로 보여줍니다.',
  'edu.chartType.bars':
    '바 차트(OHLC)는 캔들과 유사하게 시가/고가/저가/종가를 표시합니다. 왼쪽 수평선이 시가, 오른쪽 수평선이 종가를 나타냅니다.',
  'edu.indicator.sma':
    'SMA(단순이동평균)는 일정 기간의 종가 평균입니다. 추세 방향을 파악하고 지지/저항 역할을 합니다. 골든크로스(단기>장기)는 매수, 데드크로스는 매도 신호입니다.',
  'edu.indicator.ema':
    'EMA(지수이동평균)는 최근 가격에 더 큰 가중치를 부여합니다. SMA보다 가격 변화에 빠르게 반응하여 단기 트레이딩에 적합합니다.',
  'edu.indicator.rsi':
    'RSI(상대강도지수)는 0~100 범위의 모멘텀 지표입니다. 70 이상은 과매수(매도 고려), 30 이하는 과매도(매수 고려) 구간입니다. 다이버전스도 중요한 신호입니다.',
  'edu.indicator.macd':
    'MACD는 두 이동평균의 차이로 추세 강도와 방향을 측정합니다. MACD선이 시그널선을 상향 돌파하면 매수, 하향 돌파하면 매도 신호입니다. 히스토그램은 두 선의 차이를 시각화합니다.',
  'edu.indicator.bollingerBands':
    '볼린저 밴드는 이동평균을 중심으로 표준편차 범위를 표시합니다. 밴드 폭이 좁아지면 변동성 확대 예고(스퀴즈), 가격이 상단에 닿으면 과매수, 하단에 닿으면 과매도 신호입니다.',
  'edu.indicator.volume':
    '거래량은 일정 기간 거래된 수량입니다. 가격 상승 시 거래량 증가는 강한 추세를, 가격 변동 시 거래량 감소는 약한 추세를 의미합니다.',
  'edu.indicator.vwap':
    'VWAP(거래량가중평균가격)은 거래량을 반영한 평균 가격입니다. 기관 투자자의 벤치마크로 사용되며, 가격이 VWAP 위면 강세, 아래면 약세로 해석합니다.',
  'edu.indicator.stochastic':
    '스토캐스틱은 현재 가격이 일정 기간의 가격 범위에서 어디에 위치하는지 보여줍니다. %K(빠른 선)와 %D(느린 선)의 교차가 매매 신호입니다. 80 이상 과매수, 20 이하 과매도.',
  'edu.indicator.atr':
    'ATR(평균진폭)은 가격 변동성을 측정합니다. 값이 클수록 변동성이 높습니다. 손절매 설정이나 포지션 크기 결정에 활용됩니다. 방향성은 나타내지 않습니다.',
  'edu.indicator.ichimoku':
    '일목균형표는 전환선, 기준선, 선행스팬(구름), 후행스팬으로 구성됩니다. 구름 위는 상승 추세, 아래는 하락 추세입니다. 전환선이 기준선을 상향 돌파하면 매수 신호입니다.',
  'edu.indicator.orderBlock':
    '오더블록(OB)은 시장 구조를 깨뜨리는 큰 가격 움직임 직전의 마지막 반대 캔들을 식별합니다. 강세 OB(녹색)는 상승 돌파 전에 형성되어 지지 영역으로 작용합니다. 약세 OB(빨간색)는 하락 돌파 전에 형성되어 저항 영역으로 작용합니다. 흐릿한 블록은 가격이 해당 영역을 다시 방문하여 소멸(미티게이션)된 것입니다.',
  'edu.indicator.fvg':
    'FVG(공정가치갭)는 연속된 세 캔들 사이에 가격 불균형(갭)이 존재하는 구간을 감지합니다. 강세 FVG는 세 번째 캔들의 저가가 첫 번째 캔들의 고가보다 높을 때 발생하며 강한 매수 압력을 나타냅니다. 약세 FVG는 세 번째 캔들의 고가가 첫 번째 캔들의 저가보다 낮을 때 발생하며 강한 매도 압력을 나타냅니다. 채워지지 않은 FVG는 가격이 되돌아오는 자석 역할을 합니다.',
  'edu.drawing.trendLine':
    '추세선은 두 개 이상의 고점이나 저점을 연결하여 추세 방향을 시각화합니다. 상승 추세선은 저점 연결, 하락 추세선은 고점 연결입니다. 추세선 이탈은 추세 전환 신호일 수 있습니다.',
  'edu.drawing.horizontalLine':
    '수평선은 특정 가격 수준을 표시합니다. 주로 지지선(가격이 더 이상 하락하지 않는 수준)과 저항선(가격이 더 이상 상승하지 않는 수준)을 표시하는 데 사용됩니다.',
  'edu.drawing.verticalLine':
    '수직선은 특정 시점을 표시합니다. 중요 이벤트(실적 발표, 경제지표 발표 등)의 시점을 기록하는 데 사용합니다.',
  'edu.drawing.ray':
    '반직선은 시작점에서 한 방향으로 무한히 연장되는 선입니다. 특정 시점부터의 추세 방향이나 가격 목표를 표시하는 데 유용합니다.',
  'edu.drawing.fibonacci':
    '피보나치 되돌림은 23.6%, 38.2%, 50%, 61.8% 수준에서 가격이 반전될 가능성이 있는 지점을 보여줍니다. 추세 후 조정 폭을 예측하는 데 사용됩니다.',
  'edu.timeframe':
    '타임프레임은 각 캔들/바가 나타내는 시간 단위입니다. 1m(1분)부터 1M(1개월)까지 선택 가능합니다. 짧은 타임프레임은 단기 트레이딩, 긴 타임프레임은 장기 투자 분석에 적합합니다.',
  'edu.alert.conditionAbove':
    '"이상" 조건은 현재 가격이 설정 가격 위로 올라갈 때 알림이 발동됩니다. 저항선 돌파나 목표가 도달을 감지하는 데 사용합니다.',
  'edu.alert.conditionBelow':
    '"이하" 조건은 현재 가격이 설정 가격 아래로 내려갈 때 알림이 발동됩니다. 지지선 이탈이나 손절가 도달을 감지하는 데 사용합니다.',
  'edu.alert.conditionCross':
    '"교차" 조건은 가격이 설정 가격을 위 또는 아래로 통과할 때 알림이 발동됩니다. 특정 가격대의 접근을 양방향으로 감지합니다.',
  'edu.watchlist':
    '관심목록은 모니터링하고 싶은 심볼을 저장하는 공간입니다. 여러 종목의 실시간 가격을 한눈에 확인하고 빠르게 차트를 전환할 수 있습니다.',
  'edu.alert':
    '알림은 특정 가격 조건이 충족될 때 통지해줍니다. 시장을 지속적으로 감시하지 않아도 중요한 가격 변동을 놓치지 않을 수 있습니다.',

  // Backtest
  'backtest.title': '백테스트',
  'backtest.strategy': '전략',
  'backtest.params': '파라미터',
  'backtest.config': '설정',
  'backtest.initialCapital': '초기 자본금',
  'backtest.commission': '수수료 (%)',
  'backtest.slippage': '슬리피지 (%)',
  'backtest.positionSize': '포지션 크기 (%)',
  'backtest.run': '백테스트 실행',
  'backtest.running': '실행 중...',
  'backtest.reset': '초기화',
  'backtest.results': '결과',
  'backtest.noResults': '백테스트를 실행하여 결과를 확인하세요',
  'backtest.netProfit': '순이익',
  'backtest.winRate': '승률',
  'backtest.totalTrades': '총 거래 수',
  'backtest.profitFactor': '수익 팩터',
  'backtest.maxDrawdown': '최대 낙폭',
  'backtest.sharpeRatio': '샤프 비율',
  'backtest.avgWin': '평균 수익',
  'backtest.avgLoss': '평균 손실',
  'backtest.largestWin': '최대 수익',
  'backtest.largestLoss': '최대 손실',
  'backtest.avgBars': '평균 보유 기간',
  'backtest.payoffRatio': '보상 비율',
  'backtest.equityCurve': '에퀴티 커브',
  'backtest.trades': '거래 내역',
  'backtest.trade.id': '#',
  'backtest.trade.side': '방향',
  'backtest.trade.entry': '진입',
  'backtest.trade.exit': '청산',
  'backtest.trade.pnl': '손익',
  'backtest.trade.bars': '봉 수',
  'backtest.trade.score': '점수',
  'backtest.trade.ob': 'OB',
  'backtest.trade.fvg': 'FVG',
  'backtest.trade.overlap': 'OL',
  'backtest.trade.weight': '가중치',
  'backtest.trade.entryScore': '진입 점수',
  'backtest.trade.exitScore': '청산 점수',
  'backtest.trade.entryTime': '진입 시간',
  'backtest.trade.exitTime': '청산 시간',
  'backtest.trade.size': '수량',
  'backtest.trade.commission': '수수료',
  'backtest.trade.holdBars': '봉',
  'backtest.trade.detail': '상세',
  'backtest.long': '롱',
  'backtest.short': '숏',
  'backtest.strategy.smaCrossover': 'SMA 크로스오버',
  'backtest.strategy.rsiOversoldOverbought': 'RSI 과매수/과매도',
  'backtest.strategy.macdCrossover': 'MACD 크로스오버',
  'backtest.strategy.bollingerBounce': '볼린저 밴드 바운스',
  'backtest.strategy.duckStrategy': 'Duck 전략 (OB + FVG)',
  'backtest.testPeriod': '테스트 기간',
  'backtest.startDate': '시작일',
  'backtest.endDate': '종료일',
  'backtest.allPeriod': '전체 기간',

  // Simulation
  'simulation.title': '시뮬레이션',
  'simulation.market': '마켓',
  'simulation.timeframe': '타임프레임',
  'simulation.loadData': '데이터 로드',
  'simulation.loadDescription': '기간과 전략을 설정한 후 데이터를 로드하여 시뮬레이션을 시작하세요.',
  'simulation.loading': '데이터 로딩 중...',
  'simulation.play': '재생',
  'simulation.pause': '일시정지',
  'simulation.stepForward': '다음',
  'simulation.stepBack': '이전',
  'simulation.reset': '초기화',
  'simulation.speed': '속도',
  'simulation.currentBar': '현재 캔들',
  'simulation.signal': '시그널',
  'simulation.noSignal': '이 캔들에 시그널 없음',
  'simulation.buy': '매수',
  'simulation.sell': '매도',
  'simulation.totalScore': '총점',
  'simulation.position': '포지션',
  'simulation.noPosition': '오픈 포지션 없음',
  'simulation.summary': '요약',
  'simulation.equity': '자산',
  'simulation.pnl': '손익',
  'simulation.recentTrades': '최근 거래',

  // Performance Panel
  'performance.overview': '개요',
  'performance.tradeList': '거래 내역',
  'performance.charts': '차트',
  'performance.profitability': '수익성',
  'performance.risk': '리스크',
  'performance.tradeStats': '거래 통계',
  'performance.netProfit': '순이익',
  'performance.netProfitPercent': '순이익 %',
  'performance.grossProfit': '총이익',
  'performance.grossLoss': '총손실',
  'performance.profitFactor': '수익 팩터',
  'performance.expectedPayoff': '기대 보상',
  'performance.returnOnCapital': '자본 수익률',
  'performance.maxDrawdown': '최대 낙폭',
  'performance.maxDrawdownPercent': '최대 낙폭 %',
  'performance.maxDrawdownDuration': '최대 낙폭 기간',
  'performance.sharpeRatio': '샤프 비율',
  'performance.sortinoRatio': '소르티노 비율',
  'performance.calmarRatio': '칼마 비율',
  'performance.winRate': '승률',
  'performance.longWinRate': '롱 승률',
  'performance.shortWinRate': '숏 승률',
  'performance.avgWin': '평균 수익',
  'performance.avgLoss': '평균 손실',
  'performance.payoffRatio': '보상 비율',
  'performance.maxConsecutiveWins': '최대 연속 수익',
  'performance.maxConsecutiveLosses': '최대 연속 손실',
  'performance.avgBarsInTrade': '평균 보유 기간',
  'performance.largestWin': '최대 수익',
  'performance.largestLoss': '최대 손실',
  'performance.totalTrades': '총 거래 수',
  'performance.winningTrades': '수익 거래',
  'performance.losingTrades': '손실 거래',
  'performance.longTrades': '롱 거래',
  'performance.shortTrades': '숏 거래',
  'performance.all': '전체',
  'performance.long': '롱',
  'performance.short': '숏',
  'performance.colId': '#',
  'performance.colSide': '방향',
  'performance.colEntryTime': '진입 시간',
  'performance.colEntryPrice': '진입가',
  'performance.colExitTime': '청산 시간',
  'performance.colExitPrice': '청산가',
  'performance.colPnl': '손익',
  'performance.colPnlPercent': '손익 %',
  'performance.colCommission': '수수료',
  'performance.colBars': '봉 수',
  'performance.equityCurve': '에퀴티 커브',
  'performance.drawdown': '낙폭',
  'performance.pnlDistribution': '손익 분포',
  'performance.cumulativePnl': '누적 손익',
  'performance.bars': '봉',

  // SL/TP
  'backtest.stopLoss': '손절 (%)',
  'backtest.takeProfit': '익절 (%)',
};
