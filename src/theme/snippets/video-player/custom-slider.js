/**
 * Eigener Slider (Timeline & Lautstärke) – übernommen aus
 * legacy/sanaxo.github.io/src/partials/swiper-with-video-player/swiper-with-video-player.js
 * (Abschnitt "SLIDER").
 *
 * Prinzip wie im Original:
 *   - Maus/Touch setzt das Attribut data-value-value (0 … 1) auf [data-js-slider]
 *   - ein MutationObserver bemerkt die Änderung, setzt --seek-position und
 *     löst das Event "customSliderInput" mit { detail: { value } } aus
 *   - der Player hört auf "customSliderInput"
 *
 * Änderungen gegenüber dem Original (markiert mit ÄNDERUNG):
 *   - pro Slider aufrufbar und mit `signal` wieder abbaubar (für React)
 *   - Maus UND Touch werden registriert (vorher entweder/oder → Touch-Laptops)
 */
export function initCustomSlider(sliderContainerElement, signal) {
  const sliderElement = sliderContainerElement.querySelector('[data-js-slider]');
  const sliderThumb = sliderContainerElement.querySelector('[data-js-slider-thumb]'); // eslint-disable-line no-unused-vars

  let sliderInUse = false;

  const sliderMouseMovment = (event) => {
    event.preventDefault();
    const sliderElementRectangle = sliderElement.getBoundingClientRect();
    const horizontalCursorPosition =
      Math.min(Math.max(0, event.x - sliderElementRectangle.x), sliderElementRectangle.width) /
      sliderElementRectangle.width;

    sliderElement.setAttribute('data-value-value', horizontalCursorPosition);

    sliderElement.style.setProperty('--seek-position', horizontalCursorPosition);
  };

  const sliderTouchMovement = (event) => {
    event.preventDefault();

    let touchPositionX = 0;
    let touchPositionY = 0; // eslint-disable-line no-unused-vars

    if (event.touches && event.touches[0]) {
      touchPositionX = event.touches[0].clientX;
      touchPositionY = event.touches[0].clientY;
    } else if (event.originalEvent && event.originalEvent.changedTouches[0]) {
      touchPositionX = event.originalEvent.changedTouches[0].clientX;
      touchPositionY = event.originalEvent.changedTouches[0].clientY;
    } else if (event.clientX && event.clientY) {
      touchPositionX = event.clientX;
      touchPositionY = event.clientY;
    }

    const sliderElementRectangle = sliderElement.getBoundingClientRect();
    const horizontalCursorPosition =
      Math.min(Math.max(0, touchPositionX - sliderElementRectangle.x), sliderElementRectangle.width) /
      sliderElementRectangle.width;

    sliderElement.setAttribute('data-value-value', horizontalCursorPosition);
    sliderElement.style.setProperty('--seek-position', horizontalCursorPosition);
  };

  const initialzeMouseMovement = (event) => {
    event.preventDefault();

    sliderInUse = (event.buttons & 1) === 1;

    sliderMouseMovment(event);
  };

  // ÄNDERUNG: Touch und Maus beide registrieren, passive:false damit preventDefault greift
  ['touchstart', 'touchmove'].forEach((event) => {
    sliderContainerElement.addEventListener(event, sliderTouchMovement, { passive: false, signal });
  });
  sliderContainerElement.addEventListener(
    'mousemove',
    (event) => {
      if (sliderInUse) sliderMouseMovment(event);
    },
    { signal },
  );
  sliderContainerElement.addEventListener('mousedown', initialzeMouseMovement, { signal });
  document.addEventListener(
    'mouseup',
    (event) => {
      if (sliderInUse) initialzeMouseMovement(event);
    },
    { signal },
  );
  document.addEventListener(
    'mousemove',
    (event) => {
      if (sliderInUse) sliderMouseMovment(event);
    },
    { signal },
  );

  const checkSliderValue = (mutationList) => {
    mutationList.forEach(function (mutation) {
      if (mutation.type === 'attributes' && mutation.attributeName === 'data-value-value') {
        const sliderValue = sliderElement.getAttribute('data-value-value');
        const sliderInputEvent = new CustomEvent('customSliderInput', {
          detail: { value: sliderValue },
        });
        sliderElement.style.setProperty('--seek-position', sliderValue);
        mutation.target.dispatchEvent(sliderInputEvent);
      } else return;
    });
  };

  const sliderValueObserver = new MutationObserver(checkSliderValue);
  sliderValueObserver.observe(sliderElement, { attributes: true });
  signal.addEventListener('abort', () => sliderValueObserver.disconnect());
}
