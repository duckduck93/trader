import { useState } from 'react';
import { Modal } from '@/shared/ui/Modal';
import { SearchInput } from '@/shared/ui/SearchInput';
import { Button } from '@/shared/ui/Button';
import { INDICATOR_REGISTRY } from '@/core/indicators';
import { useIndicators } from '../hooks/useIndicators';
import { useI18n, type TranslationKey } from '@/shared/i18n';
import { EduTooltip } from '@/shared/ui/EduTooltip';
import type { IndicatorType } from '@/shared/types/market';

export function IndicatorSelector() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const { indicators, addNewIndicator, removeIndicatorById } = useIndicators();
  const { t } = useI18n();

  const filtered = INDICATOR_REGISTRY.filter((m) =>
    t(m.nameKey as TranslationKey).toLowerCase().includes(query.toLowerCase()),
  );

  return (
    <>
      <Button size="sm" variant="ghost" onClick={() => setOpen(true)}>
        {t('indicator.title')}
      </Button>

      <Modal open={open} onClose={() => setOpen(false)} title={t('indicator.title')}>
        <SearchInput
          placeholder={t('indicator.searchPlaceholder')}
          value={query}
          onValueChange={setQuery}
          className="mb-3"
        />

        {/* Active indicators */}
        {indicators.length > 0 && (
          <div className="mb-3">
            <div className="mb-1 text-xs" style={{ color: 'var(--text-secondary)' }}>
              {t('indicator.active')}
            </div>
            {indicators.map((ind) => (
              <div
                key={ind.id}
                className="flex items-center justify-between rounded-md px-3 py-1.5 text-sm transition-colors hover:bg-[var(--bg-tertiary)]"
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
            <EduTooltip key={meta.type} eduKey={meta.descKey as TranslationKey} className="w-full">
              <button
                onClick={() => addNewIndicator(meta.type as IndicatorType)}
                className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm cursor-pointer transition-colors hover:bg-[var(--bg-tertiary)]"
                style={{ color: 'var(--text-primary)' }}
              >
                <span
                  className="inline-block h-2 w-2 rounded-full"
                  style={{ background: meta.defaultColor }}
                />
                {t(meta.nameKey as TranslationKey)}
                <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                  {meta.overlay ? t('indicator.overlay') : t('indicator.pane')}
                </span>
              </button>
            </EduTooltip>
          ))}
        </div>
      </Modal>
    </>
  );
}
