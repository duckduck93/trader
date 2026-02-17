import { memo } from 'react';

export interface OverlayLegendEntry {
  label: string;
  color: string;
  values: { name: string; value: number; color?: string }[];
}

interface ChartLegendProps {
  symbol: string;
  bar: { open: number; high: number; low: number; close: number; volume: number } | null;
  overlays: OverlayLegendEntry[];
}

function formatPrice(price: number): string {
  if (price >= 1000) return price.toFixed(2);
  if (price >= 1) return price.toFixed(4);
  return price.toFixed(6);
}

function formatVolume(vol: number): string {
  if (vol >= 1e9) return (vol / 1e9).toFixed(2) + 'B';
  if (vol >= 1e6) return (vol / 1e6).toFixed(2) + 'M';
  if (vol >= 1e3) return (vol / 1e3).toFixed(2) + 'K';
  return vol.toFixed(2);
}

export const ChartLegend = memo(function ChartLegend({ symbol, bar, overlays }: ChartLegendProps) {
  if (!bar) return null;

  const change = bar.close - bar.open;
  const changePct = bar.open !== 0 ? (change / bar.open) * 100 : 0;
  const isUp = change >= 0;
  const changeColor = isUp ? '#26a69a' : '#ef5350';

  return (
    <div
      className="absolute left-2 top-1 z-10 pointer-events-none select-none"
      style={{ fontSize: '11px', lineHeight: '18px' }}
    >
      {/* OHLCV */}
      <div className="flex items-center gap-1.5 flex-wrap">
        <span style={{ color: 'var(--text-primary)' }} className="font-semibold text-xs">
          {symbol}
        </span>
        <span>
          <span style={{ color: 'var(--text-secondary)' }}>O </span>
          <span style={{ color: changeColor }}>{formatPrice(bar.open)}</span>
        </span>
        <span>
          <span style={{ color: 'var(--text-secondary)' }}>H </span>
          <span style={{ color: changeColor }}>{formatPrice(bar.high)}</span>
        </span>
        <span>
          <span style={{ color: 'var(--text-secondary)' }}>L </span>
          <span style={{ color: changeColor }}>{formatPrice(bar.low)}</span>
        </span>
        <span>
          <span style={{ color: 'var(--text-secondary)' }}>C </span>
          <span style={{ color: changeColor }}>{formatPrice(bar.close)}</span>
        </span>
        <span style={{ color: changeColor }}>
          {isUp ? '+' : ''}{formatPrice(change)} ({isUp ? '+' : ''}{changePct.toFixed(2)}%)
        </span>
        <span>
          <span style={{ color: 'var(--text-secondary)' }}>Vol </span>
          <span style={{ color: 'var(--text-secondary)' }}>{formatVolume(bar.volume)}</span>
        </span>
      </div>

      {/* Overlay indicator values */}
      {overlays.map((ov, idx) => (
        <div key={idx} className="flex items-center gap-1.5 flex-wrap">
          <span style={{ color: ov.color }} className="font-medium">
            {ov.label}
          </span>
          {ov.values.map((v, i) => (
            <span key={i}>
              {v.name && (
                <span style={{ color: v.color || ov.color, opacity: 0.7 }}>{v.name} </span>
              )}
              <span style={{ color: v.color || ov.color }}>{formatPrice(v.value)}</span>
            </span>
          ))}
        </div>
      ))}
    </div>
  );
});
