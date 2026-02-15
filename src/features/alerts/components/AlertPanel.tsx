import { useState } from 'react';
import { Button } from '@/shared/ui/Button';
import { CreateAlertDialog } from './CreateAlertDialog';
import { useAlertStore } from '@/shared/stores/alertStore';
import { useAlertMonitor } from '../hooks/useAlertMonitor';

export function AlertPanel() {
  const { alerts, removeAlert } = useAlertStore();
  const [createOpen, setCreateOpen] = useState(false);

  // Monitor alerts in real-time
  useAlertMonitor();

  return (
    <div
      className="border-t"
      style={{ borderColor: 'var(--border-color)' }}
    >
      <div
        className="flex items-center justify-between border-b px-3 py-2"
        style={{ borderColor: 'var(--border-color)' }}
      >
        <span className="text-xs font-semibold" style={{ color: 'var(--text-primary)' }}>
          Alerts
        </span>
        <Button size="sm" variant="ghost" onClick={() => setCreateOpen(true)}>
          +
        </Button>
      </div>

      <div className="max-h-40 overflow-y-auto">
        {alerts.length === 0 && (
          <div className="px-3 py-2 text-xs" style={{ color: 'var(--text-secondary)' }}>
            No alerts set
          </div>
        )}
        {alerts.map((alert) => (
          <div
            key={alert.id}
            className="flex items-center justify-between px-3 py-1.5 text-xs"
          >
            <div className="flex flex-col">
              <span style={{ color: 'var(--text-primary)' }}>
                {alert.symbol}
              </span>
              <span style={{ color: 'var(--text-secondary)' }}>
                {alert.condition} {alert.price}
              </span>
            </div>
            <div className="flex items-center gap-2">
              {alert.triggered && (
                <span
                  className="rounded px-1 py-0.5 text-[10px]"
                  style={{ background: 'var(--up-color)', color: '#fff' }}
                >
                  Triggered
                </span>
              )}
              <button
                onClick={() => removeAlert(alert.id)}
                className="cursor-pointer"
                style={{ color: 'var(--text-secondary)' }}
              >
                &times;
              </button>
            </div>
          </div>
        ))}
      </div>

      <CreateAlertDialog open={createOpen} onClose={() => setCreateOpen(false)} />
    </div>
  );
}
