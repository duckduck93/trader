import { useRef, useCallback, useEffect } from 'react';
import {
  createChart,
  CandlestickSeries,
  HistogramSeries,
  type IChartApi,
  type ISeriesApi,
  type SeriesType,
  type UTCTimestamp,
  ColorType,
} from 'lightweight-charts';
import { useTheme } from '@/app/providers/ThemeProvider';
import { useI18n } from '@/shared/i18n';
import { useSimulationStore } from '@/shared/stores/simulationStore';
import { fetchKlinesRange } from '@/shared/api/binance';
import type { Timeframe } from '@/shared/types/market';
import { createStrategy } from '@/core/backtest-engine/strategies';
import { SimulationEngine } from '@/core/backtest-engine/SimulationEngine';
import { TradeMarkerPrimitive } from '@/core/backtest-engine/TradeMarkerPrimitive';
import { SimulationConfig } from './SimulationConfig';
import { PlaybackControls } from './PlaybackControls';
import { ScorePanel } from './ScorePanel';

function asTime(t: number): UTCTimestamp {
  return t as UTCTimestamp;
}

export function BacktestSimulationPage() {
  const { theme } = useTheme();
  const { t } = useI18n();

  const {
    status,
    speed,
    currentIndex,
    totalBars,
    strategyType,
    strategyParams,
    config,
    startDate,
    endDate,
    symbol,
    timeframe,
    currentBar,
    currentSignal,
    currentPosition,
    currentEquity,
    trades,
    visibleData,
    setStatus,
    setSpeed,
    updateSimulationState,
    reset,
  } = useSimulationStore();

  // Refs
  const chartContainerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const mainSeriesRef = useRef<ISeriesApi<SeriesType> | null>(null);
  const volumeSeriesRef = useRef<ISeriesApi<SeriesType> | null>(null);
  const engineRef = useRef<SimulationEngine | null>(null);
  const intervalRef = useRef<number | null>(null);
  const tradeMarkerRef = useRef<TradeMarkerPrimitive | null>(null);

  // Initialize chart
  useEffect(() => {
    if (!chartContainerRef.current) return;

    const isDark = theme === 'dark';
    const chart = createChart(chartContainerRef.current, {
      layout: {
        background: { type: ColorType.Solid, color: isDark ? '#131722' : '#ffffff' },
        textColor: isDark ? '#d1d4dc' : '#131722',
        fontFamily: "'Inter', sans-serif",
      },
      grid: {
        vertLines: { color: isDark ? '#1e222d' : '#f0f3fa' },
        horzLines: { color: isDark ? '#1e222d' : '#f0f3fa' },
      },
      crosshair: { mode: 0 },
      rightPriceScale: { borderColor: isDark ? '#363a45' : '#d6d8e0' },
      timeScale: {
        borderColor: isDark ? '#363a45' : '#d6d8e0',
        timeVisible: true,
        secondsVisible: false,
      },
      width: chartContainerRef.current.clientWidth,
      height: chartContainerRef.current.clientHeight,
    });

    chartRef.current = chart;

    const mainSeries = chart.addSeries(CandlestickSeries, {
      upColor: '#26a69a',
      downColor: '#ef5350',
      borderDownColor: '#ef5350',
      borderUpColor: '#26a69a',
      wickDownColor: '#ef5350',
      wickUpColor: '#26a69a',
    });
    mainSeriesRef.current = mainSeries;

    const volumeSeries = chart.addSeries(HistogramSeries, {
      priceFormat: { type: 'volume' },
      priceScaleId: 'volume',
    });
    chart.priceScale('volume').applyOptions({
      scaleMargins: { top: 0.8, bottom: 0 },
    });
    volumeSeriesRef.current = volumeSeries;

    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        chart.applyOptions({
          width: entry.contentRect.width,
          height: entry.contentRect.height,
        });
      }
    });
    observer.observe(chartContainerRef.current);

    return () => {
      observer.disconnect();
      chart.remove();
      chartRef.current = null;
      mainSeriesRef.current = null;
      volumeSeriesRef.current = null;
    };
  }, [theme]);

  // Update chart data when visibleData changes
  useEffect(() => {
    if (!mainSeriesRef.current || !volumeSeriesRef.current) return;

    const ohlcData = visibleData.map((d) => ({
      time: asTime(d.time),
      open: d.open,
      high: d.high,
      low: d.low,
      close: d.close,
    }));

    const volData = visibleData.map((d) => ({
      time: asTime(d.time),
      value: d.volume,
      color: d.close >= d.open ? 'rgba(38,166,154,0.3)' : 'rgba(239,83,80,0.3)',
    }));

    mainSeriesRef.current.setData(ohlcData);
    volumeSeriesRef.current.setData(volData);

    // Update trade markers
    if (mainSeriesRef.current && trades.length > 0) {
      if (tradeMarkerRef.current) {
        mainSeriesRef.current.detachPrimitive(tradeMarkerRef.current);
      }
      const marker = new TradeMarkerPrimitive(trades);
      mainSeriesRef.current.attachPrimitive(marker);
      tradeMarkerRef.current = marker;
    } else if (tradeMarkerRef.current && mainSeriesRef.current) {
      mainSeriesRef.current.detachPrimitive(tradeMarkerRef.current);
      tradeMarkerRef.current = null;
    }
  }, [visibleData, trades]);

  // Auto-scroll to latest bar
  useEffect(() => {
    if (!chartRef.current || visibleData.length === 0) return;
    chartRef.current.timeScale().scrollToPosition(2, false);
  }, [visibleData]);

  // Load data and initialize simulation
  const handleLoadData = useCallback(async () => {
    if (!startDate || !endDate) return;

    setStatus('loading');
    reset();
    setStatus('loading');

    try {
      const startMs = new Date(startDate).getTime();
      const endMs = new Date(endDate + 'T23:59:59').getTime();

      if (startMs >= endMs) {
        setStatus('idle');
        return;
      }

      const data = await fetchKlinesRange(symbol, timeframe as Timeframe, startMs, endMs);

      if (data.length === 0) {
        setStatus('idle');
        return;
      }

      const strategy = createStrategy(strategyType, strategyParams);
      const engine = new SimulationEngine(config);
      engine.init(strategy, data);
      engineRef.current = engine;

      updateSimulationState({
        currentIndex: -1,
        totalBars: data.length,
        bar: null,
        signal: null,
        position: null,
        equity: config.initialCapital,
        trades: [],
        equityCurve: [],
        visibleData: [],
        isFinished: false,
      });

      setStatus('ready');
    } catch (err) {
      console.error('Failed to load simulation data:', err);
      setStatus('idle');
    }
  }, [startDate, endDate, symbol, timeframe, strategyType, strategyParams, config, setStatus, reset, updateSimulationState]);

  // Step forward
  const handleStepForward = useCallback(() => {
    if (!engineRef.current) return;
    const state = engineRef.current.step();
    updateSimulationState(state);
    if (state.isFinished) {
      setStatus('finished');
    }
  }, [updateSimulationState, setStatus]);

  // Step back
  const handleStepBack = useCallback(() => {
    if (!engineRef.current) return;
    const state = engineRef.current.stepBack();
    updateSimulationState(state);
    setStatus('paused');
  }, [updateSimulationState, setStatus]);

  // Seek
  const handleSeek = useCallback((index: number) => {
    if (!engineRef.current) return;
    const state = engineRef.current.seekTo(index);
    updateSimulationState(state);
    if (state.isFinished) {
      setStatus('finished');
    } else {
      setStatus('paused');
    }
  }, [updateSimulationState, setStatus]);

  // Play
  const handlePlay = useCallback(() => {
    if (!engineRef.current) return;
    setStatus('playing');
  }, [setStatus]);

  // Pause
  const handlePause = useCallback(() => {
    setStatus('paused');
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, [setStatus]);

  // Reset simulation
  const handleReset = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    if (engineRef.current) {
      engineRef.current.seekTo(-1);
    }
    engineRef.current = null;

    // Clear trade markers
    if (tradeMarkerRef.current && mainSeriesRef.current) {
      mainSeriesRef.current.detachPrimitive(tradeMarkerRef.current);
      tradeMarkerRef.current = null;
    }

    reset();
  }, [reset]);

  // Playback loop
  useEffect(() => {
    if (status !== 'playing') {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      return;
    }

    const delay = Math.max(50, 500 / speed);
    intervalRef.current = window.setInterval(() => {
      if (!engineRef.current) return;
      const state = engineRef.current.step();
      updateSimulationState(state);
      if (state.isFinished) {
        setStatus('finished');
        if (intervalRef.current) {
          clearInterval(intervalRef.current);
          intervalRef.current = null;
        }
      }
    }, delay);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [status, speed, updateSimulationState, setStatus]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);

  const canLoad = !!startDate && !!endDate && status !== 'loading';

  return (
    <div className="flex h-full w-full overflow-hidden">
      {/* Left: Config panel */}
      <SimulationConfig />

      {/* Center: Chart + Controls */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Load bar */}
        {status === 'idle' && (
          <div
            className="flex items-center justify-center gap-3 border-b px-4 py-2"
            style={{ borderColor: 'var(--border-color)', background: 'var(--bg-secondary)' }}
          >
            <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>
              {t('simulation.loadDescription')}
            </span>
            <button
              onClick={handleLoadData}
              disabled={!canLoad}
              className="rounded-md px-4 py-1.5 text-xs font-medium cursor-pointer transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              style={{ background: 'var(--accent-color)', color: '#fff' }}
            >
              {t('simulation.loadData')}
            </button>
          </div>
        )}

        {status === 'loading' && (
          <div
            className="flex items-center justify-center border-b px-4 py-2"
            style={{ borderColor: 'var(--border-color)', background: 'var(--bg-secondary)' }}
          >
            <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>
              {t('simulation.loading')}
            </span>
          </div>
        )}

        {/* Chart */}
        <div ref={chartContainerRef} className="flex-1" />

        {/* Playback Controls */}
        {(status !== 'idle' && status !== 'loading') && (
          <PlaybackControls
            status={status}
            speed={speed}
            currentIndex={currentIndex}
            totalBars={totalBars}
            onPlay={handlePlay}
            onPause={handlePause}
            onStepForward={handleStepForward}
            onStepBack={handleStepBack}
            onSeek={handleSeek}
            onSpeedChange={setSpeed}
            onReset={handleReset}
          />
        )}
      </div>

      {/* Right: Score panel */}
      {status !== 'idle' && (
        <ScorePanel
          currentBar={currentBar}
          currentSignal={currentSignal}
          currentPosition={currentPosition}
          currentEquity={currentEquity}
          initialCapital={config.initialCapital}
          trades={trades}
          currentIndex={currentIndex}
        />
      )}
    </div>
  );
}
