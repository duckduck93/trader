import { useCallback } from 'react';
import { useChartStore } from '@/shared/stores/chartStore';
import { DrawingInteraction } from '@/core/drawing-engine/interactions/DrawingInteraction';
import type { DrawingType, DrawingPoint } from '@/shared/types/market';

// Shared singleton so DrawingToolbar and ChartContainer use the same instance
const sharedInteraction = new DrawingInteraction();

export function useDrawings() {
  const { drawings, addDrawing, removeDrawing, activeDrawingTool, setActiveDrawingTool } =
    useChartStore();

  const startDrawing = useCallback(
    (type: DrawingType) => {
      setActiveDrawingTool(type);
      sharedInteraction.activate(type, (drawType, points) => {
        addDrawing({
          id: `draw_${Date.now()}`,
          type: drawType,
          points,
          color: '#2962ff',
          lineWidth: 1,
          visible: true,
        });
        setActiveDrawingTool(null);
      });
    },
    [addDrawing, setActiveDrawingTool],
  );

  const cancelDrawing = useCallback(() => {
    sharedInteraction.deactivate();
    setActiveDrawingTool(null);
  }, [setActiveDrawingTool]);

  const handleChartClick = useCallback((point: DrawingPoint) => {
    sharedInteraction.handleClick(point);
  }, []);

  const deleteDrawing = useCallback(
    (id: string) => {
      removeDrawing(id);
    },
    [removeDrawing],
  );

  const clearAllDrawings = useCallback(() => {
    for (const d of drawings) {
      removeDrawing(d.id);
    }
  }, [drawings, removeDrawing]);

  return {
    drawings,
    activeDrawingTool,
    startDrawing,
    cancelDrawing,
    handleChartClick,
    deleteDrawing,
    clearAllDrawings,
    interaction: sharedInteraction,
  };
}
