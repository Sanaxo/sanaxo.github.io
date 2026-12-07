import { useEffect } from 'react';

/**
 * Blendet Sections beim Scrollen weich ein.
 * Sections, die beim Laden schon sichtbar sind, werden NICHT versteckt
 * (kein Aufflackern). Ohne JavaScript bleibt alles sichtbar.
 */
export default function useRevealSections(enabled) {
  useEffect(() => {
    if (!enabled || !('IntersectionObserver' in window)) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const elements = [...document.querySelectorAll('main .page-section')].filter(
      (el) => el.getBoundingClientRect().top > window.innerHeight,
    );

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      },
      { rootMargin: '0px 0px -10% 0px' },
    );

    elements.forEach((el) => {
      el.classList.add('reveal-armed');
      observer.observe(el);
    });

    return () => observer.disconnect();
  }, [enabled]);
}
