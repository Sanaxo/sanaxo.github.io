/**
 * Section: Video-Galerie
 * Dein Video-Player in einer Galerie. Zwei Layouts:
 *   - "slider": wie deine alte Seite (swiper-with-video-player): ein Video pro
 *               Slide, Chevrons links/rechts, Punkte, Beschreibung darunter.
 *               Markup-Klassen wie damals (VideoSwiper, swiper-slide, …), das
 *               Blättern macht jetzt dieser Code statt der Swiper-Bibliothek.
 *   - "playlist": großer Player + Liste daneben.
 * Jedes Video ist ein Block.
 */
import { useRef, useState } from 'react';
import VideoPlayer from '../snippets/VideoPlayer.jsx';
import RichText from '../snippets/RichText.jsx';
import Image from '../snippets/Image.jsx';
import Icon from '../snippets/Icon.jsx';
import { cx } from '../lib/helpers.js';
import { t } from '../lib/i18n.js';
import './video-gallery.scss';

export const schema = {
  name: 'Video-Galerie',
  icon: '▶',
  description: 'Dein Video-Player als Slider oder mit Playlist',
  settings: [
    { type: 'text', id: 'heading', label: 'Überschrift', default: 'Video Player' },
    { type: 'richtext', id: 'text', label: 'Beschreibung' },
    {
      type: 'select',
      id: 'layout',
      label: 'Layout',
      default: 'slider',
      options: [
        { value: 'slider', label: 'Slider (wie die alte Seite)' },
        { value: 'playlist', label: 'Player + Playlist' },
      ],
    },
  ],
  blocks: [
    {
      type: 'video',
      name: 'Video',
      settings: [
        { type: 'video', id: 'video', label: 'Video (Datei oder URL)' },
        {
          type: 'text',
          id: 'preview',
          label: 'Vorschaubilder (Pfad-Anfang)',
          translatable: false,
          placeholder: '/assets/videos/preview/MeinClip',
          info: 'Für die Bildvorschau auf der Timeline: aus „…/MeinClip“ wird „…/MeinClip-1.jpg“, „-2.jpg“ … (ein Bild pro Sekunde). Leer = keine Vorschau.',
        },
        { type: 'image', id: 'poster', label: 'Standbild (optional)' },
        { type: 'text', id: 'subtitle', label: 'Überschrift (z.B. Spiel)' },
        { type: 'text', id: 'title', label: 'Beschreibung', default: 'Neues Video' },
      ],
    },
  ],
  presets: [{ name: 'Video-Galerie', blocks: [{ type: 'video' }] }],
};

/** Layout "slider" – Aufbau wie swiper-with-video-player.hbs */
function VideoSwiper({ blocks }) {
  const [index, setIndex] = useState(0);
  const touchStart = useRef(null);
  const count = blocks.length;
  const go = (i) => setIndex(Math.max(0, Math.min(count - 1, i)));

  // Wischen auf der Beschreibung (auf dem Video selbst nicht – wie -NoSwipping im Original)
  const onPointerDown = (e) => {
    if (e.target.closest('.-NoSwipping')) return;
    touchStart.current = e.clientX;
  };
  const onPointerUp = (e) => {
    if (touchStart.current == null) return;
    const delta = e.clientX - touchStart.current;
    touchStart.current = null;
    if (Math.abs(delta) > 50) go(index + (delta < 0 ? 1 : -1));
  };

  return (
    <div className="VideoSwiper">
      <div className="videoswiper-container" onPointerDown={onPointerDown} onPointerUp={onPointerUp}>
        {/* ÄNDERUNG: eigener Rahmen zum Abschneiden, damit die Chevrons unten herausragen dürfen */}
        <div className="videoswiper-viewport">
        <div className="swiper-wrapper" style={{ transform: `translateX(calc(${-index} * (100% + 10px)))` }}>
          {blocks.map((block, i) => (
            <div
              key={block.id}
              className={cx('swiper-slide', i === index && 'swiper-slide-active')}
              aria-hidden={i !== index}
              {...block.attrs}
            >
              <VideoPlayer src={block.settings.video} preview={block.settings.preview} poster={block.settings.poster} />
              <div className="Video__Description">
                <h4 className="Description__Heading">{block.settings.subtitle || block.settings.title}</h4>
                {block.settings.subtitle && <p className="Description__Text">{block.settings.title}</p>}
              </div>
            </div>
          ))}
        </div>
        </div>

        {count > 1 && (
          <>
            <div className="swiper-pagination">
              {blocks.map((block, i) => (
                <button
                  key={block.id}
                  className={cx('swiper-pagination-bullet', i === index && 'swiper-pagination-bullet-active')}
                  onClick={() => go(i)}
                  aria-label={t('gallery.image_n', { n: i + 1 })}
                />
              ))}
            </div>

            <button
              className={cx('swiper-button-prev', index === 0 && 'swiper-button-disabled')}
              onClick={() => go(index - 1)}
              disabled={index === 0}
              aria-label={t('general.previous')}
              data-js-video-swiper-navigatinon
            >
              <Icon name="chevron-left" size="100%" />
            </button>
            <button
              className={cx('swiper-button-next', index === count - 1 && 'swiper-button-disabled')}
              onClick={() => go(index + 1)}
              disabled={index === count - 1}
              aria-label={t('general.next')}
              data-js-video-swiper-navigatinon
            >
              <Icon name="chevron-right" size="100%" />
            </button>
          </>
        )}
      </div>
    </div>
  );
}

/** Layout "playlist" – großer Player + Liste */
function VideoPlaylist({ blocks }) {
  const [active, setActive] = useState(0);
  const current = blocks[Math.min(active, blocks.length - 1)];

  return (
    <div className="video-gallery__layout">
      <div className="video-gallery__main">
        <VideoPlayer
          key={current?.id}
          src={current?.settings.video}
          preview={current?.settings.preview}
          poster={current?.settings.poster}
        />
        {current && (
          <div className="video-gallery__info">
            <h3>{current.settings.subtitle || current.settings.title}</h3>
            {current.settings.subtitle && <p>{current.settings.title}</p>}
          </div>
        )}
      </div>

      {blocks.length > 1 && (
        <ol className="video-gallery__list panel">
          {blocks.map((block, i) => (
            <li key={block.id} {...block.attrs}>
              <button className={cx(i === active && 'is-active')} onClick={() => setActive(i)}>
                <span className="video-gallery__thumb">
                  {block.settings.poster ? <Image src={block.settings.poster} alt="" /> : <Icon name="play" />}
                </span>
                <span className="video-gallery__meta">
                  <strong>{block.settings.title}</strong>
                  {block.settings.subtitle && <small>{block.settings.subtitle}</small>}
                </span>
              </button>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}

export default function VideoGallery({ settings, blocks }) {
  return (
    <section className={cx('video-gallery container', `video-gallery--${settings.layout}`)}>
      {(settings.heading || settings.text) && (
        <div className="section-heading">
          {settings.heading && <h2>{settings.heading}</h2>}
          <RichText html={settings.text} className="text-muted" />
        </div>
      )}

      {settings.layout === 'playlist' ? <VideoPlaylist blocks={blocks} /> : <VideoSwiper blocks={blocks} />}
    </section>
  );
}
