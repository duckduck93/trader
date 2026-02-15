import { useState } from 'react';
import { Modal } from '@/shared/ui/Modal';
import { Button } from '@/shared/ui/Button';
import { useAlertStore } from '@/shared/stores/alertStore';
import { useAppStore } from '@/shared/stores/appStore';
import type { Alert } from '@/shared/types/market';

interface CreateAlertDialogProps {
  open: boolean;
  onClose: () => void;
}

export function CreateAlertDialog({ open, onClose }: CreateAlertDialogProps) {
  const { activeSymbol } = useAppStore();
  const { addAlert } = useAlertStore();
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
    <Modal open={open} onClose={onClose} title="Create Alert">
      <div className="flex flex-col gap-3">
        <div>
          <label className="mb-1 block text-xs" style={{ color: 'var(--text-secondary)' }}>
            Symbol
          </label>
          <div
            className="rounded border px-3 py-1.5 text-sm"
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
            Condition
          </label>
          <div className="flex gap-1">
            {(['above', 'below', 'cross'] as const).map((c) => (
              <Button
                key={c}
                size="sm"
                variant={condition === c ? 'primary' : 'default'}
                onClick={() => setCondition(c)}
              >
                {c.charAt(0).toUpperCase() + c.slice(1)}
              </Button>
            ))}
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs" style={{ color: 'var(--text-secondary)' }}>
            Price
          </label>
          <input
            type="number"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            placeholder="Enter price..."
            className="w-full rounded border px-3 py-1.5 text-sm outline-none"
            style={{
              background: 'var(--bg-tertiary)',
              borderColor: 'var(--border-color)',
              color: 'var(--text-primary)',
            }}
          />
        </div>

        <div>
          <label className="mb-1 block text-xs" style={{ color: 'var(--text-secondary)' }}>
            Message (optional)
          </label>
          <input
            type="text"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Alert message..."
            className="w-full rounded border px-3 py-1.5 text-sm outline-none"
            style={{
              background: 'var(--bg-tertiary)',
              borderColor: 'var(--border-color)',
              color: 'var(--text-primary)',
            }}
          />
        </div>

        <Button variant="primary" onClick={handleCreate}>
          Create Alert
        </Button>
      </div>
    </Modal>
  );
}
