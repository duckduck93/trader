import { Button } from '@/shared/ui/Button';
import { useAppStore } from '@/shared/stores/appStore';
import { TIMEFRAMES } from '@/shared/types/market';
import { EduTooltip } from '@/shared/ui/EduTooltip';

const QUICK_TFS = ['1m', '5m', '15m', '1h', '4h', '1d', '1w'] as const;

export function TimeframeSelector() {
  const { timeframe, setTimeframe } = useAppStore();

  return (
    <EduTooltip eduKey="edu.timeframe">
      <div className="flex items-center gap-0.5">
        {TIMEFRAMES.filter((tf) => (QUICK_TFS as readonly string[]).includes(tf.value)).map((tf) => (
          <Button
            key={tf.value}
            size="sm"
            variant="ghost"
            active={timeframe === tf.value}
            onClick={() => setTimeframe(tf.value)}
          >
            {tf.label}
          </Button>
        ))}
      </div>
    </EduTooltip>
  );
}
