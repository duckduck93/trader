import type { ReactNode } from 'react';
import { Tooltip } from './Tooltip';
import { useI18n, type TranslationKey } from '@/shared/i18n';

interface EduTooltipProps {
  eduKey: TranslationKey;
  children: ReactNode;
  className?: string;
}

export function EduTooltip({ eduKey, children, className }: EduTooltipProps) {
  const { t } = useI18n();
  const description = t(eduKey);

  if (!description) return <>{children}</>;

  return (
    <Tooltip content={description} delay={1000} maxWidth={280} className={className}>
      {children}
    </Tooltip>
  );
}
