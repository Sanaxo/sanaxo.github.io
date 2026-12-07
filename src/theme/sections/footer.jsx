/**
 * Section: Footer
 */
import Image from '../snippets/Image.jsx';
import RichText from '../snippets/RichText.jsx';
import { resolveLink, isExternalLink } from '../lib/helpers.js';
import './footer.scss';

export const schema = {
  name: 'Footer',
  icon: '▁',
  description: 'Fußzeile mit Text und Links',
  groups: ['footer'],
  limit: 1,
  settings: [
    { type: 'text', id: 'heading', label: 'Überschrift', default: 'Droggelbecher' },
    { type: 'richtext', id: 'text', label: 'Text', default: 'Danke fürs Vorbeischauen!' },
    { type: 'text', id: 'copyright', label: 'Copyright-Zeile', default: '© {year} Droggelbecher' },
  ],
  blocks: [
    {
      type: 'link',
      name: 'Link',
      settings: [
        { type: 'text', id: 'label', label: 'Beschriftung', default: 'GitHub' },
        { type: 'link', id: 'link', label: 'Ziel', default: 'https://github.com/Sanaxo' },
        { type: 'image', id: 'icon', label: 'Icon' },
      ],
    },
  ],
};

export default function Footer({ settings, blocks }) {
  const year = new Date().getFullYear();
  return (
    <div className="site-footer container">
      <div className="site-footer__inner panel">
        <div>
          {settings.heading && <h3 className="site-footer__heading">{settings.heading}</h3>}
          <RichText html={settings.text} className="text-muted" />
        </div>
        {blocks.length > 0 && (
          <ul className="site-footer__links">
            {blocks.map((block) => (
              <li key={block.id} {...block.attrs}>
                <a
                  href={resolveLink(block.settings.link)}
                  target={isExternalLink(block.settings.link) ? '_blank' : undefined}
                  rel="noopener noreferrer"
                >
                  {block.settings.icon && <Image src={block.settings.icon} alt="" />}
                  <span>{block.settings.label}</span>
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>
      {settings.copyright && <p className="site-footer__copy">{settings.copyright.replace('{year}', year)}</p>}
    </div>
  );
}
