import { useLanguage } from '@/i18n/languageContext';
import type { Language } from '@/i18n/translations';

interface LanguageSwitcherProps {
  /** Extra classes so the header and the mobile menu can place the control differently. */
  className?: string;
  /** Use light-on-dark colours for the Deep Maroon mobile menu. */
  isOnDarkBackground?: boolean;
}

/**
 * Two-button English / Gujarati toggle. The active language is exposed with aria-pressed and each
 * button carries a full-sentence aria-label in the CURRENT language. Choosing a language re-renders
 * the whole site through LanguageProvider and remembers the choice for the next visit.
 */
export function LanguageSwitcher({ className = '', isOnDarkBackground = false }: LanguageSwitcherProps) {
  const { language, setLanguage, t } = useLanguage();

  const languageOptions: Array<{ code: Language; shortLabel: string; ariaLabel: string }> = [
    { code: 'en', shortLabel: t('language.enShort'), ariaLabel: t('language.enAria') },
    { code: 'gu', shortLabel: t('language.guShort'), ariaLabel: t('language.guAria') },
  ];

  const groupToneClass = isOnDarkBackground
    ? 'border-on-primary/35 bg-on-primary/10'
    : 'border-outline-variant bg-surface-container-low';

  return (
    <div
      role="group"
      aria-label={t('language.groupAria')}
      className={`inline-flex items-center rounded-full border p-0.5 ${groupToneClass} ${className}`}
    >
      {languageOptions.map((languageOption) => {
        const isActiveLanguage = language === languageOption.code;
        const activeToneClass = isOnDarkBackground
          ? 'bg-tertiary text-on-tertiary'
          : 'bg-primary text-on-primary';
        const idleToneClass = isOnDarkBackground
          ? 'text-on-primary'
          : 'text-on-surface hover:bg-surface-container';
        return (
          <button
            key={languageOption.code}
            type="button"
            lang={languageOption.code}
            aria-pressed={isActiveLanguage}
            aria-label={languageOption.ariaLabel}
            onClick={() => setLanguage(languageOption.code)}
            className={`min-w-9 h-9 px-2.5 rounded-full font-label text-label-md transition-colors duration-state-change ${
              isActiveLanguage ? activeToneClass : idleToneClass
            }`}
          >
            {languageOption.shortLabel}
          </button>
        );
      })}
    </div>
  );
}
