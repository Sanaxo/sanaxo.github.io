/**
 * Feature: JS-Erkennung
 *
 * Tauscht die Klasse "no-js" auf <html> gegen "js".
 * So kannst du im CSS Dinge nur dann verstecken/animieren, wenn JavaScript läuft:
 *
 *   .js .mein-element { opacity: 0; }
 */
export default function jsEnabled() {
  document.documentElement.classList.remove('no-js');
  document.documentElement.classList.add('js');
}
