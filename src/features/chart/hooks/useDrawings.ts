import { useCallback, useRef } from 'react';
import { useChartStore } from '@/shared/stores/chartStore';
import { DrawingInteraction } from '@/core/drawing-engine/interactions/DrawingInteraction';
import type { DrawingType, DrawingPoint } from '@/shared/types/market';

export function useDrawings() {
  const { drawings, addDrawing, removeDrawing, activeDrawingTool, setActiveDrawingTool } =
    useChartStore();
  const interactionRef = useRef(new DrawingInteraction());

  const startDrawing = useCallback(
    (type: DrawingType) => {
      setActiveDrawingTool(type);
      interactionRef.current.activate(type, (drawType, points) => {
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
    interactionRef.current.deactivate();
    setActiveDrawingTool(null);
  }, [setActiveDrawingTool]);

  const handleChartClick = useCallback((point: DrawingPoint) => {
    interactionRef.current.handleClick(point);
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
    interaction: interactionRef.current,
  };
}
