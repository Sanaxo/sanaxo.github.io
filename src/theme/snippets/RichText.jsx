/**
 * Snippet: RichText
 * Gibt Text aus einem "richtext"-Feld aus. Einfaches HTML (<b>, <i>, <a>, <br>,
 * <ul>…) ist erlaubt. Leerzeilen werden zu Absätzen.
 *
 *   <RichText html={settings.text} />
 */
import { cx } from '../lib/helpers.js';

function toHtml(text) {
  if (!text) return '';
  if (/<(p|ul|ol|h\d|div)[\s>]/i.test(text)) return text; // ist schon HTML
  return text
    .split(/\n{2,}/)
    .map((para) => `<p>${para.replace(/\n/g, '<br>')}</p>`)
    .join('');
}

export default function RichText({ html, className, as: Tag = 'div' }) {
  if (!html) return null;
  return <Tag className={cx('rte', className)} dangerouslySetInnerHTML={{ __html: toHtml(html) }} />;
}
