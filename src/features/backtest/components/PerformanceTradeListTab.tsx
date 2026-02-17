import { useState, useMemo } from 'react';
import { useI18n } from '@/shared/i18n';
import type { Trade } from '@/core/backtest-engine/types';

type SortField = 'id' | 'side' | 'entryTime' | 'entryPrice' | 'exitTime' | 'exitPrice' | 'pnl' | 'pnlPercent' | 'commission' | 'bars';
type SortDir = 'asc' | 'desc';
type FilterSide = 'all' | 'long' | 'short';

interface PerformanceTradeListTabProps {
  trades: Trade[];
  onTradeClick: (trade: Trade) => void;
}

export function PerformanceTradeListTab({ trades, onTradeClick }: PerformanceTradeListTabProps) {
  const { t } = useI18n();
  const [sortField, setSortField] = useState<SortField>('id');
  const [sortDir, setSortDir] = useState<SortDir>('asc');
  const [filterSide, setFilterSide] = useState<FilterSide>('all');
  const [selectedId, setSelectedId] = useState<number | null>(null);

  const filteredSorted = useMemo(() => {
    let list = trades;
    if (filterSide !== 'all') {
      list = list.filter((t) => t.side === filterSide);
    }
    const sorted = [...list].sort((a, b) => {
      const av = getFieldValue(a, sortField);
      const bv = getFieldValue(b, sortField);
      if (av < bv) return sortDir === 'asc' ? -1 : 1;
      if (av > bv) return sortDir === 'asc' ? 1 : -1;
      return 0;
    });
    return sorted;
  }, [trades, filterSide, sortField, sortDir]);

  const handleSort = (field: SortField) => {
    if (field === sortField) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDir('asc');
    }
  };

  const handleRowClick = (trade: Trade) => {
    setSelectedId(trade.id);
    onTradeClick(trade);
  };

  const columns: { field: SortField; label: string; width: string }[] = [
    { field: 'id', label: t('performance.colId'), width: '36px' },
    { field: 'side', label: t('performance.colSide'), width: '44px' },
    { field: 'entryTime', label: t('performance.colEntryTime'), width: '120px' },
    { field: 'entryPrice', label: t('performance.colEntryPrice'), width: '80px' },
    { field: 'exitTime', label: t('performance.colExitTime'), width: '120px' },
    { field: 'exitPrice', label: t('performance.colExitPrice'), width: '80px' },
    { field: 'pnl', label: t('performance.colPnl'), width: '72px' },
    { field: 'pnlPercent', label: t('performance.colPnlPercent'), width: '64px' },
    { field: 'commission', label: t('performance.colCommission'), width: '60px' },
    { field: 'bars', label: t('performance.colBars'), width: '44px' },
  ];

  const filters: { value: FilterSide; label: string }[] = [
    { value: 'all', label: t('performance.all') },
    { value: 'long', label: t('performance.long') },
    { value: 'short', label: t('performance.short') },
  ];

  return (
    <div className="flex flex-col h-full">
      {/* Filter bar */}
      <div className="flex items-center gap-1 px-3 py-1.5 shrink-0" style={{ borderBottom: '1px solid var(--border-color)' }}>
        {filters.map((f) => (
          <button
            key={f.value}
            className="px-2 py-0.5 text-[10px] rounded font-medium transition-colors"
            style={{
              background: filterSide === f.value ? 'var(--accent-color)' : 'var(--bg-primary)',
              color: filterSide === f.value ? '#fff' : 'var(--text-secondary)',
            }}
            onClick={() => setFilterSide(f.value)}
          >
            {f.label}
          </button>
        ))}
        <span className="ml-auto text-[10px]" style={{ color: 'var(--text-secondary)' }}>
          {filteredSorted.length} / {trades.length}
        </span>
      </div>

      {/* Table */}
      <div className="flex-1 overflow-auto">
        <table className="w-full text-[10px]" style={{ borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ position: 'sticky', top: 0, zIndex: 1, background: 'var(--bg-secondary)' }}>
              {columns.map((col) => (
                <th
                  key={col.field}
                  className="px-2 py-1 text-left font-medium cursor-pointer select-none whitespace-nowrap"
                  style={{
                    width: col.width,
                    minWidth: col.width,
                    color: sortField === col.field ? 'var(--accent-color)' : 'var(--text-secondary)',
                    borderBottom: '1px solid var(--border-color)',
                  }}
                  onClick={() => handleSort(col.field)}
                >
                  {col.label}
                  {sortField === col.field && (
                    <span className="ml-0.5">{sortDir === 'asc' ? '\u25B4' : '\u25BE'}</span>
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filteredSorted.map((trade) => (
              <tr
                key={trade.id}
                className="cursor-pointer transition-colors"
                style={{
                  borderBottom: '1px solid var(--border-color)',
                  background: selectedId === trade.id ? 'rgba(33,150,243,0.1)' : 'transparent',
                  borderLeft: selectedId === trade.id ? '2px solid var(--accent-color)' : '2px solid transparent',
                }}
                onClick={() => handleRowClick(trade)}
                onMouseEnter={(e) => {
                  if (selectedId !== trade.id) e.currentTarget.style.background = 'var(--bg-primary)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = selectedId === trade.id ? 'rgba(33,150,243,0.1)' : 'transparent';
                }}
              >
                <td className="px-2 py-1" style={{ color: 'var(--text-secondary)' }}>{trade.id}</td>
                <td className="px-2 py-1 font-semibold" style={{ color: trade.side === 'long' ? 'var(--up-color)' : 'var(--down-color)' }}>
                  {trade.side === 'long' ? 'L' : 'S'}
                </td>
                <td className="px-2 py-1 whitespace-nowrap" style={{ color: 'var(--text-primary)' }}>{fmtTime(trade.entryTime)}</td>
                <td className="px-2 py-1 text-right" style={{ color: 'var(--text-primary)' }}>{fmtPrice(trade.entryPrice)}</td>
                <td className="px-2 py-1 whitespace-nowrap" style={{ color: 'var(--text-primary)' }}>{fmtTime(trade.exitTime)}</td>
                <td className="px-2 py-1 text-right" style={{ color: 'var(--text-primary)' }}>{fmtPrice(trade.exitPrice)}</td>
                <td className="px-2 py-1 text-right font-semibold" style={{ color: trade.pnl >= 0 ? 'var(--up-color)' : 'var(--down-color)' }}>
                  {trade.pnl >= 0 ? '+' : ''}{trade.pnl.toFixed(2)}
                </td>
                <td className="px-2 py-1 text-right" style={{ color: trade.pnlPercent >= 0 ? 'var(--up-color)' : 'var(--down-color)' }}>
                  {trade.pnlPercent >= 0 ? '+' : ''}{trade.pnlPercent.toFixed(2)}%
                </td>
                <td className="px-2 py-1 text-right" style={{ color: 'var(--text-secondary)' }}>{trade.commission.toFixed(2)}</td>
                <td className="px-2 py-1 text-right" style={{ color: 'var(--text-secondary)' }}>{trade.bars}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function getFieldValue(trade: Trade, field: SortField): number | string {
  switch (field) {
    case 'id': return trade.id;
    case 'side': return trade.side;
    case 'entryTime': return trade.entryTime;
    case 'entryPrice': return trade.entryPrice;
    case 'exitTime': return trade.exitTime;
    case 'exitPrice': return trade.exitPrice;
    case 'pnl': return trade.pnl;
    case 'pnlPercent': return trade.pnlPercent;
    case 'commission': return trade.commission;
    case 'bars': return trade.bars;
  }
}

function fmtTime(timestamp: number): string {
  const d = new Date(timestamp * 1000);
  const pad = (n: number) => n.toString().padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function fmtPrice(price: number): string {
  if (price >= 1000) return price.toFixed(2);
  if (price >= 1) return price.toFixed(4);
  return price.toFixed(6);
}
