import { Dropdown, DropdownItem } from '@/shared/ui/Dropdown';
import { Button } from '@/shared/ui/Button';
import { useAppStore } from '@/shared/stores/appStore';
import { CHART_TYPES } from '@/shared/types/market';

export function ChartTypeSelector() {
  const { chartType, setChartType } = useAppStore();

  const current = CHART_TYPES.find((c) => c.value === chartType);

  return (
    <Dropdown
      trigger={
        <Button size="sm" variant="ghost">
          {current?.label ?? 'Candles'}
        </Button>
      }
    >
      {CHART_TYPES.map((ct) => (
        <DropdownItem
          key={ct.value}
          active={chartType === ct.value}
          onClick={() => setChartType(ct.value)}
        >
          {ct.label}
        </DropdownItem>
      ))}
    </Dropdown>
  );
}
