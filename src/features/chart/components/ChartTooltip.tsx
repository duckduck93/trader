import { memo } from 'react';
import type { OverlayLegendEntry } from './ChartLegend';

interface ChartTooltipProps {
  x: number;
  y: number;
  visible: boolean;
  bar: { time: number; open: number; high: number; low: number; close: number; volume: number } | null;
  overlays: OverlayLegendEntry[];
  containerWidth: number;
  containerHeight: number;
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

function formatTime(timestamp: number): string {
  const date = new Date(timestamp * 1000);
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  const d = String(date.getUTCDate()).padStart(2, '0');
  const h = String(date.getUTCHours()).padStart(2, '0');
  const min = String(date.getUTCMinutes()).padStart(2, '0');
  return `${y}-${m}-${d} ${h}:${min}`;
}

export const ChartTooltip = memo(function ChartTooltip({
  x,
  y,
  visible,
  bar,
  overlays,
  containerWidth,
  containerHeight,
}: ChartTooltipProps) {
  if (!visible || !bar) return null;

  const change = bar.close - bar.open;
  const changePct = bar.open !== 0 ? (change / bar.open) * 100 : 0;
  const isUp = change >= 0;
  const upColor = '#26a69a';
  const downColor = '#ef5350';
  const changeColor = isUp ? upColor : downColor;

  // Tooltip dimensions (approximate)
  const tooltipWidth = 200;
  const tooltipHeight = 130 + overlays.length * 20;
  const offset = 16;

  // Position: prefer right-bottom, flip if near edges
  let left = x + offset;
  let top = y + offset;

  if (left + tooltipWidth > containerWidth - 60) {
    left = x - tooltipWidth - offset;
  }
  if (top + tooltipHeight > containerHeight - 10) {
    top = y - tooltipHeight - offset;
  }
  // Clamp to container bounds
  if (left < 4) left = 4;
  if (top < 4) top = 4;

  return (
    <div
      className="absolute z-20 pointer-events-none select-none"
      style={{
        left,
        top,
        minWidth: tooltipWidth,
        padding: '8px 10px',
        borderRadius: '4px',
        background: 'var(--bg-primary)',
        border: '1px solid var(--border-color)',
        boxShadow: '0 2px 8px rgba(0,0,0,0.3)',
        fontSize: '11px',
        lineHeight: '17px',
        opacity: 0.95,
      }}
    >
      {/* Date/Time */}
      <div style={{ color: 'var(--text-secondary)', marginBottom: '4px', fontWeight: 500 }}>
        {formatTime(bar.time)}
      </div>

      {/* OHLC grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'auto 1fr auto 1fr', gap: '1px 6px' }}>
        <span style={{ color: 'var(--text-secondary)' }}>O</span>
        <span style={{ color: changeColor }}>{formatPrice(bar.open)}</span>
        <span style={{ color: 'var(--text-secondary)' }}>H</span>
        <span style={{ color: changeColor }}>{formatPrice(bar.high)}</span>
        <span style={{ color: 'var(--text-secondary)' }}>L</span>
        <span style={{ color: changeColor }}>{formatPrice(bar.low)}</span>
        <span style={{ color: 'var(--text-secondary)' }}>C</span>
        <span style={{ color: changeColor }}>{formatPrice(bar.close)}</span>
      </div>

      {/* Volume + Change */}
      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '3px' }}>
        <span>
          <span style={{ color: 'var(--text-secondary)' }}>Vol </span>
          <span style={{ color: 'var(--text-secondary)' }}>{formatVolume(bar.volume)}</span>
        </span>
        <span style={{ color: changeColor, fontWeight: 500 }}>
          {isUp ? '+' : ''}{changePct.toFixed(2)}%
        </span>
      </div>

      {/* Overlay indicator values */}
      {overlays.length > 0 && (
        <div
          style={{
            marginTop: '5px',
            paddingTop: '5px',
            borderTop: '1px solid var(--border-color)',
          }}
        >
          {overlays.map((ov, idx) => (
            <div key={idx} className="flex items-center gap-1 flex-wrap" style={{ lineHeight: '16px' }}>
              <span style={{ color: ov.color, fontWeight: 500, fontSize: '10px' }}>
                {ov.label}
              </span>
              {ov.values.map((v, i) => (
                <span key={i} style={{ fontSize: '10px' }}>
                  {v.name && (
                    <span style={{ color: v.color || ov.color, opacity: 0.7 }}>{v.name} </span>
                  )}
                  <span style={{ color: v.color || ov.color }}>{formatPrice(v.value)}</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      )}
    </div>
  );
});
