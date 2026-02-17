import { useNavigate, useLocation } from 'react-router';
import { Dropdown, DropdownItem } from '@/shared/ui/Dropdown';
import { useI18n } from '@/shared/i18n';
import { Button } from '@/shared/ui/Button';

export function HamburgerMenu() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  return (
    <Dropdown
      trigger={
        <Button size="sm" variant="ghost">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <line x1="3" y1="6" x2="21" y2="6" />
            <line x1="3" y1="12" x2="21" y2="12" />
            <line x1="3" y1="18" x2="21" y2="18" />
          </svg>
        </Button>
      }
    >
      <DropdownItem active={pathname === '/'} onClick={() => navigate('/')}>
        {t('nav.chart')}
      </DropdownItem>
      <DropdownItem active={pathname === '/simulation'} onClick={() => navigate('/simulation')}>
        {t('nav.simulation')}
      </DropdownItem>
    </Dropdown>
  );
}
