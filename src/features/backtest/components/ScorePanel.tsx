import { useI18n } from '@/shared/i18n';
import type { Signal, Position, Trade } from '@/core/backtest-engine/types';
import type { OHLCV } from '@/shared/types/market';

interface ScorePanelProps {
  currentBar: OHLCV | null;
  currentSignal: Signal | null;
  currentPosition: Position | null;
  currentEquity: number;
  initialCapital: number;
  trades: Trade[];
  currentIndex: number;
}

export function ScorePanel({
  currentBar,
  currentSignal,
  currentPosition,
  currentEquity,
  initialCapital,
  trades,
  currentIndex,
}: ScorePanelProps) {
  const { t } = useI18n();

  const totalPnl = currentEquity - initialCapital;
  const totalPnlPercent = (totalPnl / initialCapital) * 100;
  const winTrades = trades.filter((tr) => tr.pnl > 0).length;
  const winRate = trades.length > 0 ? (winTrades / trades.length) * 100 : 0;

  const scoreDetails = currentSignal?.scoreDetails;
  const hasScore = !!scoreDetails;

  return (
    <div
      className="flex flex-col gap-2 overflow-y-auto border-l p-3"
      style={{
        borderColor: 'var(--border-color)',
        background: 'var(--bg-secondary)',
        width: '260px',
        minWidth: '260px',
      }}
    >
      {/* Current Bar Info */}
      {currentBar && (
        <Section title={t('simulation.currentBar')}>
          <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-[10px]">
            <InfoRow label="O" value={formatPrice(currentBar.open)} />
            <InfoRow label="H" value={formatPrice(currentBar.high)} />
            <InfoRow label="L" value={formatPrice(currentBar.low)} />
            <InfoRow label="C" value={formatPrice(currentBar.close)} />
          </div>
          <div className="mt-1 text-[10px]" style={{ color: 'var(--text-secondary)' }}>
            {formatDateTime(currentBar.time)}
          </div>
        </Section>
      )}

      {/* Signal */}
      <Section title={t('simulation.signal')}>
        {currentSignal ? (
          <div className="rounded-md p-2" style={{ background: 'var(--bg-primary)' }}>
            <div className="flex items-center gap-2">
              <span
                className="rounded px-1.5 py-0.5 text-xs font-bold"
                style={{
                  background: currentSignal.side === 'buy' ? 'rgba(38,166,154,0.2)' : 'rgba(239,83,80,0.2)',
                  color: currentSignal.side === 'buy' ? 'var(--up-color)' : 'var(--down-color)',
                }}
              >
                {currentSignal.side === 'buy' ? t('simulation.buy') : t('simulation.sell')}
              </span>
              {currentSignal.label && (
                <span className="text-[10px]" style={{ color: 'var(--text-secondary)' }}>
                  {currentSignal.label}
                </span>
              )}
            </div>

            {/* Score breakdown */}
            {hasScore && (
              <div className="mt-2 space-y-1">
                <div className="flex items-center justify-between text-[10px]">
                  <span style={{ color: 'var(--text-secondary)' }}>{t('simulation.totalScore')}</span>
                  <span className="font-bold text-xs" style={{ color: 'var(--accent-color)' }}>
                    {scoreDetails.total}
                  </span>
                </div>
                <ScoreBar label="OB" value={scoreDetails.ob.weighted} max={Math.max(scoreDetails.total, 100)} color="#f59e0b" weight={scoreDetails.ob.weight} />
                <ScoreBar label="FVG" value={scoreDetails.fvg.weighted} max={Math.max(scoreDetails.total, 100)} color="#8b5cf6" weight={scoreDetails.fvg.weight} />
                {scoreDetails.overlap > 0 && (
                  <ScoreBar label="OL" value={scoreDetails.overlap} max={Math.max(scoreDetails.total, 100)} color="var(--accent-color)" />
                )}
              </div>
            )}
          </div>
        ) : (
          <div className="text-[10px]" style={{ color: 'var(--text-secondary)' }}>
            {t('simulation.noSignal')}
          </div>
        )}
      </Section>

      {/* Position */}
      <Section title={t('simulation.position')}>
        {currentPosition ? (
          <div className="rounded-md p-2" style={{ background: 'var(--bg-primary)' }}>
            <div className="flex items-center justify-between">
              <span
                className="rounded px-1.5 py-0.5 text-xs font-bold"
                style={{
                  background: currentPosition.side === 'long' ? 'rgba(38,166,154,0.2)' : 'rgba(239,83,80,0.2)',
                  color: currentPosition.side === 'long' ? 'var(--up-color)' : 'var(--down-color)',
                }}
              >
                {currentPosition.side === 'long' ? t('backtest.long') : t('backtest.short')}
              </span>
              <span className="text-[10px]" style={{ color: 'var(--text-secondary)' }}>
                {currentIndex - currentPosition.entryBarIndex} {t('backtest.trade.holdBars')}
              </span>
            </div>
            <div className="mt-1 grid grid-cols-2 gap-x-3 gap-y-0.5 text-[10px]">
              <InfoRow label={t('backtest.trade.entry')} value={formatPrice(currentPosition.entryPrice)} />
              <InfoRow label={t('backtest.trade.size')} value={currentPosition.size.toFixed(6)} />
            </div>
            {currentBar && (
              <div className="mt-1 text-[10px]">
                <span style={{ color: 'var(--text-secondary)' }}>uPnL: </span>
                <span style={{
                  color: getUnrealizedPnl(currentPosition, currentBar.close) >= 0 ? 'var(--up-color)' : 'var(--down-color)',
                  fontWeight: 600,
                }}>
                  {getUnrealizedPnl(currentPosition, currentBar.close) >= 0 ? '+' : ''}
                  ${getUnrealizedPnl(currentPosition, currentBar.close).toFixed(2)}
                </span>
              </div>
            )}
          </div>
        ) : (
          <div className="text-[10px]" style={{ color: 'var(--text-secondary)' }}>
            {t('simulation.noPosition')}
          </div>
        )}
      </Section>

      {/* Summary Stats */}
      <Section title={t('simulation.summary')}>
        <div className="grid grid-cols-2 gap-2">
          <StatBox
            label={t('simulation.equity')}
            value={`$${currentEquity.toFixed(2)}`}
            color={currentEquity >= initialCapital ? 'var(--up-color)' : 'var(--down-color)'}
          />
          <StatBox
            label={t('simulation.pnl')}
            value={`${totalPnl >= 0 ? '+' : ''}${totalPnlPercent.toFixed(2)}%`}
            color={totalPnl >= 0 ? 'var(--up-color)' : 'var(--down-color)'}
          />
          <StatBox
            label={t('backtest.totalTrades')}
            value={`${trades.length}`}
          />
          <StatBox
            label={t('backtest.winRate')}
            value={`${winRate.toFixed(1)}%`}
          />
        </div>
      </Section>

      {/* Recent Trades */}
      {trades.length > 0 && (
        <Section title={t('simulation.recentTrades')}>
          <div className="space-y-1 max-h-[200px] overflow-y-auto">
            {trades.slice(-5).reverse().map((trade) => (
              <div
                key={trade.id}
                className="flex items-center gap-1.5 rounded-md px-2 py-1 text-[10px]"
                style={{ background: 'var(--bg-primary)' }}
              >
                <span style={{ color: 'var(--text-secondary)' }}>#{trade.id}</span>
                <span
                  className="font-semibold"
                  style={{ color: trade.side === 'long' ? 'var(--up-color)' : 'var(--down-color)' }}
                >
                  {trade.side === 'long' ? 'L' : 'S'}
                </span>
                <span className="flex-1 text-right" style={{ color: 'var(--text-secondary)' }}>
                  {formatPrice(trade.entryPrice)} → {formatPrice(trade.exitPrice)}
                </span>
                <span
                  className="font-semibold min-w-[50px] text-right"
                  style={{ color: trade.pnl >= 0 ? 'var(--up-color)' : 'var(--down-color)' }}
                >
                  {trade.pnl >= 0 ? '+' : ''}{trade.pnl.toFixed(2)}
                </span>
              </div>
            ))}
          </div>
        </Section>
      )}
    </div>
  );
}

// ── Helpers ─────────────────────────────────────────────────────

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="mb-1 text-[11px] font-semibold" style={{ color: 'var(--text-secondary)' }}>
        {title}
      </div>
      {children}
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between">
      <span style={{ color: 'var(--text-secondary)' }}>{label}</span>
      <span className="font-medium" style={{ color: 'var(--text-primary)' }}>{value}</span>
    </div>
  );
}

function StatBox({ label, value, color }: { label: string; value: string; color?: string }) {
  return (
    <div className="rounded-md p-1.5" style={{ background: 'var(--bg-primary)' }}>
      <div className="text-[9px]" style={{ color: 'var(--text-secondary)' }}>{label}</div>
      <div className="text-xs font-semibold" style={{ color: color ?? 'var(--text-primary)' }}>{value}</div>
    </div>
  );
}

function ScoreBar({ label, value, max, color, weight }: {
  label: string;
  value: number;
  max: number;
  color: string;
  weight?: number;
}) {
  const pct = Math.min((value / max) * 100, 100);
  return (
    <div className="flex items-center gap-1.5 text-[10px]">
      <span className="w-6 text-right" style={{ color: 'var(--text-secondary)' }}>{label}</span>
      <div className="flex-1 relative h-2.5 rounded-sm overflow-hidden" style={{ background: 'var(--bg-secondary)' }}>
        <div
          className="absolute inset-y-0 left-0 rounded-sm transition-all"
          style={{ width: `${pct}%`, minWidth: value > 0 ? '3px' : '0', background: color, opacity: 0.8 }}
        />
      </div>
      <span className="w-8 text-right font-medium" style={{ color: 'var(--text-primary)' }}>{value}</span>
      {weight !== undefined && (
        <span className="w-10 text-right" style={{ color: 'var(--text-secondary)', fontSize: '9px' }}>
          ×{weight.toFixed(2)}
        </span>
      )}
    </div>
  );
}

function formatPrice(price: number): string {
  if (price >= 1000) return price.toFixed(2);
  if (price >= 1) return price.toFixed(4);
  return price.toFixed(6);
}

function formatDateTime(timestamp: number): string {
  const d = new Date(timestamp * 1000);
  const pad = (n: number) => n.toString().padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function getUnrealizedPnl(position: Position, currentPrice: number): number {
  return position.side === 'long'
    ? (currentPrice - position.entryPrice) * position.size
    : (position.entryPrice - currentPrice) * position.size;
}
