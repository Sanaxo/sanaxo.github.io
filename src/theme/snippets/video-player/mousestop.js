/**
 * mousestop-Event – übernommen aus legacy/.../partials/mousestopp-event/mousestopp-event.js
 *
 * Löst "mousestop" aus, wenn sich die Maus `mouseStopDelay` ms nicht bewegt hat.
 * Wird nur einmal pro Seite eingerichtet, egal wie viele Player es gibt.
 */
let installed = false;

export function installMouseStopEvent(mouseStopDelay = 1000) {
  if (installed || typeof document === 'undefined') return;
  installed = true;

  var timeout;
  document.addEventListener('mousemove', function (e) {
    clearTimeout(timeout);
    timeout = setTimeout(function () {
      var event = new CustomEvent('mousestop', {
        detail: {
          clientX: e.clientX,
          clientY: e.clientY,
        },
        bubbles: true,
        cancelable: true,
      });
      e.target.dispatchEvent(event);
    }, mouseStopDelay);
  });
}
