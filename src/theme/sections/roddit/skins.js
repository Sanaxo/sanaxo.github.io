/**
 * Alle Skins (Designs) von Roddit.
 *
 * Neuen Skin hinzufügen:
 *   1. Hier eintragen: { value: 'mein-skin', label: 'Mein Skin' }
 *   2. Datei ./skins/mein-skin.scss anlegen (Vorlage: standard.scss)
 *   3. In ../roddit.jsx importieren: import './roddit/skins/mein-skin.scss';
 *
 * Jeder Skin ist nur CSS: Die Klasse .roddit-app--<value> sitzt auf dem
 * App-Rahmen, alles darin wird über diese Klasse gestaltet.
 */
export const SKINS = [
  { value: 'standard', label: 'Standard' },
  { value: 'ps3', label: 'PS3' },
  { value: 'basic2', label: 'Basic 2' },
  { value: 'win98', label: 'Win98' },
];
