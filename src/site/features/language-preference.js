/**
 * Feature: Sprachwahl merken
 *
 * Klickt jemand im Sprachumschalter auf eine Sprache (Links mit
 * data-lang-switch="en"), wird das im Browser gespeichert. Die
 * Spracherkennung (language-detection.js) respektiert diese Wahl danach immer.
 */
import { storage, LANGUAGE_STORAGE_KEY } from '../lib/page-data.js';

export default function languagePreference() {
  document.addEventListener('click', (event) => {
    const link = event.target.closest('[data-lang-switch]');
    if (link) storage.set(LANGUAGE_STORAGE_KEY, link.dataset.langSwitch);
  });
}
