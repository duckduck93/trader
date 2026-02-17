import { useState, useCallback, useEffect, useRef } from 'react';
import {
  createChart,
  LineSeries,
  type IChartApi,
  type UTCTimestamp,
  ColorType,
} from 'lightweight-charts';
import { useBacktestStore } from '@/shared/stores/backtestStore';
import { useAppStore } from '@/shared/stores/appStore';
import { useTheme } from '@/app/providers/ThemeProvider';
import { fetchKlinesRange } from '@/shared/api/binance';
import { useI18n, type TranslationKey } from '@/shared/i18n';
import { BacktestEngine } from '@/core/backtest-engine';
import { createStrategy, STRATEGY_REGISTRY } from '@/core/backtest-engine/strategies';
import type { BuiltinStrategyType, BacktestResult, ScoreDetail, ScoreComponent } from '@/core/backtest-engine/types';

function asTime(t: number) {
  return t as UTCTimestamp;
}

export function BacktestPanel() {
  const { t } = useI18n();
  const { theme } = useTheme();
  const { activeSymbol, timeframe } = useAppStore();

  const {
    strategyType,
    strategyParams,
    config,
    startDate,
    endDate,
    isRunning,
    result,
    setStrategyType,
    setStrategyParams,
    updateConfig,
    setStartDate,
    setEndDate,
    setRunning,
    setResult,
    setHighlightedTradeId,
    reset,
  } = useBacktestStore();

  const [activeTab, setActiveTab] = useState<'config' | 'results' | 'trades'>('config');

  const selectedMeta = STRATEGY_REGISTRY.find((s) => s.type === strategyType)!;

  const handleStrategyChange = useCallback((type: BuiltinStrategyType) => {
    const meta = STRATEGY_REGISTRY.find((s) => s.type === type)!;
    setStrategyType(type);
    setStrategyParams({ ...meta.defaultParams });
  }, [setStrategyType, setStrategyParams]);

  const handleRun = useCallback(async () => {
    if (isRunning) return;
    if (!startDate || !endDate) return;

    setRunning(true);

    try {
      const startMs = new Date(startDate).getTime();
      const endMs = new Date(endDate + 'T23:59:59').getTime();

      if (startMs >= endMs) {
        setRunning(false);
        return;
      }

      const fetchedData = await fetchKlinesRange(activeSymbol, timeframe, startMs, endMs);

      if (fetchedData.length === 0) {
        setRunning(false);
        return;
      }

      const strategy = createStrategy(strategyType, strategyParams);
      const engine = new BacktestEngine(config);
      const backtestResult = engine.run(strategy, fetchedData, {
        symbol: activeSymbol,
        timeframe,
      });
      setResult(backtestResult);
      setActiveTab('results');
    } catch (err) {
      console.error('Backtest fetch failed:', err);
      setRunning(false);
    }
  }, [isRunning, strategyType, strategyParams, config, startDate, endDate, activeSymbol, timeframe, setRunning, setResult]);

  const strategyNameKey = `backtest.strategy.${
    strategyType === 'SMA_CROSSOVER' ? 'smaCrossover' :
    strategyType === 'RSI_OVERBOUGHT_OVERSOLD' ? 'rsiOversoldOverbought' :
    strategyType === 'MACD_CROSSOVER' ? 'macdCrossover' :
    strategyType === 'DUCK_STRATEGY' ? 'duckStrategy' :
    'bollingerBounce'
  }` as TranslationKey;

  return (
    <div
      className="flex h-full flex-col border-l"
      style={{ borderColor: 'var(--border-color)', width: '320px', background: 'var(--bg-secondary)' }}
    >
      {/* Header */}
      <div
        className="flex items-center justify-between border-b px-3 py-2"
        style={{ borderColor: 'var(--border-color)' }}
      >
        <span className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
          {t('backtest.title')}
        </span>
        <button
          onClick={reset}
          className="text-xs cursor-pointer hover:underline"
          style={{ color: 'var(--text-secondary)' }}
        >
          {t('backtest.reset')}
        </button>
      </div>

      {/* Tabs */}
      <div className="flex border-b" style={{ borderColor: 'var(--border-color)' }}>
        {(['config', 'results', 'trades'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className="flex-1 py-1.5 text-xs font-medium cursor-pointer transition-colors"
            style={{
              color: activeTab === tab ? 'var(--accent-color)' : 'var(--text-secondary)',
              borderBottom: activeTab === tab ? '2px solid var(--accent-color)' : '2px solid transparent',
            }}
          >
            {tab === 'config' ? t('backtest.config') :
             tab === 'results' ? t('backtest.results') :
             t('backtest.trades')}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-3">
        {activeTab === 'config' && (
          <ConfigTab
            strategyType={strategyType}
            strategyParams={strategyParams}
            config={config}
            startDate={startDate}
            endDate={endDate}
            strategyNameKey={strategyNameKey}
            selectedMeta={selectedMeta}
            onStrategyChange={handleStrategyChange}
            onParamChange={(key, val) => setStrategyParams({ ...strategyParams, [key]: val })}
            onConfigChange={updateConfig}
            onStartDateChange={setStartDate}
            onEndDateChange={setEndDate}
          />
        )}
        {activeTab === 'results' && (
          <ResultsTab result={result} theme={theme} />
        )}
        {activeTab === 'trades' && (
          <TradesTab result={result} onTradeClick={setHighlightedTradeId} />
        )}
      </div>

      {/* Run Button */}
      <div className="border-t p-3" style={{ borderColor: 'var(--border-color)' }}>
        <button
          onClick={handleRun}
          disabled={isRunning || !startDate || !endDate}
          className="w-full rounded-md py-2 text-sm font-medium cursor-pointer transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          style={{
            background: 'var(--accent-color)',
            color: '#fff',
          }}
        >
          {isRunning ? t('backtest.running') : t('backtest.run')}
        </button>
      </div>
    </div>
  );
}

// ── Config Tab ──────────────────────────────────────────────────

interface ConfigTabProps {
  strategyType: BuiltinStrategyType;
  strategyParams: Record<string, number>;
  config: { initialCapital: number; commissionPercent: number; slippagePercent: number; defaultQty: number };
  startDate: string;
  endDate: string;
  strategyNameKey: TranslationKey;
  selectedMeta: { type: BuiltinStrategyType; defaultParams: Record<string, number> };
  onStrategyChange: (type: BuiltinStrategyType) => void;
  onParamChange: (key: string, val: number) => void;
  onConfigChange: (updates: Record<string, number>) => void;
  onStartDateChange: (date: string) => void;
  onEndDateChange: (date: string) => void;
}

function ConfigTab({
  strategyType,
  strategyParams,
  config,
  startDate,
  endDate,
  onStrategyChange,
  onParamChange,
  onConfigChange,
  onStartDateChange,
  onEndDateChange,
}: ConfigTabProps) {
  const { t } = useI18n();

  return (
    <div className="space-y-4">
      {/* Test Period */}
      <Section title={t('backtest.testPeriod')}>
        <div className="mb-2">
          <label className="mb-0.5 block text-xs" style={{ color: 'var(--text-secondary)' }}>
            {t('backtest.startDate')}
          </label>
          <input
            type="date"
            value={startDate}
            onChange={(e) => onStartDateChange(e.target.value)}
            className="w-full rounded-md border px-2 py-1 text-xs"
            style={{
              background: 'var(--bg-primary)',
              borderColor: 'var(--border-color)',
              color: 'var(--text-primary)',
              colorScheme: 'dark',
            }}
          />
        </div>
        <div className="mb-2">
          <label className="mb-0.5 block text-xs" style={{ color: 'var(--text-secondary)' }}>
            {t('backtest.endDate')}
          </label>
          <input
            type="date"
            value={endDate}
            onChange={(e) => onEndDateChange(e.target.value)}
            className="w-full rounded-md border px-2 py-1 text-xs"
            style={{
              background: 'var(--bg-primary)',
              borderColor: 'var(--border-color)',
              color: 'var(--text-primary)',
              colorScheme: 'dark',
            }}
          />
        </div>
        {(startDate || endDate) && (
          <button
            onClick={() => { onStartDateChange(''); onEndDateChange(''); }}
            className="text-xs cursor-pointer hover:underline"
            style={{ color: 'var(--accent-color)' }}
          >
            {t('backtest.allPeriod')}
          </button>
        )}
      </Section>

      {/* Strategy Selection */}
      <Section title={t('backtest.strategy')}>
        <select
          value={strategyType}
          onChange={(e) => onStrategyChange(e.target.value as BuiltinStrategyType)}
          className="w-full rounded-md border px-2 py-1.5 text-xs"
          style={{
            background: 'var(--bg-primary)',
            borderColor: 'var(--border-color)',
            color: 'var(--text-primary)',
          }}
        >
          {STRATEGY_REGISTRY.map((s) => {
            const key = `backtest.strategy.${
              s.type === 'SMA_CROSSOVER' ? 'smaCrossover' :
              s.type === 'RSI_OVERBOUGHT_OVERSOLD' ? 'rsiOversoldOverbought' :
              s.type === 'MACD_CROSSOVER' ? 'macdCrossover' :
              s.type === 'DUCK_STRATEGY' ? 'duckStrategy' :
              'bollingerBounce'
            }` as TranslationKey;
            return (
              <option key={s.type} value={s.type}>
                {t(key)}
              </option>
            );
          })}
        </select>
        <p className="mt-1 text-xs" style={{ color: 'var(--text-secondary)' }}>
          {STRATEGY_REGISTRY.find((s) => s.type === strategyType)?.description}
        </p>
      </Section>

      {/* Strategy Params */}
      <Section title={t('backtest.params')}>
        {Object.entries(strategyParams).map(([key, value]) => {
          const strategy = createStrategy(strategyType, strategyParams);
          const paramMeta = strategy.params[key];
          return (
            <div key={key} className="mb-2">
              <label className="mb-0.5 block text-xs" style={{ color: 'var(--text-secondary)' }}>
                {paramMeta?.label ?? key}
              </label>
              <input
                type="number"
                value={value}
                min={paramMeta?.min}
                max={paramMeta?.max}
                step={paramMeta?.step}
                onChange={(e) => onParamChange(key, Number(e.target.value))}
                className="w-full rounded-md border px-2 py-1 text-xs"
                style={{
                  background: 'var(--bg-primary)',
                  borderColor: 'var(--border-color)',
                  color: 'var(--text-primary)',
                }}
              />
            </div>
          );
        })}
      </Section>

      {/* Backtest Config */}
      <Section title={t('backtest.config')}>
        <ConfigInput
          label={t('backtest.initialCapital')}
          value={config.initialCapital}
          onChange={(v) => onConfigChange({ initialCapital: v })}
          step={1000}
          min={100}
        />
        <ConfigInput
          label={t('backtest.commission')}
          value={config.commissionPercent}
          onChange={(v) => onConfigChange({ commissionPercent: v })}
          step={0.01}
          min={0}
          max={5}
        />
        <ConfigInput
          label={t('backtest.slippage')}
          value={config.slippagePercent}
          onChange={(v) => onConfigChange({ slippagePercent: v })}
          step={0.01}
          min={0}
          max={5}
        />
        <ConfigInput
          label={t('backtest.positionSize')}
          value={config.defaultQty}
          onChange={(v) => onConfigChange({ defaultQty: v })}
          step={5}
          min={1}
          max={100}
        />
      </Section>
    </div>
  );
}

// ── Results Tab ─────────────────────────────────────────────────

function ResultsTab({ result, theme }: { result: BacktestResult | null; theme: string }) {
  const { t } = useI18n();

  if (!result) {
    return (
      <div className="flex h-32 items-center justify-center">
        <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>
          {t('backtest.noResults')}
        </span>
      </div>
    );
  }

  const metrics = [
    { label: t('backtest.netProfit'), value: `$${result.netProfit.toFixed(2)}`, color: result.netProfit >= 0 ? 'var(--up-color)' : 'var(--down-color)' },
    { label: t('backtest.winRate'), value: `${result.winRate.toFixed(1)}%` },
    { label: t('backtest.totalTrades'), value: `${result.totalTrades}` },
    { label: t('backtest.profitFactor'), value: result.profitFactor === Infinity ? '∞' : result.profitFactor.toFixed(2) },
    { label: t('backtest.maxDrawdown'), value: `$${result.maxDrawdown.toFixed(2)}`, color: 'var(--down-color)' },
    { label: t('backtest.sharpeRatio'), value: result.sharpeRatio.toFixed(2) },
    { label: t('backtest.avgWin'), value: `$${result.avgWin.toFixed(2)}`, color: 'var(--up-color)' },
    { label: t('backtest.avgLoss'), value: `$${result.avgLoss.toFixed(2)}`, color: 'var(--down-color)' },
    { label: t('backtest.largestWin'), value: `$${result.largestWin.toFixed(2)}`, color: 'var(--up-color)' },
    { label: t('backtest.largestLoss'), value: `$${result.largestLoss.toFixed(2)}`, color: 'var(--down-color)' },
    { label: t('backtest.avgBars'), value: result.avgBarsInTrade.toFixed(1) },
    { label: t('backtest.payoffRatio'), value: result.payoffRatio === Infinity ? '∞' : result.payoffRatio.toFixed(2) },
  ];

  return (
    <div className="space-y-4">
      {/* Metrics Grid */}
      <div className="grid grid-cols-2 gap-2">
        {metrics.map((m) => (
          <div
            key={m.label}
            className="rounded-md p-2"
            style={{ background: 'var(--bg-primary)' }}
          >
            <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>{m.label}</div>
            <div
              className="text-sm font-semibold"
              style={{ color: m.color ?? 'var(--text-primary)' }}
            >
              {m.value}
            </div>
          </div>
        ))}
      </div>

      {/* Equity Curve */}
      <Section title={t('backtest.equityCurve')}>
        <EquityChart result={result} theme={theme} />
      </Section>
    </div>
  );
}

// ── Equity Chart ────────────────────────────────────────────────

function EquityChart({ result, theme }: { result: BacktestResult; theme: string }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);

  useEffect(() => {
    if (!containerRef.current || result.equityCurve.length === 0) return;

    const isDark = theme === 'dark';
    const chart = createChart(containerRef.current, {
      layout: {
        background: { type: ColorType.Solid, color: isDark ? '#131722' : '#ffffff' },
        textColor: isDark ? '#d1d4dc' : '#131722',
        fontFamily: "'Inter', sans-serif",
        fontSize: 10,
      },
      grid: {
        vertLines: { color: isDark ? '#1e222d' : '#f0f3fa' },
        horzLines: { color: isDark ? '#1e222d' : '#f0f3fa' },
      },
      rightPriceScale: {
        borderColor: isDark ? '#363a45' : '#d6d8e0',
      },
      timeScale: {
        borderColor: isDark ? '#363a45' : '#d6d8e0',
        timeVisible: true,
      },
      width: containerRef.current.clientWidth,
      height: 150,
      crosshair: { mode: 0 },
    });

    chartRef.current = chart;

    const series = chart.addSeries(LineSeries, {
      color: '#2196f3',
      lineWidth: 2,
      priceFormat: { type: 'price', precision: 2, minMove: 0.01 },
    });

    // Downsample if too many points
    const curve = result.equityCurve;
    const maxPoints = 500;
    const step = curve.length > maxPoints ? Math.floor(curve.length / maxPoints) : 1;
    const downsampled: { time: UTCTimestamp; value: number }[] = [];
    for (let i = 0; i < curve.length; i += step) {
      const time = asTime(curve[i].time);
      if (downsampled.length === 0 || downsampled[downsampled.length - 1].time < time) {
        downsampled.push({ time, value: curve[i].equity });
      }
    }
    // Always include last point
    if (curve.length > 0) {
      const last = curve[curve.length - 1];
      const lastTime = asTime(last.time);
      if (downsampled.length === 0 || downsampled[downsampled.length - 1].time < lastTime) {
        downsampled.push({ time: lastTime, value: last.equity });
      }
    }

    series.setData(downsampled);
    chart.timeScale().fitContent();

    // Add initial capital reference line
    series.createPriceLine({
      price: result.config.initialCapital,
      color: isDark ? '#555' : '#ccc',
      lineWidth: 1,
      lineStyle: 2,
      axisLabelVisible: false,
    });

    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        chart.applyOptions({ width: entry.contentRect.width });
      }
    });
    observer.observe(containerRef.current);

    return () => {
      observer.disconnect();
      chart.remove();
      chartRef.current = null;
    };
  }, [result, theme]);

  return <div ref={containerRef} className="w-full" style={{ height: '150px' }} />;
}

// ── Trades Tab ──────────────────────────────────────────────────

function formatDateTime(timestamp: number): string {
  const d = new Date(timestamp * 1000);
  const pad = (n: number) => n.toString().padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function TradesTab({ result, onTradeClick }: { result: BacktestResult | null; onTradeClick: (id: number | null) => void }) {
  const { t } = useI18n();
  const highlightedTradeId = useBacktestStore((s) => s.highlightedTradeId);
  const [expandedId, setExpandedId] = useState<number | null>(null);

  if (!result || result.trades.length === 0) {
    return (
      <div className="flex h-32 items-center justify-center">
        <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>
          {t('backtest.noResults')}
        </span>
      </div>
    );
  }

  const hasScores = result.trades.some((tr) => tr.entryScoreDetails || tr.exitScoreDetails);
  // Compute max score across all trades for bar scaling
  const maxScore = hasScores
    ? Math.max(...result.trades.map((tr) => Math.max(
        tr.entryScoreDetails?.total ?? 0,
        tr.exitScoreDetails?.total ?? 0,
      )))
    : 100;

  return (
    <div className="space-y-1">
      {result.trades.map((trade) => {
        const isHighlighted = highlightedTradeId === trade.id;
        const isExpanded = expandedId === trade.id;
        const entry = trade.entryScoreDetails;
        const exit = trade.exitScoreDetails;

        return (
          <div
            key={trade.id}
            className="rounded-md border transition-colors"
            style={{
              borderColor: isHighlighted ? 'var(--accent-color)' : 'var(--border-color)',
              background: isHighlighted ? 'var(--bg-tertiary)' : 'var(--bg-primary)',
            }}
          >
            {/* Compact row */}
            <div
              className="flex items-center gap-1.5 px-2 py-1.5 cursor-pointer text-xs"
              onClick={() => onTradeClick(isHighlighted ? null : trade.id)}
            >
              <span style={{ color: 'var(--text-secondary)' }}>#{trade.id}</span>
              <span
                className="font-semibold"
                style={{ color: trade.side === 'long' ? 'var(--up-color)' : 'var(--down-color)' }}
              >
                {trade.side === 'long' ? t('backtest.long') : t('backtest.short')}
              </span>
              <span
                className="rounded px-1 py-0.5 text-[10px]"
                style={{ color: 'var(--text-secondary)', background: 'var(--bg-secondary)' }}
              >
                {trade.bars}{t('backtest.trade.holdBars')}
              </span>
              <span className="flex-1 text-right" style={{ color: 'var(--text-secondary)' }}>
                {formatPrice(trade.entryPrice)}<span style={{ opacity: 0.5 }}>{' \u2192 '}</span>{formatPrice(trade.exitPrice)}
              </span>
              <span
                className="min-w-[60px] text-right font-semibold"
                style={{ color: trade.pnl >= 0 ? 'var(--up-color)' : 'var(--down-color)' }}
              >
                {trade.pnl >= 0 ? '+' : ''}{trade.pnl.toFixed(2)}
              </span>
              <span
                className="min-w-[48px] text-right text-[10px]"
                style={{ color: trade.pnlPercent >= 0 ? 'var(--up-color)' : 'var(--down-color)', opacity: 0.8 }}
              >
                ({trade.pnlPercent >= 0 ? '+' : ''}{trade.pnlPercent.toFixed(2)}%)
              </span>
            </div>

            {/* Expand toggle row */}
            <div
              className="flex items-center justify-between border-t px-2 py-0.5"
              style={{ borderColor: 'var(--border-color)', opacity: 0.7 }}
            >
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setExpandedId(isExpanded ? null : trade.id);
                }}
                className="cursor-pointer text-[10px] hover:underline"
                style={{ color: 'var(--text-secondary)' }}
              >
                {isExpanded ? '\u25B2' : '\u25BC'} {t('backtest.trade.detail')}
              </button>
              {hasScores && entry && (
                <span
                  className="rounded px-1.5 py-0.5 font-bold text-[10px]"
                  style={{
                    color: 'var(--accent-color)',
                    background: 'var(--bg-secondary)',
                    border: '1px solid var(--border-color)',
                  }}
                >
                  {t('backtest.trade.score')} {entry.total}
                </span>
              )}
            </div>

            {/* Expandable detail */}
            {isExpanded && (
              <div
                className="border-t px-2 py-2 space-y-2"
                style={{ borderColor: 'var(--border-color)' }}
              >
                {/* Trade info grid */}
                <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-[10px]">
                  <div>
                    <span style={{ color: 'var(--text-secondary)' }}>{t('backtest.trade.entryTime')}</span>
                    <div style={{ color: 'var(--text-primary)' }}>{formatDateTime(trade.entryTime)}</div>
                  </div>
                  <div>
                    <span style={{ color: 'var(--text-secondary)' }}>{t('backtest.trade.exitTime')}</span>
                    <div style={{ color: 'var(--text-primary)' }}>{formatDateTime(trade.exitTime)}</div>
                  </div>
                  <div>
                    <span style={{ color: 'var(--text-secondary)' }}>{t('backtest.trade.size')}</span>
                    <div style={{ color: 'var(--text-primary)' }}>{trade.size.toFixed(6)}</div>
                  </div>
                  <div>
                    <span style={{ color: 'var(--text-secondary)' }}>{t('backtest.trade.commission')}</span>
                    <div style={{ color: 'var(--down-color)' }}>-${trade.commission.toFixed(4)}</div>
                  </div>
                </div>

                {/* Score breakdown */}
                {hasScores && entry && (
                  <ScoreBreakdown
                    label={t('backtest.trade.entryScore')}
                    labelColor="var(--up-color)"
                    detail={entry}
                    maxScore={maxScore}
                  />
                )}
                {hasScores && exit && (
                  <ScoreBreakdown
                    label={t('backtest.trade.exitScore')}
                    labelColor="var(--down-color)"
                    detail={exit}
                    maxScore={maxScore}
                  />
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

// ── Score Breakdown with Bars ───────────────────────────────────

function ScoreBreakdown({
  label,
  labelColor,
  detail,
  maxScore,
}: {
  label: string;
  labelColor: string;
  detail: ScoreDetail;
  maxScore: number;
}) {
  const { t } = useI18n();
  const barMax = Math.max(maxScore, 1);

  return (
    <div className="text-[10px]">
      <div className="mb-1 flex items-center justify-between">
        <span className="font-semibold" style={{ color: labelColor }}>{label}</span>
        <span className="font-bold" style={{ color: 'var(--text-primary)' }}>{detail.total}</span>
      </div>
      <div className="space-y-1">
        <ScoreBar
          label={t('backtest.trade.ob')}
          comp={detail.ob}
          maxScore={barMax}
          color="#f59e0b"
        />
        <ScoreBar
          label={t('backtest.trade.fvg')}
          comp={detail.fvg}
          maxScore={barMax}
          color="#8b5cf6"
        />
        {detail.overlap > 0 && (
          <div className="flex items-center gap-1.5">
            <span className="w-7 text-right" style={{ color: 'var(--text-secondary)' }}>
              {t('backtest.trade.overlap')}
            </span>
            <div className="flex-1 flex items-center gap-1">
              <div
                className="h-3 rounded-sm"
                style={{
                  width: `${Math.min((detail.overlap / barMax) * 100, 100)}%`,
                  minWidth: '4px',
                  background: 'var(--accent-color)',
                  opacity: 0.7,
                }}
              />
            </div>
            <span className="w-10 text-right font-medium" style={{ color: 'var(--accent-color)' }}>
              +{detail.overlap}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

function ScoreBar({
  label,
  comp,
  maxScore,
  color,
}: {
  label: string;
  comp: ScoreComponent;
  maxScore: number;
  color: string;
}) {
  const barPercent = Math.min((comp.weighted / maxScore) * 100, 100);
  const hasWeight = comp.weight > 0;

  return (
    <div className="flex items-center gap-1.5">
      <span className="w-7 text-right" style={{ color: 'var(--text-secondary)' }}>
        {label}
      </span>
      <div className="flex-1 relative h-3 rounded-sm overflow-hidden" style={{ background: 'var(--bg-secondary)' }}>
        <div
          className="absolute inset-y-0 left-0 rounded-sm transition-all"
          style={{
            width: `${barPercent}%`,
            minWidth: hasWeight ? '4px' : '0px',
            background: color,
            opacity: 0.8,
          }}
        />
      </div>
      <span className="w-10 text-right font-medium" style={{ color: hasWeight ? 'var(--text-primary)' : 'var(--text-secondary)' }}>
        {comp.weighted}
      </span>
      {hasWeight && (
        <span className="w-11 text-right" style={{ color: 'var(--text-secondary)', fontSize: '9px' }}>
          {'\u00D7'}{comp.weight.toFixed(2)}
        </span>
      )}
      {!hasWeight && (
        <span className="w-11" />
      )}
    </div>
  );
}

// ── Shared Components ───────────────────────────────────────────

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="mb-1.5 text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
        {title}
      </div>
      {children}
    </div>
  );
}

function ConfigInput({
  label,
  value,
  onChange,
  step = 1,
  min,
  max,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  step?: number;
  min?: number;
  max?: number;
}) {
  return (
    <div className="mb-2">
      <label className="mb-0.5 block text-xs" style={{ color: 'var(--text-secondary)' }}>
        {label}
      </label>
      <input
        type="number"
        value={value}
        step={step}
        min={min}
        max={max}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full rounded-md border px-2 py-1 text-xs"
        style={{
          background: 'var(--bg-primary)',
          borderColor: 'var(--border-color)',
          color: 'var(--text-primary)',
        }}
      />
    </div>
  );
}

function formatPrice(price: number): string {
  if (price >= 1000) return price.toFixed(2);
  if (price >= 1) return price.toFixed(4);
  return price.toFixed(6);
}
