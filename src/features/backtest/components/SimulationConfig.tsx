import { useI18n } from '@/shared/i18n';
import { useSimulationStore } from '@/shared/stores/simulationStore';

interface SimulationConfigProps {
  onLoad: () => void;
  canLoad: boolean;
  isLoading: boolean;
}

export function SimulationConfig({ onLoad, canLoad, isLoading }: SimulationConfigProps) {
  const { t } = useI18n();
  const {
    config,
    startDate,
    endDate,
    status,
    updateConfig,
    setStartDate,
    setEndDate,
  } = useSimulationStore();

  const isLocked = status === 'playing' || status === 'loading';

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
          <ConfigInput
            label={t('backtest.stopLoss')}
            value={config.stopLossPercent}
            onChange={(v) => updateConfig({ stopLossPercent: v })}
            step={0.5}
            min={0}
            max={50}
            disabled={isLocked}
          />
          <ConfigInput
            label={t('backtest.takeProfit')}
            value={config.takeProfitPercent}
            onChange={(v) => updateConfig({ takeProfitPercent: v })}
            step={0.5}
            min={0}
            max={100}
            disabled={isLocked}
          />
        </Section>
      </div>

      {/* Load Data Button */}
      <div className="border-t p-3" style={{ borderColor: 'var(--border-color)' }}>
        <button
          onClick={onLoad}
          disabled={!canLoad || isLoading}
          className="w-full rounded-md px-4 py-2 text-xs font-medium cursor-pointer transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          style={{ background: 'var(--accent-color)', color: '#fff' }}
        >
          {isLoading ? t('simulation.loading') : t('simulation.loadData')}
        </button>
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
