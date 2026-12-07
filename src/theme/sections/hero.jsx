/**
 * Section: Hero
 * Großer Einstieg mit Überschrift (AERIAL-Schrift) und zwei Bildebenen,
 * die sich mit der Maus bewegen – inspiriert von "BG layer 0/1" der alten Seite.
 */
import TiltLayers from '../snippets/TiltLayers.jsx';
import Button from '../snippets/Button.jsx';
import RichText from '../snippets/RichText.jsx';
import { cx } from '../lib/helpers.js';
import './hero.scss';

export const schema = {
  name: 'Hero',
  icon: '★',
  description: 'Großer Seitenanfang mit Parallax-Bildebenen',
  settings: [
    { type: 'text', id: 'eyebrow', label: 'Kleine Überzeile', default: 'Portfolio' },
    { type: 'text', id: 'heading', label: 'Überschrift', default: 'Droggelbecher' },
    { type: 'richtext', id: 'text', label: 'Text', default: 'Zeichnungen, 3D-Renderings und JavaScript-Experimente.' },
    { type: 'header', content: 'Bildebenen' },
    { type: 'image', id: 'layer_back', label: 'Hintergrund-Ebene', default: '/assets/backgrounds/bg-layer-0.png' },
    { type: 'image', id: 'layer_front', label: 'Vordergrund-Ebene (transparentes PNG)' },
    { type: 'range', id: 'depth', label: 'Parallax-Stärke', min: 0, max: 3, step: 0.1, default: 1 },
    { type: 'header', content: 'Layout' },
    {
      type: 'select',
      id: 'layout',
      label: 'Layout',
      default: 'overlay',
      options: [
        { value: 'overlay', label: 'Text über dem Bild' },
        { value: 'split', label: 'Text links, Bild rechts' },
      ],
    },
    {
      type: 'select',
      id: 'height',
      label: 'Höhe',
      default: 'large',
      options: [
        { value: 'small', label: 'Klein' },
        { value: 'large', label: 'Groß' },
        { value: 'full', label: 'Ganzer Bildschirm' },
      ],
    },
    {
      type: 'radio',
      id: 'align',
      label: 'Textausrichtung',
      default: 'center',
      options: [
        { value: 'left', label: 'Links' },
        { value: 'center', label: 'Mitte' },
      ],
    },
  ],
  blocks: [
    {
      type: 'button',
      name: 'Button',
      limit: 3,
      settings: [
        { type: 'text', id: 'label', label: 'Beschriftung', default: 'Projekte ansehen' },
        { type: 'link', id: 'link', label: 'Link', default: '#' },
        {
          type: 'select',
          id: 'style',
          label: 'Stil',
          default: 'primary',
          options: [
            { value: 'primary', label: 'Akzent' },
            { value: 'secondary', label: 'Dunkel' },
            { value: 'outline', label: 'Umriss' },
          ],
        },
      ],
    },
  ],
  presets: [{ name: 'Hero', blocks: [{ type: 'button' }] }],
};

export default function Hero({ settings, blocks }) {
  const split = settings.layout === 'split';

  return (
    <section className={cx('hero', `hero--${settings.layout}`, `hero--${settings.height}`, `hero--align-${settings.align}`)}>
      <div className="hero__inner container">
        <TiltLayers
          className="hero__media"
          back={settings.layer_back}
          front={settings.layer_front}
          depth={settings.depth}
          fit="contain"
        />

        <div className={cx('hero__content', split && 'panel')}>
          {settings.eyebrow && <span className="eyebrow">{settings.eyebrow}</span>}
          {settings.heading && <h1 className="hero__heading">{settings.heading}</h1>}
          <RichText html={settings.text} className="hero__text" />
          {blocks.length > 0 && (
            <div className="hero__buttons">
              {blocks.map((block) => (
                <Button key={block.id} link={block.settings.link} style={block.settings.style} {...block.attrs}>
                  {block.settings.label}
                </Button>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
