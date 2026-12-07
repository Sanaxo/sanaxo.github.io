/**
 * Snippet: Image
 * Zeigt ein Bild aus der Mediathek an (Pfad wird automatisch korrekt gemacht).
 * Ist kein Bild gesetzt, erscheint im Editor ein Platzhalter.
 *
 *   <Image src={settings.image} alt="Beschreibung" className="mein-bild" />
 */
import { asset, cx } from '../lib/helpers.js';
import { useSite } from '../lib/site-context.js';
import { t } from '../lib/i18n.js';

export default function Image({ src, alt = '', className, eager = false, placeholder, ...rest }) {
  const { editor } = useSite();

  if (!src) {
    return editor ? <div className={cx('placeholder', className)}>{placeholder || t('editor.choose_image')}</div> : null;
  }

  return (
    <img
      src={asset(src)}
      alt={alt}
      className={className}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      draggable="false"
      {...rest}
    />
  );
}
