import { useState } from 'react';
import { Modal } from '@/shared/ui/Modal';
import { Button } from '@/shared/ui/Button';
import { useAlertStore } from '@/shared/stores/alertStore';
import { useAppStore } from '@/shared/stores/appStore';
import { useI18n, type TranslationKey } from '@/shared/i18n';
import { EduTooltip } from '@/shared/ui/EduTooltip';
import type { Alert } from '@/shared/types/market';

interface CreateAlertDialogProps {
  open: boolean;
  onClose: () => void;
}

const CONDITION_KEYS: Record<Alert['condition'], { labelKey: TranslationKey; eduKey: TranslationKey }> = {
  above: { labelKey: 'alert.conditionAbove', eduKey: 'edu.alert.conditionAbove' },
  below: { labelKey: 'alert.conditionBelow', eduKey: 'edu.alert.conditionBelow' },
  cross: { labelKey: 'alert.conditionCross', eduKey: 'edu.alert.conditionCross' },
};

export function CreateAlertDialog({ open, onClose }: CreateAlertDialogProps) {
  const { activeSymbol } = useAppStore();
  const { addAlert } = useAlertStore();
  const { t } = useI18n();
  const [condition, setCondition] = useState<Alert['condition']>('above');
  const [price, setPrice] = useState('');
  const [message, setMessage] = useState('');

  const handleCreate = () => {
    const priceNum = parseFloat(price);
    if (isNaN(priceNum) || priceNum <= 0) return;

    addAlert({
      id: `alert_${Date.now()}`,
      symbol: activeSymbol,
      condition,
      price: priceNum,
      triggered: false,
      createdAt: Date.now(),
      message: message || undefined,
    });

    setPrice('');
    setMessage('');
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title={t('alert.createTitle')}>
      <div className="flex flex-col gap-3">
        <div>
          <label className="mb-1 block text-xs" style={{ color: 'var(--text-secondary)' }}>
            {t('alert.symbol')}
          </label>
          <div
            className="rounded-md border px-3 py-2 text-sm"
            style={{
              background: 'var(--bg-tertiary)',
              borderColor: 'var(--border-color)',
              color: 'var(--text-primary)',
            }}
          >
            {activeSymbol}
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs" style={{ color: 'var(--text-secondary)' }}>
            {t('alert.condition')}
          </label>
          <div className="flex gap-1">
            {(['above', 'below', 'cross'] as const).map((c) => (
              <EduTooltip key={c} eduKey={CONDITION_KEYS[c].eduKey}>
                <Button
                  size="sm"
                  variant={condition === c ? 'primary' : 'default'}
                  onClick={() => setCondition(c)}
                >
                  {t(CONDITION_KEYS[c].labelKey)}
                </Button>
              </EduTooltip>
            ))}
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs" style={{ color: 'var(--text-secondary)' }}>
            {t('alert.price')}
          </label>
          <input
            type="number"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            placeholder={t('alert.enterPrice')}
            className="w-full rounded-md border px-3 py-2 text-sm outline-none transition-colors focus:border-[var(--accent-color)]"
            style={{
              background: 'var(--bg-tertiary)',
              borderColor: 'var(--border-color)',
              color: 'var(--text-primary)',
            }}
          />
        </div>

        <div>
          <label className="mb-1 block text-xs" style={{ color: 'var(--text-secondary)' }}>
            {t('alert.messageOptional')}
          </label>
          <input
            type="text"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder={t('alert.messagePlaceholder')}
            className="w-full rounded-md border px-3 py-2 text-sm outline-none transition-colors focus:border-[var(--accent-color)]"
            style={{
              background: 'var(--bg-tertiary)',
              borderColor: 'var(--border-color)',
              color: 'var(--text-primary)',
            }}
          />
        </div>

        <Button variant="primary" onClick={handleCreate}>
          {t('alert.createButton')}
        </Button>
      </div>
    </Modal>
  );
}
