import { useCallback } from 'react';
import { useChartStore } from '@/shared/stores/chartStore';
import { INDICATOR_REGISTRY } from '@/core/indicators';
import type { IndicatorConfig, IndicatorType } from '@/shared/types/market';

let nextId = 1;

export function useIndicators() {
  const { indicators, addIndicator, removeIndicator } = useChartStore();

  const addNewIndicator = useCallback(
    (type: IndicatorType) => {
      const meta = INDICATOR_REGISTRY.find((m) => m.type === type);
      if (!meta) return;

      const config: IndicatorConfig = {
        id: `ind_${nextId++}`,
        type,
        params: { ...meta.defaultParams },
        visible: true,
        color: meta.defaultColor,
      };
      addIndicator(config);
    },
    [addIndicator],
  );

  const removeIndicatorById = useCallback(
    (id: string) => {
      removeIndicator(id);
    },
    [removeIndicator],
  );

  return {
    indicators,
    addNewIndicator,
    removeIndicatorById,
  };
}
