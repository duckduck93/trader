import { Dropdown, DropdownItem } from '@/shared/ui/Dropdown';
import { Button } from '@/shared/ui/Button';
import { useAppStore } from '@/shared/stores/appStore';
import { CHART_TYPES } from '@/shared/types/market';
import { useI18n, type TranslationKey } from '@/shared/i18n';
import { EduTooltip } from '@/shared/ui/EduTooltip';

const EDU_KEYS: Record<string, TranslationKey> = {
  Candlestick: 'edu.chartType.candles',
  Line: 'edu.chartType.line',
  Area: 'edu.chartType.area',
  Bar: 'edu.chartType.bars',
};

export function ChartTypeSelector() {
  const { chartType, setChartType } = useAppStore();
  const { t } = useI18n();

  const current = CHART_TYPES.find((c) => c.value === chartType);

  return (
    <Dropdown
      trigger={
        <Button size="sm" variant="ghost">
          {current ? t(current.labelKey as TranslationKey) : t('chartType.candles')}
        </Button>
      }
    >
      {CHART_TYPES.map((ct) => (
        <EduTooltip key={ct.value} eduKey={EDU_KEYS[ct.value]}>
          <DropdownItem
            active={chartType === ct.value}
            onClick={() => setChartType(ct.value)}
          >
            {t(ct.labelKey as TranslationKey)}
          </DropdownItem>
        </EduTooltip>
      ))}
    </Dropdown>
  );
}
