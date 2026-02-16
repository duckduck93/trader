import { Button } from '@/shared/ui/Button';
import { Tooltip } from '@/shared/ui/Tooltip';
import { EduTooltip } from '@/shared/ui/EduTooltip';
import { useDrawings } from '../hooks/useDrawings';
import { useI18n, type TranslationKey } from '@/shared/i18n';
import type { DrawingType } from '@/shared/types/market';

const TOOLS: { type: DrawingType; labelKey: TranslationKey; eduKey: TranslationKey; icon: string }[] = [
  { type: 'TrendLine', labelKey: 'drawing.trendLine', eduKey: 'edu.drawing.trendLine', icon: '╲' },
  { type: 'HorizontalLine', labelKey: 'drawing.horizontalLine', eduKey: 'edu.drawing.horizontalLine', icon: '―' },
  { type: 'VerticalLine', labelKey: 'drawing.verticalLine', eduKey: 'edu.drawing.verticalLine', icon: '│' },
  { type: 'Ray', labelKey: 'drawing.ray', eduKey: 'edu.drawing.ray', icon: '╱' },
  { type: 'FibonacciRetracement', labelKey: 'drawing.fibonacci', eduKey: 'edu.drawing.fibonacci', icon: 'F' },
];

export function DrawingToolbar() {
  const { activeDrawingTool, startDrawing, cancelDrawing, clearAllDrawings } = useDrawings();
  const { t } = useI18n();

  return (
    <aside
      className="flex w-11 flex-col items-center gap-1.5 border-r py-3"
      style={{ background: 'var(--bg-secondary)', borderColor: 'var(--border-color)' }}
    >
      {TOOLS.map((tool) => (
        <EduTooltip key={tool.type} eduKey={tool.eduKey}>
          <Tooltip content={t(tool.labelKey)}>
            <Button
              size="sm"
              variant="ghost"
              active={activeDrawingTool === tool.type}
              onClick={() => {
                if (activeDrawingTool === tool.type) {
                  cancelDrawing();
                } else {
                  startDrawing(tool.type);
                }
              }}
              className="w-7 h-7 text-xs rounded-md"
            >
              {tool.icon}
            </Button>
          </Tooltip>
        </EduTooltip>
      ))}

      <div className="mt-auto" />

      <Tooltip content={t('drawing.clearAll')}>
        <Button
          size="sm"
          variant="ghost"
          onClick={clearAllDrawings}
          className="w-7 h-7 text-xs"
        >
          ✕
        </Button>
      </Tooltip>
    </aside>
  );
}
