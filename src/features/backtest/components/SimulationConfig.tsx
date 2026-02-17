import { useI18n } from '@/shared/i18n';
import type { TranslationKey } from '@/shared/i18n';
import { useSimulationStore } from '@/shared/stores/simulationStore';
import { STRATEGY_REGISTRY, createStrategy } from '@/core/backtest-engine/strategies';
import type { BuiltinStrategyType } from '@/core/backtest-engine/types';

const TIMEFRAMES = ['1m', '3m', '5m', '15m', '30m', '1h', '2h', '4h', '6h', '8h', '12h', '1d', '3d', '1w', '1M'];

export function SimulationConfig() {
  const { t } = useI18n();
  const {
    strategyType,
    strategyParams,
    config,
    startDate,
    endDate,
    symbol,
    timeframe,
    status,
    setStrategyType,
    setStrategyParams,
    updateConfig,
    setStartDate,
    setEndDate,
    setSymbol,
    setTimeframe,
  } = useSimulationStore();

  const isLocked = status === 'playing' || status === 'loading';

  const handleStrategyChange = (type: BuiltinStrategyType) => {
    const meta = STRATEGY_REGISTRY.find((s) => s.type === type)!;
    setStrategyType(type);
    setStrategyParams({ ...meta.defaultParams });
  };

  return (
    <div
      className="flex flex-col h-full overflow-y-auto border-r"
      style={{
        borderColor: 'var(--border-color)',
        background: 'var(--bg-secondary)',
        width: '260px',
        minWidth: '260px',
      }}
    >
      {/* Header */}
      <div
        className="flex items-center justify-between border-b px-3 py-2"
        style={{ borderColor: 'var(--border-color)' }}
      >
        <span className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
          {t('simulation.title')}
        </span>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-4">
        {/* Symbol & Timeframe */}
        <Section title={t('simulation.market')}>
          <div className="mb-2">
            <label className="mb-0.5 block text-[10px]" style={{ color: 'var(--text-secondary)' }}>
              {t('alert.symbol')}
            </label>
            <input
              type="text"
              value={symbol}
              onChange={(e) => setSymbol(e.target.value.toUpperCase())}
              disabled={isLocked}
              className="w-full rounded-md border px-2 py-1 text-xs disabled:opacity-50"
              style={{
                background: 'var(--bg-primary)',
                borderColor: 'var(--border-color)',
                color: 'var(--text-primary)',
              }}
            />
          </div>
          <div>
            <label className="mb-0.5 block text-[10px]" style={{ color: 'var(--text-secondary)' }}>
              {t('simulation.timeframe')}
            </label>
            <select
              value={timeframe}
              onChange={(e) => setTimeframe(e.target.value)}
              disabled={isLocked}
              className="w-full rounded-md border px-2 py-1.5 text-xs disabled:opacity-50"
              style={{
                background: 'var(--bg-primary)',
                borderColor: 'var(--border-color)',
                color: 'var(--text-primary)',
              }}
            >
              {TIMEFRAMES.map((tf) => (
                <option key={tf} value={tf}>{tf}</option>
              ))}
            </select>
          </div>
        </Section>

        {/* Test Period */}
        <Section title={t('backtest.testPeriod')}>
          <div className="mb-2">
            <label className="mb-0.5 block text-[10px]" style={{ color: 'var(--text-secondary)' }}>
              {t('backtest.startDate')}
            </label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              disabled={isLocked}
              className="w-full rounded-md border px-2 py-1 text-xs disabled:opacity-50"
              style={{
                background: 'var(--bg-primary)',
                borderColor: 'var(--border-color)',
                color: 'var(--text-primary)',
                colorScheme: 'dark',
              }}
            />
          </div>
          <div>
            <label className="mb-0.5 block text-[10px]" style={{ color: 'var(--text-secondary)' }}>
              {t('backtest.endDate')}
            </label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              disabled={isLocked}
              className="w-full rounded-md border px-2 py-1 text-xs disabled:opacity-50"
              style={{
                background: 'var(--bg-primary)',
                borderColor: 'var(--border-color)',
                color: 'var(--text-primary)',
                colorScheme: 'dark',
              }}
            />
          </div>
        </Section>

        {/* Strategy */}
        <Section title={t('backtest.strategy')}>
          <select
            value={strategyType}
            onChange={(e) => handleStrategyChange(e.target.value as BuiltinStrategyType)}
            disabled={isLocked}
            className="w-full rounded-md border px-2 py-1.5 text-xs disabled:opacity-50"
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
                <option key={s.type} value={s.type}>{t(key)}</option>
              );
            })}
          </select>
          <p className="mt-1 text-[10px]" style={{ color: 'var(--text-secondary)' }}>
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
                <label className="mb-0.5 block text-[10px]" style={{ color: 'var(--text-secondary)' }}>
                  {paramMeta?.label ?? key}
                </label>
                <input
                  type="number"
                  value={value}
                  min={paramMeta?.min}
                  max={paramMeta?.max}
                  step={paramMeta?.step}
                  onChange={(e) => setStrategyParams({ ...strategyParams, [key]: Number(e.target.value) })}
                  disabled={isLocked}
                  className="w-full rounded-md border px-2 py-1 text-xs disabled:opacity-50"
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
            onChange={(v) => updateConfig({ initialCapital: v })}
            step={1000}
            min={100}
            disabled={isLocked}
          />
          <ConfigInput
            label={t('backtest.commission')}
            value={config.commissionPercent}
            onChange={(v) => updateConfig({ commissionPercent: v })}
            step={0.01}
            min={0}
            max={5}
            disabled={isLocked}
          />
          <ConfigInput
            label={t('backtest.slippage')}
            value={config.slippagePercent}
            onChange={(v) => updateConfig({ slippagePercent: v })}
            step={0.01}
            min={0}
            max={5}
            disabled={isLocked}
          />
          <ConfigInput
            label={t('backtest.positionSize')}
            value={config.defaultQty}
            onChange={(v) => updateConfig({ defaultQty: v })}
            step={5}
            min={1}
            max={100}
            disabled={isLocked}
          />
        </Section>
      </div>
    </div>
  );
}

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
  disabled,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  step?: number;
  min?: number;
  max?: number;
  disabled?: boolean;
}) {
  return (
    <div className="mb-2">
      <label className="mb-0.5 block text-[10px]" style={{ color: 'var(--text-secondary)' }}>
        {label}
      </label>
      <input
        type="number"
        value={value}
        step={step}
        min={min}
        max={max}
        onChange={(e) => onChange(Number(e.target.value))}
        disabled={disabled}
        className="w-full rounded-md border px-2 py-1 text-xs disabled:opacity-50"
        style={{
          background: 'var(--bg-primary)',
          borderColor: 'var(--border-color)',
          color: 'var(--text-primary)',
        }}
      />
    </div>
  );
}
