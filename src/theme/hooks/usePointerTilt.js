import { useEffect, useRef } from 'react';

/**
 * Setzt die CSS-Variablen --px und --py (Werte von -1 bis 1) auf ein Element,
 * abhängig von der Mausposition bzw. – auf Handys – der Geräteneigung.
 *
 * Nachfolger der Tilt-/Parallax-Logik aus start.js und parallax-effect.js der
 * alten Seite. Statt jedes Bild per JS zu drehen, wird nur noch die Position
 * als CSS-Variable gesetzt; die eigentliche Bewegung steht im SCSS:
 *
 *   transform: rotateY(calc(var(--px) * 6deg));
 *
 * Benutzung:
 *   const ref = usePointerTilt();            // ganze Seite steuert den Effekt
 *   const ref = usePointerTilt('element');   // nur wenn Maus über dem Element
 *   return <div ref={ref}>...</div>;
 */
export default function usePointerTilt(mode = 'window') {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let frame = 0;
    let px = 0;
    let py = 0;
    const clamp = (v) => Math.max(-1, Math.min(1, v));

    const apply = () => {
      frame = 0;
      el.style.setProperty('--px', px.toFixed(3));
      el.style.setProperty('--py', py.toFixed(3));
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(apply);
    };

    const onPointerMove = (event) => {
      if (event.pointerType === 'touch') return;
      const rect = el.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > window.innerHeight) return; // nicht sichtbar
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      if (mode === 'element') {
        px = clamp((event.clientX - cx) / (rect.width / 2));
        py = clamp((event.clientY - cy) / (rect.height / 2));
      } else {
        px = clamp((event.clientX - cx) / (window.innerWidth / 2));
        py = clamp((event.clientY - cy) / (window.innerHeight / 2));
      }
      schedule();
    };

    const reset = () => {
      px = 0;
      py = 0;
      schedule();
    };

    const onOrientation = (event) => {
      if (event.gamma == null) return;
      px = clamp(event.gamma / 45);
      py = clamp((event.beta - 45) / 45);
      schedule();
    };

    const target = mode === 'element' ? el : window;
    target.addEventListener('pointermove', onPointerMove, { passive: true });
    if (mode === 'element') el.addEventListener('pointerleave', reset);

    const isTouch = window.matchMedia('(pointer: coarse)').matches;
    if (isTouch) window.addEventListener('deviceorientation', onOrientation);

    return () => {
      cancelAnimationFrame(frame);
      target.removeEventListener('pointermove', onPointerMove);
      el.removeEventListener('pointerleave', reset);
      window.removeEventListener('deviceorientation', onOrientation);
    };
  }, [mode]);

  return ref;
}
