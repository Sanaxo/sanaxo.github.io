/**
 * Snippet: Button
 * Ein Link im Button-Look. `link` ist ein Wert vom Setting-Typ "link"
 * (z.B. "page:sketches" oder "https://github.com/...").
 *
 *   <Button link={settings.button_link} style="primary">Mehr</Button>
 */
import { resolveLink, isExternalLink, cx } from '../lib/helpers.js';
import './Button.scss';

export default function Button({ link, style = 'primary', className, children, ...rest }) {
  if (!children) return null;
  const href = resolveLink(link) || undefined;
  const external = isExternalLink(link);

  return (
    <a
      className={cx('btn', `btn--${style}`, className)}
      href={href}
      target={external ? '_blank' : undefined}
      rel={external ? 'noopener noreferrer' : undefined}
      {...rest}
    >
      <span>{children}</span>
    </a>
  );
}
