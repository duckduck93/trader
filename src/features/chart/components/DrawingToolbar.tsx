import { Button } from '@/shared/ui/Button';
import { Tooltip } from '@/shared/ui/Tooltip';
import { useDrawings } from '../hooks/useDrawings';
import type { DrawingType } from '@/shared/types/market';

const TOOLS: { type: DrawingType; label: string; icon: string }[] = [
  { type: 'TrendLine', label: 'Trend Line', icon: '╲' },
  { type: 'HorizontalLine', label: 'Horizontal Line', icon: '―' },
  { type: 'VerticalLine', label: 'Vertical Line', icon: '│' },
  { type: 'Ray', label: 'Ray', icon: '╱' },
  { type: 'FibonacciRetracement', label: 'Fibonacci', icon: 'F' },
];

export function DrawingToolbar() {
  const { activeDrawingTool, startDrawing, cancelDrawing, clearAllDrawings } = useDrawings();

  return (
    <aside
      className="flex w-10 flex-col items-center gap-1 border-r py-2"
      style={{ background: 'var(--bg-secondary)', borderColor: 'var(--border-color)' }}
    >
      {TOOLS.map((tool) => (
        <Tooltip key={tool.type} content={tool.label}>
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
            className="w-7 h-7 text-xs"
          >
            {tool.icon}
          </Button>
        </Tooltip>
      ))}

      <div className="mt-auto" />

      <Tooltip content="Clear All">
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
