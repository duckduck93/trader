import { useI18n } from '@/shared/i18n';
import type { TranslationKey } from '@/shared/i18n';
import { useSimulationStore } from '@/shared/stores/simulationStore';
import { STRATEGY_REGISTRY, createStrategy } from '@/core/backtest-engine/strategies';
import type { BuiltinStrategyType } from '@/core/backtest-engine/types';

export function SimulationStrategyPanel() {
  const { t } = useI18n();
  const {
    strategyType,
    strategyParams,
    status,
    setStrategyType,
    setStrategyParams,
  } = useSimulationStore();

  const isLocked = status === 'playing' || status === 'loading';

  const handleStrategyChange = (type: BuiltinStrategyType) => {
    const meta = STRATEGY_REGISTRY.find((s) => s.type === type)!;
    setStrategyType(type);
    setStrategyParams({ ...meta.defaultParams });
  };

  return (
    <div className="p-3 space-y-4">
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
