/**
 * Section: Projekt-Karten
 * Das Herzstück der alten Startseite: große Karten mit Titel links und zwei
 * Bildebenen rechts, die sich mit der Maus/Handyneigung bewegen.
 * Jede Karte ist ein Block → beliebig viele Karten.
 */
import TiltLayers from '../snippets/TiltLayers.jsx';
import { cx, resolveLink, isExternalLink } from '../lib/helpers.js';
import './project-cards.scss';

export const schema = {
  name: 'Projekt-Karten',
  icon: '▤',
  description: 'Große Karten mit 3D-Tilt-Bildebenen (Legacy-Startseite)',
  settings: [
    { type: 'text', id: 'heading', label: 'Überschrift', default: 'Projekte' },
    { type: 'text', id: 'subheading', label: 'Untertitel', default: '' },
    {
      type: 'select',
      id: 'layout',
      label: 'Layout',
      default: 'rows',
      options: [
        { value: 'rows', label: 'Untereinander (Legacy)' },
        { value: 'alternate', label: 'Untereinander, abwechselnd' },
        { value: 'grid', label: 'Raster (2 Spalten)' },
      ],
    },
    { type: 'range', id: 'card_height', label: 'Kartenhöhe', min: 220, max: 600, step: 10, unit: 'px', default: 380 },
    { type: 'range', id: 'depth', label: 'Tilt-Stärke', min: 0, max: 3, step: 0.1, default: 1.2 },
  ],
  blocks: [
    {
      type: 'card',
      name: 'Karte',
      settings: [
        { type: 'text', id: 'title', label: 'Titel', default: 'Neues Projekt' },
        { type: 'textarea', id: 'text', label: 'Kurzbeschreibung' },
        { type: 'link', id: 'link', label: 'Link' },
        { type: 'image', id: 'layer_back', label: 'Bild / Hintergrund-Ebene' },
        { type: 'image', id: 'layer_front', label: 'Vordergrund-Ebene (optional)' },
        {
          type: 'select',
          id: 'front_fit',
          label: 'Vordergrund einpassen',
          default: 'cover',
          options: [
            { value: 'cover', label: 'Füllen' },
            { value: 'contain', label: 'Komplett zeigen' },
          ],
        },
      ],
    },
  ],
  presets: [{ name: 'Projekt-Karten', blocks: [{ type: 'card' }, { type: 'card' }] }],
};

export default function ProjectCards({ settings, blocks }) {
  return (
    <section className={cx('project-cards container', `project-cards--${settings.layout}`)}>
      {(settings.heading || settings.subheading) && (
        <div className="section-heading">
          {settings.heading && <h2>{settings.heading}</h2>}
          {settings.subheading && <p>{settings.subheading}</p>}
        </div>
      )}

      <div className="project-cards__list" style={{ '--card-h': `${settings.card_height}px` }}>
        {blocks.map((block) => {
          const { title, text, link, layer_back, layer_front, front_fit } = block.settings;
          const Tag = link ? 'a' : 'div';
          const external = isExternalLink(link);
          return (
            <Tag
              key={block.id}
              className="project-card"
              href={link ? resolveLink(link) : undefined}
              target={external ? '_blank' : undefined}
              rel={external ? 'noopener noreferrer' : undefined}
              {...block.attrs}
            >
              <div className="project-card__text">
                <h3 className="project-card__title">{title}</h3>
                {text && <p className="project-card__desc">{text}</p>}
              </div>
              <TiltLayers
                className="project-card__media"
                back={layer_back}
                front={layer_front}
                alt={title}
                fit={front_fit}
                depth={settings.depth}
              />
            </Tag>
          );
        })}
      </div>
    </section>
  );
}
