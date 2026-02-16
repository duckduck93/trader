import { useState } from 'react';
import { Button } from '@/shared/ui/Button';
import { CreateAlertDialog } from './CreateAlertDialog';
import { useAlertStore } from '@/shared/stores/alertStore';
import { useAlertMonitor } from '../hooks/useAlertMonitor';
import { useI18n } from '@/shared/i18n';
import { EduTooltip } from '@/shared/ui/EduTooltip';

export function AlertPanel() {
  const { alerts, removeAlert } = useAlertStore();
  const [createOpen, setCreateOpen] = useState(false);
  const { t } = useI18n();

  // Monitor alerts in real-time
  useAlertMonitor();

  return (
    <div
      className="border-t"
      style={{ borderColor: 'var(--border-color)' }}
    >
      <div
        className="flex items-center justify-between border-b px-3 py-2.5"
        style={{ borderColor: 'var(--border-color)' }}
      >
        <EduTooltip eduKey="edu.alert">
          <span className="text-xs font-semibold" style={{ color: 'var(--text-primary)' }}>
            {t('alert.title')}
          </span>
        </EduTooltip>
        <Button size="sm" variant="ghost" onClick={() => setCreateOpen(true)}>
          +
        </Button>
      </div>

      <div className="max-h-40 overflow-y-auto">
        {alerts.length === 0 && (
          <div className="px-3 py-2 text-xs" style={{ color: 'var(--text-secondary)' }}>
            {t('alert.noAlerts')}
          </div>
        )}
        {alerts.map((alert) => (
          <div
            key={alert.id}
            className="group flex items-center justify-between px-3 py-2 text-xs transition-colors hover:bg-[var(--bg-tertiary)]"
          >
            <div className="flex flex-col gap-0.5">
              <span className="font-medium" style={{ color: 'var(--text-primary)' }}>
                {alert.symbol}
              </span>
              <span style={{ color: 'var(--text-secondary)' }}>
                {alert.condition} {alert.price}
              </span>
            </div>
            <div className="flex items-center gap-2">
              {alert.triggered && (
                <span
                  className="rounded-md px-1.5 py-0.5 text-[10px] font-medium"
                  style={{ background: 'var(--up-color)', color: '#fff' }}
                >
                  {t('alert.triggered')}
                </span>
              )}
              <button
                onClick={() => removeAlert(alert.id)}
                className="cursor-pointer opacity-0 group-hover:opacity-100 transition-opacity hover:text-[var(--down-color)]"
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
