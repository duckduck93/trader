import { useI18n } from '@/shared/i18n';
import type { PerformanceMetrics } from '../utils/performanceMetrics';

interface PerformanceOverviewTabProps {
  metrics: PerformanceMetrics;
}

export function PerformanceOverviewTab({ metrics }: PerformanceOverviewTabProps) {
  const { t } = useI18n();

  return (
    <div className="grid grid-cols-3 gap-3 p-3 overflow-y-auto" style={{ height: '100%' }}>
      {/* Profitability */}
      <Section title={t('performance.profitability')}>
        <div className="grid grid-cols-2 gap-1.5">
          <MetricCard label={t('performance.netProfit')} value={fmtDollar(metrics.netProfit)} color={pnlColor(metrics.netProfit)} />
          <MetricCard label={t('performance.netProfitPercent')} value={fmtPercent(metrics.netProfitPercent)} color={pnlColor(metrics.netProfitPercent)} />
          <MetricCard label={t('performance.grossProfit')} value={fmtDollar(metrics.grossProfit)} color="var(--up-color)" />
          <MetricCard label={t('performance.grossLoss')} value={fmtDollar(-metrics.grossLoss)} color="var(--down-color)" />
          <MetricCard label={t('performance.profitFactor')} value={fmtRatio(metrics.profitFactor)} color={pnlColor(metrics.profitFactor - 1)} />
          <MetricCard label={t('performance.expectedPayoff')} value={fmtDollar(metrics.expectedPayoff)} color={pnlColor(metrics.expectedPayoff)} />
          <MetricCard label={t('performance.returnOnCapital')} value={fmtPercent(metrics.returnOnCapital)} color={pnlColor(metrics.returnOnCapital)} />
        </div>
      </Section>

      {/* Risk */}
      <Section title={t('performance.risk')}>
        <div className="grid grid-cols-2 gap-1.5">
          <MetricCard label={t('performance.maxDrawdown')} value={fmtDollar(-metrics.maxDrawdown)} color="var(--down-color)" />
          <MetricCard label={t('performance.maxDrawdownPercent')} value={fmtPercent(-metrics.maxDrawdownPercent)} color="var(--down-color)" />
          <MetricCard label={t('performance.maxDrawdownDuration')} value={`${metrics.maxDrawdownDuration} ${t('performance.bars')}`} />
          <MetricCard label={t('performance.sharpeRatio')} value={fmtRatio(metrics.sharpeRatio)} color={pnlColor(metrics.sharpeRatio)} />
          <MetricCard label={t('performance.sortinoRatio')} value={fmtRatio(metrics.sortinoRatio)} color={pnlColor(metrics.sortinoRatio)} />
          <MetricCard label={t('performance.calmarRatio')} value={fmtRatio(metrics.calmarRatio)} color={pnlColor(metrics.calmarRatio)} />
        </div>
      </Section>

      {/* Trade Statistics */}
      <Section title={t('performance.tradeStats')}>
        <div className="grid grid-cols-2 gap-1.5">
          <MetricCard label={t('performance.totalTrades')} value={`${metrics.totalTrades}`} />
          <MetricCard label={t('performance.winRate')} value={fmtPercent(metrics.winRate)} color={pnlColor(metrics.winRate - 50)} />
          <MetricCard label={t('performance.winningTrades')} value={`${metrics.winningTrades}`} color="var(--up-color)" />
          <MetricCard label={t('performance.losingTrades')} value={`${metrics.losingTrades}`} color="var(--down-color)" />
          <MetricCard label={t('performance.longWinRate')} value={fmtPercent(metrics.longWinRate)} />
          <MetricCard label={t('performance.shortWinRate')} value={fmtPercent(metrics.shortWinRate)} />
          <MetricCard label={t('performance.avgWin')} value={fmtDollar(metrics.avgWin)} color="var(--up-color)" />
          <MetricCard label={t('performance.avgLoss')} value={fmtDollar(-metrics.avgLoss)} color="var(--down-color)" />
          <MetricCard label={t('performance.payoffRatio')} value={fmtRatio(metrics.payoffRatio)} />
          <MetricCard label={t('performance.largestWin')} value={fmtDollar(metrics.largestWin)} color="var(--up-color)" />
          <MetricCard label={t('performance.largestLoss')} value={fmtDollar(metrics.largestLoss)} color="var(--down-color)" />
          <MetricCard label={t('performance.maxConsecutiveWins')} value={`${metrics.maxConsecutiveWins}`} color="var(--up-color)" />
          <MetricCard label={t('performance.maxConsecutiveLosses')} value={`${metrics.maxConsecutiveLosses}`} color="var(--down-color)" />
          <MetricCard label={t('performance.avgBarsInTrade')} value={metrics.avgBarsInTrade.toFixed(1)} />
        </div>
      </Section>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="mb-1.5 text-[11px] font-semibold" style={{ color: 'var(--text-secondary)' }}>
        {title}
      </div>
      {children}
    </div>
  );
}

function MetricCard({ label, value, color }: { label: string; value: string; color?: string }) {
  return (
    <div className="rounded px-2 py-1" style={{ background: 'var(--bg-primary)' }}>
      <div className="text-[9px] truncate" style={{ color: 'var(--text-secondary)' }}>{label}</div>
      <div className="text-[11px] font-semibold truncate" style={{ color: color ?? 'var(--text-primary)' }}>{value}</div>
    </div>
  );
}

function pnlColor(value: number): string {
  if (value > 0) return 'var(--up-color)';
  if (value < 0) return 'var(--down-color)';
  return 'var(--text-primary)';
}

function fmtDollar(value: number): string {
  const sign = value >= 0 ? '+' : '';
  return `${sign}$${value.toFixed(2)}`;
}

function fmtPercent(value: number): string {
  const sign = value >= 0 ? '+' : '';
  return `${sign}${value.toFixed(2)}%`;
}

function fmtRatio(value: number): string {
  if (!isFinite(value)) return '\u221E';
  return value.toFixed(2);
}
