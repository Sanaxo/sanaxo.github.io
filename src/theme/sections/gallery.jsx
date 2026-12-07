/**
 * Section: Galerie
 * Bilder-Raster; ein Klick öffnet die Lightbox mit Slider und Thumbnails.
 * Jedes Bild ist ein Block.
 */
import { useState } from 'react';
import Image from '../snippets/Image.jsx';
import Lightbox from '../snippets/Lightbox.jsx';
import Icon from '../snippets/Icon.jsx';
import RichText from '../snippets/RichText.jsx';
import { cx } from '../lib/helpers.js';
import { t } from '../lib/i18n.js';
import './gallery.scss';

export const schema = {
  name: 'Galerie',
  icon: '▦',
  description: 'Bilder-Raster mit Lightbox',
  settings: [
    { type: 'text', id: 'heading', label: 'Überschrift', default: 'Galerie' },
    { type: 'richtext', id: 'text', label: 'Beschreibung' },
    {
      type: 'select',
      id: 'style',
      label: 'Darstellung',
      default: 'grid',
      options: [
        { value: 'grid', label: 'Gleichmäßiges Raster' },
        { value: 'masonry', label: 'Mauerwerk (Originalformat)' },
      ],
    },
    { type: 'range', id: 'columns', label: 'Spalten (Desktop)', min: 2, max: 5, step: 1, default: 3 },
    {
      type: 'select',
      id: 'ratio',
      label: 'Bildformat (nur Raster)',
      default: '4 / 5',
      options: [
        { value: '1 / 1', label: 'Quadrat' },
        { value: '4 / 5', label: 'Hochformat' },
        { value: '16 / 9', label: 'Querformat' },
      ],
    },
    { type: 'checkbox', id: 'show_titles', label: 'Titel unter den Bildern zeigen', default: true },
    { type: 'checkbox', id: 'lightbox', label: 'Lightbox beim Klick öffnen', default: true },
  ],
  blocks: [
    {
      type: 'image',
      name: 'Bild',
      settings: [
        { type: 'image', id: 'image', label: 'Bild' },
        { type: 'text', id: 'title', label: 'Titel' },
        { type: 'textarea', id: 'caption', label: 'Beschreibung' },
      ],
    },
  ],
  presets: [{ name: 'Galerie', blocks: [{ type: 'image' }, { type: 'image' }, { type: 'image' }] }],
};

export default function Gallery({ settings, blocks }) {
  const [open, setOpen] = useState(-1);
  const items = blocks.map((b) => ({ src: b.settings.image, title: b.settings.title, caption: b.settings.caption }));

  return (
    <section className={cx('gallery container', `gallery--${settings.style}`)}>
      {(settings.heading || settings.text) && (
        <div className="section-heading">
          {settings.heading && <h2>{settings.heading}</h2>}
          <RichText html={settings.text} className="text-muted" />
        </div>
      )}

      <div className="gallery__grid" style={{ '--cols': settings.columns, '--ratio': settings.ratio }}>
        {blocks.map((block, i) => (
          <figure key={block.id} className="gallery__item" {...block.attrs}>
            <button
              className="gallery__thumb"
              onClick={() => settings.lightbox && setOpen(i)}
              disabled={!settings.lightbox}
              aria-label={t('gallery.zoom', { title: block.settings.title || t('gallery.image') })}
            >
              <Image src={block.settings.image} alt={block.settings.caption || block.settings.title} />
              {settings.lightbox && (
                <span className="gallery__zoom">
                  <Icon name="zoom" />
                </span>
              )}
            </button>
            {settings.show_titles && block.settings.title && <figcaption>{block.settings.title}</figcaption>}
          </figure>
        ))}
      </div>

      <Lightbox items={items} index={open} onClose={() => setOpen(-1)} onChange={setOpen} />
    </section>
  );
}
