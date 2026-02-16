import { Dropdown, DropdownItem } from '@/shared/ui/Dropdown';
import { Button } from '@/shared/ui/Button';
import { useI18n, type Locale } from '@/shared/i18n';

const LANGUAGES: { value: Locale; labelKey: 'lang.ko' | 'lang.en' }[] = [
  { value: 'ko', labelKey: 'lang.ko' },
  { value: 'en', labelKey: 'lang.en' },
];

export function LanguageSelector() {
  const { locale, setLocale, t } = useI18n();

  return (
    <Dropdown
      trigger={
        <Button size="sm" variant="ghost">
          {locale.toUpperCase()}
        </Button>
      }
      align="right"
    >
      {LANGUAGES.map((lang) => (
        <DropdownItem
          key={lang.value}
          active={locale === lang.value}
          onClick={() => setLocale(lang.value)}
        >
          {t(lang.labelKey)}
        </DropdownItem>
      ))}
    </Dropdown>
  );
}
