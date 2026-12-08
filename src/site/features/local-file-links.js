/**
 * Feature: Links beim Öffnen von der Festplatte
 *
 * Auf einem Webserver (GitHub Pages, npm run preview) öffnet ein Link auf
 * "sketches/" automatisch "sketches/index.html". Öffnet man die gebaute Seite
 * per Doppelklick direkt aus dem Ordner docs/ (Adresse beginnt mit file://),
 * würde der Browser stattdessen nur den Ordner anzeigen.
 *
 * Dieses Feature hängt in dem Fall "index.html" an alle internen Links an.
 * Online passiert nichts – dort bleiben die schönen Adressen ohne index.html.
 */
import { isLocalFile, navigableUrl } from '../lib/page-data.js';

export default function localFileLinks() {
  if (!isLocalFile()) return;

  document.addEventListener(
    'click',
    (event) => {
      const link = event.target.closest('a[href]');
      if (!link || link.target === '_blank' || event.defaultPrevented) return;
      const href = link.getAttribute('href');
      if (!href || href.startsWith('#')) return;

      const target = navigableUrl(href);
      if (target !== new URL(href, window.location.href).href) {
        event.preventDefault();
        window.location.href = target;
      }
    },
    true,
  );
}
