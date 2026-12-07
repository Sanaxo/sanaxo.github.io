/**
 * Section: Feuer-Banner
 * Der Doom-Feuer-Effekt aus der letzten Version der alten Startseite,
 * jetzt als einstellbare Section mit Text darüber.
 */
import { useEffect, useRef, useState } from 'react';
import './fire-banner.scss';

export const schema = {
  name: 'Feuer-Banner',
  icon: '🔥',
  description: 'Animiertes Pixel-Feuer (Doom-Fire) mit Überschrift',
  settings: [
    { type: 'text', id: 'heading', label: 'Überschrift', default: 'Droggelbecher' },
    { type: 'text', id: 'subheading', label: 'Untertitel', default: 'Pixel, Code & Kunst' },
    { type: 'range', id: 'height', label: 'Höhe', min: 160, max: 700, step: 10, unit: 'px', default: 320 },
    { type: 'range', id: 'resolution', label: 'Pixelgröße', min: 2, max: 10, step: 1, unit: 'px', default: 4 },
    { type: 'range', id: 'cooling', label: 'Abkühlung (Flammenhöhe)', min: 1, max: 6, step: 1, default: 2 },
    { type: 'range', id: 'wind', label: 'Wind', min: 0, max: 4, step: 1, default: 2 },
    { type: 'range', id: 'fps', label: 'Geschwindigkeit (FPS)', min: 10, max: 60, step: 5, default: 30 },
  ],
};

// Die 37 originalen Doom-Feuerfarben
const PALETTE = [
  [7, 7, 7], [31, 7, 7], [47, 15, 7], [71, 15, 7], [87, 23, 7], [103, 31, 7], [119, 31, 7], [143, 39, 7],
  [159, 47, 7], [175, 63, 7], [191, 71, 7], [199, 71, 7], [223, 79, 7], [223, 87, 7], [223, 95, 7],
  [215, 95, 7], [215, 103, 15], [207, 111, 15], [207, 119, 15], [207, 127, 15], [207, 135, 23],
  [199, 135, 23], [199, 143, 23], [199, 151, 31], [191, 159, 31], [191, 167, 39], [191, 167, 47],
  [191, 175, 47], [183, 175, 47], [183, 183, 47], [183, 183, 55], [207, 207, 111], [223, 223, 159],
  [239, 239, 199], [255, 255, 255], [255, 255, 255], [255, 255, 255],
];

export default function FireBanner({ settings }) {
  const canvasRef = useRef(null);
  const [width, setWidth] = useState(0);
  const { resolution, cooling, wind, fps, height } = settings;

  // Breite beobachten, damit die Pixel nach einem Resize nicht verzerrt sind
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !('ResizeObserver' in window)) return;
    const ro = new ResizeObserver(([entry]) => setWidth(Math.round(entry.contentRect.width / 40) * 40));
    ro.observe(canvas);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !width) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const ctx = canvas.getContext('2d');
    const w = Math.max(40, Math.round(width / resolution));
    const h = Math.max(20, Math.round(height / resolution));
    canvas.width = w;
    canvas.height = h;

    const pixels = new Uint8Array(w * h);
    for (let x = 0; x < w; x++) pixels[(h - 1) * w + x] = 36;
    const img = ctx.createImageData(w, h);

    const step = () => {
      for (let x = 0; x < w; x++) {
        for (let y = 1; y < h; y++) {
          const heat = pixels[y * w + x];
          if (heat === 0) {
            pixels[(y - 1) * w + x] = 0;
            continue;
          }
          const rand = Math.floor(Math.random() * (wind + 1));
          const dx = x - rand + Math.floor(wind / 2);
          if (dx < 0 || dx >= w) continue;
          const decay = Math.floor(Math.random() * (cooling + 1));
          pixels[(y - 1) * w + dx] = Math.max(0, heat - decay);
        }
      }
      for (let i = 0; i < pixels.length; i++) {
        const c = PALETTE[pixels[i]];
        img.data[i * 4] = c[0];
        img.data[i * 4 + 1] = c[1];
        img.data[i * 4 + 2] = c[2];
        img.data[i * 4 + 3] = pixels[i] === 0 ? 0 : 255;
      }
      ctx.putImageData(img, 0, 0);
    };

    // Vorlauf, damit das Feuer sofort sichtbar ist
    for (let i = 0; i < h; i++) step();
    if (reduced) return;

    let raf = 0;
    let last = 0;
    let visible = true;
    const io = new IntersectionObserver(([entry]) => (visible = entry.isIntersecting));
    io.observe(canvas);

    const loop = (t) => {
      raf = requestAnimationFrame(loop);
      if (!visible || t - last < 1000 / fps) return;
      last = t;
      step();
    };
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, [resolution, cooling, wind, fps, height, width]);

  return (
    <section className="fire-banner container" style={{ '--fire-h': `${height}px` }}>
      <canvas ref={canvasRef} className="fire-banner__canvas" aria-hidden="true" />
      <div className="fire-banner__content">
        {settings.heading && <h2>{settings.heading}</h2>}
        {settings.subheading && <p>{settings.subheading}</p>}
      </div>
    </section>
  );
}
