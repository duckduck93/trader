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
import { useChartData } from '@/features/chart/hooks/useChartData';
import { useTheme } from '@/app/providers/ThemeProvider';
import { useI18n, type TranslationKey } from '@/shared/i18n';
import { BacktestEngine } from '@/core/backtest-engine';
import { createStrategy, STRATEGY_REGISTRY } from '@/core/backtest-engine/strategies';
import type { BuiltinStrategyType, BacktestResult } from '@/core/backtest-engine/types';

function asTime(t: number) {
  return t as UTCTimestamp;
}

export function BacktestPanel() {
  const { t } = useI18n();
  const { theme } = useTheme();
  const { activeSymbol, timeframe } = useAppStore();
  const { data } = useChartData(activeSymbol, timeframe);

  const {
    strategyType,
    strategyParams,
    config,
    isRunning,
    result,
    setStrategyType,
    setStrategyParams,
    updateConfig,
    setRunning,
    setResult,
    reset,
  } = useBacktestStore();

  const [activeTab, setActiveTab] = useState<'config' | 'results' | 'trades'>('config');

  const selectedMeta = STRATEGY_REGISTRY.find((s) => s.type === strategyType)!;

  const handleStrategyChange = useCallback((type: BuiltinStrategyType) => {
    const meta = STRATEGY_REGISTRY.find((s) => s.type === type)!;
    setStrategyType(type);
    setStrategyParams({ ...meta.defaultParams });
  }, [setStrategyType, setStrategyParams]);

  const handleRun = useCallback(() => {
    if (data.length === 0 || isRunning) return;
    setRunning(true);

    // Run async to not block UI
    setTimeout(() => {
      const strategy = createStrategy(strategyType, strategyParams);
      const engine = new BacktestEngine(config);
      const backtestResult = engine.run(strategy, data, {
        symbol: activeSymbol,
        timeframe,
      });
      setResult(backtestResult);
      setActiveTab('results');
    }, 10);
  }, [data, isRunning, strategyType, strategyParams, config, activeSymbol, timeframe, setRunning, setResult]);

  const strategyNameKey = `backtest.strategy.${
    strategyType === 'SMA_CROSSOVER' ? 'smaCrossover' :
    strategyType === 'RSI_OVERBOUGHT_OVERSOLD' ? 'rsiOversoldOverbought' :
    strategyType === 'MACD_CROSSOVER' ? 'macdCrossover' :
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
            strategyNameKey={strategyNameKey}
            selectedMeta={selectedMeta}
            onStrategyChange={handleStrategyChange}
            onParamChange={(key, val) => setStrategyParams({ ...strategyParams, [key]: val })}
            onConfigChange={updateConfig}
          />
        )}
        {activeTab === 'results' && (
          <ResultsTab result={result} theme={theme} />
        )}
        {activeTab === 'trades' && (
          <TradesTab result={result} />
        )}
      </div>

      {/* Run Button */}
      <div className="border-t p-3" style={{ borderColor: 'var(--border-color)' }}>
        <button
          onClick={handleRun}
          disabled={isRunning || data.length === 0}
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
  strategyNameKey: TranslationKey;
  selectedMeta: { type: BuiltinStrategyType; defaultParams: Record<string, number> };
  onStrategyChange: (type: BuiltinStrategyType) => void;
  onParamChange: (key: string, val: number) => void;
  onConfigChange: (updates: Record<string, number>) => void;
}

function ConfigTab({
  strategyType,
  strategyParams,
  config,
  onStrategyChange,
  onParamChange,
  onConfigChange,
}: ConfigTabProps) {
  const { t } = useI18n();

  return (
    <div className="space-y-4">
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
    const downsampled = [];
    for (let i = 0; i < curve.length; i += step) {
      downsampled.push({ time: asTime(curve[i].time), value: curve[i].equity });
    }
    // Always include last point
    if (curve.length > 0) {
      const last = curve[curve.length - 1];
      if (downsampled[downsampled.length - 1]?.time !== asTime(last.time)) {
        downsampled.push({ time: asTime(last.time), value: last.equity });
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

function TradesTab({ result }: { result: BacktestResult | null }) {
  const { t } = useI18n();

  if (!result || result.trades.length === 0) {
    return (
      <div className="flex h-32 items-center justify-center">
        <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>
          {t('backtest.noResults')}
        </span>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-xs" style={{ color: 'var(--text-primary)' }}>
        <thead>
          <tr style={{ color: 'var(--text-secondary)' }}>
            <th className="px-1 py-1 text-left">{t('backtest.trade.id')}</th>
            <th className="px-1 py-1 text-left">{t('backtest.trade.side')}</th>
            <th className="px-1 py-1 text-right">{t('backtest.trade.entry')}</th>
            <th className="px-1 py-1 text-right">{t('backtest.trade.exit')}</th>
            <th className="px-1 py-1 text-right">{t('backtest.trade.pnl')}</th>
            <th className="px-1 py-1 text-right">{t('backtest.trade.bars')}</th>
          </tr>
        </thead>
        <tbody>
          {result.trades.map((trade) => (
            <tr
              key={trade.id}
              className="border-t transition-colors hover:bg-[var(--bg-tertiary)]"
              style={{ borderColor: 'var(--border-color)' }}
            >
              <td className="px-1 py-1">{trade.id}</td>
              <td
                className="px-1 py-1 font-medium"
                style={{ color: trade.side === 'long' ? 'var(--up-color)' : 'var(--down-color)' }}
              >
                {trade.side === 'long' ? t('backtest.long') : t('backtest.short')}
              </td>
              <td className="px-1 py-1 text-right">{formatPrice(trade.entryPrice)}</td>
              <td className="px-1 py-1 text-right">{formatPrice(trade.exitPrice)}</td>
              <td
                className="px-1 py-1 text-right font-medium"
                style={{ color: trade.pnl >= 0 ? 'var(--up-color)' : 'var(--down-color)' }}
              >
                {trade.pnl >= 0 ? '+' : ''}{trade.pnl.toFixed(2)}
              </td>
              <td className="px-1 py-1 text-right">{trade.bars}</td>
            </tr>
          ))}
        </tbody>
      </table>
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
