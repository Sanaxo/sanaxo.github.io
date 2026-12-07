/**
 * Section: Parallax-Showcase
 * Die "Parallax Effect Demo" der alten JavaScript-Seite: Vorder- und
 * Hintergrund bewegen sich gegeneinander, sobald die Maus über dem Bild ist
 * (oder per Handyneigung).
 */
import TiltLayers from '../snippets/TiltLayers.jsx';
import RichText from '../snippets/RichText.jsx';
import './parallax-showcase.scss';

export const schema = {
  name: 'Parallax-Showcase',
  icon: '◩',
  description: 'Interaktive Demo mit Vorder- und Hintergrundebene',
  settings: [
    { type: 'text', id: 'heading', label: 'Überschrift', default: 'Parallax Effect Demo' },
    { type: 'image', id: 'background', label: 'Hintergrund', default: '/assets/javascript/background.png' },
    { type: 'image', id: 'foreground', label: 'Vordergrund', default: '/assets/javascript/foreground.png' },
    { type: 'range', id: 'depth', label: 'Stärke', min: 0.5, max: 4, step: 0.1, default: 2 },
    {
      type: 'select',
      id: 'mode',
      label: 'Auslöser',
      default: 'element',
      options: [
        { value: 'element', label: 'Nur wenn die Maus über dem Bild ist' },
        { value: 'window', label: 'Mausbewegung auf der ganzen Seite' },
      ],
    },
    {
      type: 'richtext',
      id: 'text',
      label: 'Beschreibung',
      default:
        'Vorder- und Hintergrund bewegen sich abhängig von der Mausposition oder – auf dem Handy – der Geräteneigung. Die Position wird als CSS-Variable gesetzt, die eigentliche Bewegung passiert per CSS-Transform.',
    },
  ],
};

export default function ParallaxShowcase({ settings }) {
  return (
    <section className="parallax-showcase container">
      {settings.heading && (
        <div className="section-heading">
          <h2>{settings.heading}</h2>
        </div>
      )}
      <div className="parallax-showcase__frame">
        <TiltLayers
          back={settings.background}
          front={settings.foreground}
          depth={settings.depth}
          mode={settings.mode}
          fit="contain"
        />
      </div>
      <RichText html={settings.text} className="parallax-showcase__text panel" />
    </section>
  );
}
