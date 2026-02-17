import { useMemo } from 'react';
import { useI18n } from '@/shared/i18n';
import { useSimulationStore, type PerformancePanelTab } from '@/shared/stores/simulationStore';
import type { Trade, EquityPoint, BacktestConfig } from '@/core/backtest-engine/types';
import { calculatePerformanceMetrics } from '../utils/performanceMetrics';
import { PerformanceOverviewTab } from './PerformanceOverviewTab';
import { PerformanceTradeListTab } from './PerformanceTradeListTab';
import { PerformanceChartsTab } from './PerformanceChartsTab';

interface PerformancePanelProps {
  trades: Trade[];
  equityCurve: EquityPoint[];
  config: BacktestConfig;
  onTradeClick: (trade: Trade) => void;
}

const TABS: PerformancePanelTab[] = ['overview', 'tradeList', 'charts'];

export function PerformancePanel({ trades, equityCurve, config, onTradeClick }: PerformancePanelProps) {
  const { t } = useI18n();
  const {
    performancePanelOpen,
    performancePanelTab,
    togglePerformancePanel,
    setPerformancePanelTab,
  } = useSimulationStore();

  const metrics = useMemo(
    () => calculatePerformanceMetrics(trades, equityCurve, config),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [trades.length, equityCurve.length, config.initialCapital],
  );

  const tabLabels: Record<PerformancePanelTab, string> = {
    overview: t('performance.overview'),
    tradeList: t('performance.tradeList'),
    charts: t('performance.charts'),
  };

  return (
    <div
      className="flex flex-col border-t"
      style={{ borderColor: 'var(--border-color)', background: 'var(--bg-secondary)' }}
    >
      {/* Tab strip - always visible */}
      <div
        className="flex items-center gap-0 shrink-0"
        style={{ borderBottom: performancePanelOpen ? '1px solid var(--border-color)' : 'none' }}
      >
        {TABS.map((tab) => (
          <button
            key={tab}
            className="px-3 py-1.5 text-[11px] font-medium transition-colors"
            style={{
              color: performancePanelTab === tab ? 'var(--accent-color)' : 'var(--text-secondary)',
              borderBottom: performancePanelTab === tab ? '2px solid var(--accent-color)' : '2px solid transparent',
              background: 'transparent',
            }}
            onClick={() => {
              if (!performancePanelOpen) togglePerformancePanel();
              setPerformancePanelTab(tab);
            }}
          >
            {tabLabels[tab]}
          </button>
        ))}

        <div className="flex-1" />

        <button
          className="px-2 py-1 text-[11px] transition-colors hover:opacity-80"
          style={{ color: 'var(--text-secondary)' }}
          onClick={togglePerformancePanel}
          title={performancePanelOpen ? 'Collapse' : 'Expand'}
        >
          {performancePanelOpen ? '\u25BC' : '\u25B2'}
        </button>
      </div>

      {/* Content area */}
      {performancePanelOpen && (
        <div className="overflow-auto" style={{ height: '280px' }}>
          {performancePanelTab === 'overview' && <PerformanceOverviewTab metrics={metrics} />}
          {performancePanelTab === 'tradeList' && (
            <PerformanceTradeListTab trades={trades} onTradeClick={onTradeClick} />
          )}
          {performancePanelTab === 'charts' && (
            <PerformanceChartsTab trades={trades} equityCurve={equityCurve} config={config} />
          )}
        </div>
      )}
    </div>
  );
}
