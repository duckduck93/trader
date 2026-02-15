import { useState } from 'react';
import { Modal } from '@/shared/ui/Modal';
import { SearchInput } from '@/shared/ui/SearchInput';
import { Button } from '@/shared/ui/Button';
import { INDICATOR_REGISTRY } from '@/core/indicators';
import { useIndicators } from '../hooks/useIndicators';
import type { IndicatorType } from '@/shared/types/market';

export function IndicatorSelector() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const { indicators, addNewIndicator, removeIndicatorById } = useIndicators();

  const filtered = INDICATOR_REGISTRY.filter((m) =>
    m.name.toLowerCase().includes(query.toLowerCase()),
  );

  return (
    <>
      <Button size="sm" variant="ghost" onClick={() => setOpen(true)}>
        Indicators
      </Button>

      <Modal open={open} onClose={() => setOpen(false)} title="Indicators">
        <SearchInput
          placeholder="Search indicators..."
          value={query}
          onValueChange={setQuery}
          className="mb-3"
        />

        {/* Active indicators */}
        {indicators.length > 0 && (
          <div className="mb-3">
            <div className="mb-1 text-xs" style={{ color: 'var(--text-secondary)' }}>
              Active
            </div>
            {indicators.map((ind) => (
              <div
                key={ind.id}
                className="flex items-center justify-between rounded px-2 py-1 text-sm"
                style={{ color: 'var(--text-primary)' }}
              >
                <span className="flex items-center gap-2">
                  <span
                    className="inline-block h-2 w-2 rounded-full"
                    style={{ background: ind.color }}
                  />
                  {ind.type}
                  <span style={{ color: 'var(--text-secondary)' }}>
                    ({Object.values(ind.params).join(', ')})
                  </span>
                </span>
                <button
                  onClick={() => removeIndicatorById(ind.id)}
                  className="text-xs cursor-pointer hover:text-[var(--down-color)]"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  &times;
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Available indicators */}
        <div className="max-h-48 overflow-y-auto">
          {filtered.map((meta) => (
            <button
              key={meta.type}
              onClick={() => addNewIndicator(meta.type as IndicatorType)}
              className="flex w-full items-center gap-2 rounded px-2 py-1.5 text-sm cursor-pointer hover:bg-[var(--bg-tertiary)]"
              style={{ color: 'var(--text-primary)' }}
            >
              <span
                className="inline-block h-2 w-2 rounded-full"
                style={{ background: meta.defaultColor }}
              />
              {meta.name}
              <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                {meta.overlay ? 'Overlay' : 'Pane'}
              </span>
            </button>
          ))}
        </div>
      </Modal>
    </>
  );
}
