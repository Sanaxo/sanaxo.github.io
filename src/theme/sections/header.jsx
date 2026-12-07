/**
 * Section: Header
 * Navigation mit Logo. Seiten mit "In Navigation anzeigen" erscheinen automatisch,
 * zusätzliche Links (z.B. GitHub) kommen als Blocks dazu.
 * Auf dem Handy wird daraus ein Drawer mit Hamburger-Button (wie im Legacy-Megamenu).
 */
import { useEffect, useState } from 'react';
import Image from '../snippets/Image.jsx';
import Icon from '../snippets/Icon.jsx';
import LanguageSwitcher from '../snippets/LanguageSwitcher.jsx';
import { useSite } from '../lib/site-context.js';
import { cx, pageUrl, resolveLink, isExternalLink } from '../lib/helpers.js';
import { t } from '../lib/i18n.js';
import './header.scss';

export const schema = {
  name: 'Header',
  icon: '☰',
  description: 'Logo und Navigation',
  groups: ['header'],
  limit: 1,
  settings: [
    { type: 'text', id: 'logo_text', label: 'Logo-Text', default: 'Droggelbecher' },
    { type: 'image', id: 'logo_image', label: 'Logo-Bild (optional)' },
    { type: 'range', id: 'logo_height', label: 'Logo-Höhe', min: 20, max: 80, step: 2, unit: 'px', default: 36 },
    { type: 'header', content: 'Navigation' },
    { type: 'checkbox', id: 'show_pages', label: 'Seiten automatisch verlinken', default: true },
    { type: 'checkbox', id: 'sticky', label: 'Beim Scrollen oben fixieren', default: true },
    {
      type: 'select',
      id: 'align',
      label: 'Ausrichtung der Links',
      default: 'right',
      options: [
        { value: 'right', label: 'Rechts' },
        { value: 'center', label: 'Mitte' },
        { value: 'spread', label: 'Gleichmäßig verteilt (Legacy)' },
      ],
    },
    { type: 'header', content: 'Sprachen' },
    { type: 'checkbox', id: 'show_language_switcher', label: 'Sprachumschalter anzeigen', default: true },
    {
      type: 'radio',
      id: 'language_style',
      label: 'Darstellung',
      default: 'code',
      options: [
        { value: 'code', label: 'DE | EN' },
        { value: 'name', label: 'Deutsch | English' },
      ],
    },
  ],
  blocks: [
    {
      type: 'link',
      name: 'Link',
      settings: [
        { type: 'text', id: 'label', label: 'Beschriftung', default: 'GitHub' },
        { type: 'link', id: 'link', label: 'Ziel', default: 'https://github.com/Sanaxo' },
        { type: 'image', id: 'icon', label: 'Icon (optional)' },
      ],
    },
  ],
};

export default function Header({ settings, blocks }) {
  const { pages, page } = useSite();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navPages = settings.show_pages ? pages.filter((p) => p.showInNav) : [];

  return (
    <div className={cx('site-header', settings.sticky && 'is-sticky', scrolled && 'is-scrolled', open && 'is-open')}>
      <div className="site-header__inner container">
        <a className="site-header__logo" href={pageUrl('index')}>
          {settings.logo_image ? (
            <Image src={settings.logo_image} alt={settings.logo_text} style={{ height: settings.logo_height }} eager />
          ) : (
            settings.logo_text
          )}
        </a>

        <nav className={cx('site-header__nav', `align-${settings.align}`)}>
          <ul>
            {navPages.map((p) => (
              <li key={p.handle}>
                <a href={pageUrl(p.handle)} className={cx(p.handle === page.handle && 'is-active')}>
                  {p.navLabel || p.title}
                </a>
              </li>
            ))}
            {blocks.map((block) => (
              <li key={block.id} {...block.attrs}>
                <a
                  href={resolveLink(block.settings.link)}
                  target={isExternalLink(block.settings.link) ? '_blank' : undefined}
                  rel="noopener noreferrer"
                >
                  {block.settings.icon && <Image src={block.settings.icon} alt="" className="site-header__icon" />}
                  {block.settings.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        {settings.show_language_switcher && (
          <LanguageSwitcher style={settings.language_style} className="site-header__lang" />
        )}

        <button className="site-header__toggle" onClick={() => setOpen(!open)} aria-expanded={open} aria-label={t('general.menu')}>
          <Icon name={open ? 'close' : 'menu'} />
        </button>
      </div>
      <div className="site-header__overlay" onClick={() => setOpen(false)} />
    </div>
  );
}
