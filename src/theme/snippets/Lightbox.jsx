/**
 * Snippet: Lightbox
 * Vollbild-Galerie mit Pfeilen, Tastatur (← → Esc), Wischen und Thumbnails.
 * Moderne Version des Bild-Modals aus "newstart" der alten Seite.
 *
 *   const [open, setOpen] = useState(-1);
 *   <Lightbox items={[{ src, title, caption }]} index={open} onClose={() => setOpen(-1)} onChange={setOpen} />
 */
import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import Image from './Image.jsx';
import Icon from './Icon.jsx';
import { t } from '../lib/i18n.js';
import './Lightbox.scss';

export default function Lightbox({ items = [], index = -1, onClose, onChange }) {
  const open = index >= 0 && index < items.length;
  const startX = useRef(null);
  const thumbsRef = useRef(null);

  const go = (dir) => onChange?.((index + dir + items.length) % items.length);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.();
      if (e.key === 'ArrowRight') go(1);
      if (e.key === 'ArrowLeft') go(-1);
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    thumbsRef.current?.children[index]?.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKey);
    };
  });

  if (!open || typeof document === 'undefined') return null;
  const item = items[index];

  return createPortal(
    <div className="lightbox" role="dialog" aria-modal="true" aria-label={item.title || t('gallery.image')}>
      <button className="lightbox__backdrop" aria-label={t('general.close')} onClick={onClose} />

      <div
        className="lightbox__frame"
        onPointerDown={(e) => (startX.current = e.clientX)}
        onPointerUp={(e) => {
          if (startX.current == null) return;
          const delta = e.clientX - startX.current;
          if (Math.abs(delta) > 50) go(delta < 0 ? 1 : -1);
          startX.current = null;
        }}
      >
        <figure className="lightbox__figure" key={index}>
          <Image src={item.src} alt={item.caption || item.title} eager />
          {(item.title || item.caption) && (
            <figcaption>
              {item.title && <strong>{item.title}</strong>}
              {item.caption && <span>{item.caption}</span>}
            </figcaption>
          )}
        </figure>

        {items.length > 1 && (
          <>
            <button className="lightbox__nav lightbox__nav--prev" onClick={() => go(-1)} aria-label={t('gallery.previous_image')}>
              <Icon name="chevron-left" />
            </button>
            <button className="lightbox__nav lightbox__nav--next" onClick={() => go(1)} aria-label={t('gallery.next_image')}>
              <Icon name="chevron-right" />
            </button>
          </>
        )}
      </div>

      {items.length > 1 && (
        <div className="lightbox__thumbs" ref={thumbsRef}>
          {items.map((thumb, i) => (
            <button
              key={i}
              className={i === index ? 'is-active' : undefined}
              onClick={() => onChange?.(i)}
              aria-label={t('gallery.image_n', { n: i + 1 })}
            >
              <Image src={thumb.src} alt="" />
            </button>
          ))}
        </div>
      )}

      <button className="lightbox__close" onClick={onClose}>
        <Icon name="close" /> <span>{t('general.close')}</span>
      </button>
      <div className="lightbox__counter">
        {index + 1} / {items.length}
      </div>
    </div>,
    document.body,
  );
}
