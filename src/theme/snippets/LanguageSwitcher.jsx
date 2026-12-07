/**
 * Snippet: LanguageSwitcher
 * Links auf die aktuelle Seite in allen anderen Sprachen (DE | EN).
 * Das Attribut data-lang-switch merkt sich die Wahl
 * (siehe src/site/features/language-preference.js).
 *
 *   <LanguageSwitcher />              → "DE | EN"
 *   <LanguageSwitcher style="name" /> → "Deutsch | English"
 */
import { useSite } from '../lib/site-context.js';
import { pageUrl, cx } from '../lib/helpers.js';
import { t } from '../lib/i18n.js';
import './LanguageSwitcher.scss';

export default function LanguageSwitcher({ style = 'code', className }) {
  const { page, lang, languages } = useSite();
  if (!languages || languages.length < 2) return null;

  return (
    <nav className={cx('lang-switch', className)} aria-label={t('language.label')}>
      {languages.map((code) => {
        const name = t(`language.names.${code}`);
        const label = style === 'name' ? name : code.toUpperCase();
        return code === lang ? (
          <span key={code} className="lang-switch__item is-active" aria-current="true" lang={code}>
            {label}
          </span>
        ) : (
          <a
            key={code}
            className="lang-switch__item"
            href={pageUrl(page.handle === '404' ? 'index' : page.handle, code)}
            hrefLang={code}
            lang={code}
            data-lang-switch={code}
            title={t('language.switch_to', { language: name }, code)}
          >
            {label}
          </a>
        );
      })}
    </nav>
  );
}
