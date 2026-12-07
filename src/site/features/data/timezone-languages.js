/**
 * Zuordnung Zeitzone → Sprache für die Standort-Erkennung.
 * Bewusst grob: Es geht nur um eine sinnvolle Startsprache.
 * Neue Sprache? Einfach eine weitere Liste ergänzen.
 */
const ZONES = {
  de: ['Europe/Berlin', 'Europe/Busingen', 'Europe/Vienna', 'Europe/Zurich', 'Europe/Vaduz', 'Europe/Luxembourg'],
  en: [
    'Europe/London',
    'Europe/Dublin',
    'Europe/Gibraltar',
    'Europe/Isle_of_Man',
    'Europe/Jersey',
    'Europe/Guernsey',
    'Australia/',
    'Pacific/Auckland',
    'America/',
    'Asia/Singapore',
    'Asia/Kolkata',
  ],
};

/** "Europe/Berlin" → "de", unbekannt → null. Einträge mit "/" am Ende gelten als Präfix. */
export function languageFromTimeZone(zone) {
  for (const [lang, list] of Object.entries(ZONES)) {
    if (list.some((entry) => (entry.endsWith('/') ? zone.startsWith(entry) : zone === entry))) return lang;
  }
  return null;
}
