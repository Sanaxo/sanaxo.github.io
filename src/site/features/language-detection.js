/**
 * Feature: Automatische Spracherkennung
 *
 * Wer die Seite zum ersten Mal über die Standardsprache betritt (z.B. "/"),
 * wird – falls passend – auf seine Sprache umgeleitet (z.B. "/en/").
 *
 * Einstellbar im CMS unter Theme → Sprachen → "Automatische Spracherkennung":
 *   off          aus
 *   browser      Spracheinstellung des Browsers (navigator.languages)
 *   geo          Standort, geschätzt über die Zeitzone des Geräts
 *   browser_geo  erst Browser, dann Standort
 *
 * Warum Zeitzone statt IP-Geolocation?
 *   Die Seite ist statisch (GitHub Pages) – es gibt keinen Server, der die IP
 *   auswerten könnte. Ein externer Geo-IP-Dienst würde die IP der Besucher an
 *   Dritte schicken (DSGVO, Cookie-Banner …). Die Zeitzone kennt der Browser
 *   selbst, es wird nichts übertragen und nicht nach Erlaubnis gefragt.
 *
 * Es wird NICHT umgeleitet, wenn …
 *   - die Person schon selbst eine Sprache gewählt hat (Sprachumschalter),
 *   - sie innerhalb der Seite navigiert (nur beim "Betreten" der Seite),
 *   - in dieser Sitzung schon einmal automatisch umgeleitet wurde,
 *   - sie direkt eine nicht-Standardsprache aufruft (z.B. Link auf /en/).
 *
 * @returns {boolean} true, wenn gerade umgeleitet wird
 */
import { getLanguageConfig, urlForLanguage, storage, LANGUAGE_STORAGE_KEY } from '../lib/page-data.js';
import { languageFromTimeZone } from './data/timezone-languages.js';

const SESSION_KEY = 'portfolio.language-detected';

/** Erste Browsersprache, die die Seite anbietet ("en-US" → "en"). */
function languageFromBrowser(supported) {
  const preferred = navigator.languages?.length ? navigator.languages : [navigator.language];
  for (const tag of preferred) {
    const base = String(tag || '').toLowerCase().split('-')[0];
    if (supported.includes(base)) return base;
  }
  return null;
}

/** Sprache aus der Zeitzone, nur wenn die Seite sie anbietet. */
function languageFromGeo(supported) {
  let zone = '';
  try {
    zone = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
  } catch {
    return null;
  }
  const lang = languageFromTimeZone(zone);
  return lang && supported.includes(lang) ? lang : null;
}

/** Ermittelt die gewünschte Sprache nach eingestellter Methode. */
export function detectLanguage(method, supported) {
  if (method === 'browser') return languageFromBrowser(supported);
  if (method === 'geo') return languageFromGeo(supported);
  if (method === 'browser_geo') return languageFromBrowser(supported) || languageFromGeo(supported);
  return null;
}

function cameFromThisSite() {
  try {
    return !!document.referrer && new URL(document.referrer).origin === window.location.origin;
  } catch {
    return false;
  }
}

function alreadyDetectedThisSession() {
  try {
    return window.sessionStorage.getItem(SESSION_KEY) === '1';
  } catch {
    return false;
  }
}

function markDetected() {
  try {
    window.sessionStorage.setItem(SESSION_KEY, '1');
  } catch {
    /* egal */
  }
}

export default function languageDetection(data) {
  const { languages, defaultLang, detection } = getLanguageConfig(data);
  if (detection === 'off' || languages.length < 2) return false;

  // 1) Eigene Wahl hat immer Vorrang
  const chosen = storage.get(LANGUAGE_STORAGE_KEY);
  if (chosen && languages.includes(chosen)) {
    if (chosen !== data.lang && data.lang === defaultLang && !cameFromThisSite()) {
      window.location.replace(urlForLanguage(data, chosen));
      return true;
    }
    return false;
  }

  // 2) Automatisch – nur beim Betreten der Seite über die Standardsprache
  if (data.lang !== defaultLang || cameFromThisSite() || alreadyDetectedThisSession()) return false;
  markDetected();

  const detected = detectLanguage(detection, languages);
  if (detected && detected !== data.lang) {
    window.location.replace(urlForLanguage(data, detected));
    return true;
  }
  return false;
}
