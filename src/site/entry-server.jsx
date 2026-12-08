/**
 * Wird nur beim Build benutzt: rendert eine Seite zu einem HTML-String.
 * Die zusätzlichen Exporte braucht scripts/build-site.js für <head>, URLs & Sprachen.
 */
import { renderToString } from 'react-dom/server';
import Site from '../theme/lib/Site.jsx';

export { localize, languageConfig, setLanguageState } from '../theme/lib/i18n.js';
export { pageUrl, asset, setRoot } from '../theme/lib/helpers.js';

export function render(props) {
  return renderToString(<Site {...props} />);
}
