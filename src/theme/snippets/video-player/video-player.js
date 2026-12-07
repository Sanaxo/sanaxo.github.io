/**
 * Video-Player-Logik – übernommen aus
 * legacy/sanaxo.github.io/src/partials/swiper-with-video-player/swiper-with-video-player.js
 * (Funktion initializeVideo).
 *
 * Wie im Original ist das <video>-Element die "Quelle der Wahrheit": Alle
 * UI-Elemente hören auf seine Events und zeigen nur dessen Zustand an
 * (Klassen -Paused, -Theater, -Fullscreen, -MiniPlayer, -Scrubbing, data-volume).
 *
 * Aufruf (macht das Snippet VideoPlayer.jsx):
 *   const stop = initializeVideo(videoContainerElement, { previewImage: (n) => url });
 *   stop(); // alle Event-Listener wieder entfernen
 *
 * Änderungen gegenüber dem Original sind mit ÄNDERUNG markiert. Sinngemäß:
 *   - alle Listener hängen an einem AbortController → sauber abbaubar
 *   - Tastenkürzel nur für den zuletzt benutzten Player (vorher reagierten alle
 *     Player gleichzeitig) und nicht bei Strg/Alt/Cmd (Strg+F = Suchen)
 *   - Vorschaubild-Adresse kommt von außen statt fest auf sanaxo.github.io
 *   - console.log entfernt, Captions-Taste stürzt ohne Untertitel nicht mehr ab
 */
import { initCustomSlider } from './custom-slider.js';
import { installMouseStopEvent } from './mousestop.js';

// ÄNDERUNG: welcher Player reagiert auf die Tastatur?
let lastUsedContainer = null;

export function initializeVideo(videoContainer, { previewImage } = {}) {
  installMouseStopEvent(1000);
  const controller = new AbortController();
  const { signal } = controller;
  const on = (target, type, handler, options = {}) => target.addEventListener(type, handler, { ...options, signal });

  // Slider (Timeline + Lautstärke) dieses Players einrichten
  videoContainer.querySelectorAll('[data-js-slider-container]').forEach((el) => initCustomSlider(el, signal));

  const videoThumbail = videoContainer.querySelector('.Video__Thumbnail');
  const controlsContainer = videoContainer.querySelector('.Controls__Container');
  const timelineContainer = videoContainer.querySelector('.Controls__TimelineContainer');
  const timeline = timelineContainer.querySelector('.TimeLineSlider');
  const timelinePreviewImage = timeline.querySelector('.TimeLineSlider__PreviewImage');
  const playPauseButton = videoContainer.querySelector('.Controls__PlayPause');
  const volumeButton = videoContainer.querySelector('.Volume__Icon');
  const volumeSlider = videoContainer.querySelector('.VolumeSlider');
  const currentTimeElement = videoContainer.querySelector('.Duration__CurrentTime');
  const totalTimeElement = videoContainer.querySelector('.Duration__TotalTime');
  const captionsButton = videoContainer.querySelector('.Controls__ClosedCaption');
  const playbackSpeedButton = videoContainer.querySelector('.Controls__PlaybackSpeed');
  const miniPlayerButton = videoContainer.querySelector('.Controls__MiniPlayer');
  const theaterButton = videoContainer.querySelector('.Controls__Theater');
  const fullscreenButton = videoContainer.querySelector('.Controls__Fullscreen');
  const video = videoContainer.querySelector('.Video__Video');

  // ÄNDERUNG: ohne Vorschaubilder die Vorschau ausblenden
  videoContainer.classList.toggle('-NoPreview', !previewImage);
  const previewSource = (seconds) => (previewImage ? previewImage(Math.max(1, Math.floor(seconds))) : '');

  on(playPauseButton, 'click', togglePlay);

  function togglePlay() {
    video.paused ? video.play() : video.pause();
  }

  // ÄNDERUNG: diesen Player als "aktiv" merken
  const markActive = () => (lastUsedContainer = videoContainer);
  on(videoContainer, 'pointerdown', markActive);
  on(videoContainer, 'focusin', markActive);
  on(video, 'play', markActive);

  // keyboard events
  on(document, 'keydown', (e) => {
    if (lastUsedContainer !== videoContainer) return; // ÄNDERUNG
    if (e.ctrlKey || e.metaKey || e.altKey) return; // ÄNDERUNG
    const tagName = document.activeElement.tagName.toLowerCase();
    if (tagName === 'input' || tagName === 'textarea' || tagName === 'select') return;

    switch (e.key.toLowerCase()) {
      case ' ':
        if (tagName === 'button') return;
        e.preventDefault(); // ÄNDERUNG: Leertaste scrollt die Seite nicht mehr
      // fall through – wie im Original: Leertaste = K
      case 'k':
        togglePlay();
        break;
      case 'i':
        toggelMiniPlayerMode();
        break;
      case 't':
        toggleTheaterMode();
        break;
      case 'f':
        toggleFullscreenMode();
        break;
      case 'm':
        toggleMute();
        break;
      case 'arrowleft':
      case 'j':
        skip(-5);
        break;
      case 'arrowright':
      case 'l':
        skip(5);
        break;
      case 'c':
        toggleCaptions();
        break;
    }
  });

  // Playback Speed

  on(playbackSpeedButton, 'click', changePlaybackSpeed);

  function changePlaybackSpeed() {
    let newPlaybackSpeed = video.playbackRate + 0.25;
    if (newPlaybackSpeed > 2) newPlaybackSpeed = 0.25;
    video.playbackRate = newPlaybackSpeed;
    playbackSpeedButton.textContent = `${newPlaybackSpeed}x`;
  }

  // Captions – im Original auskommentiert, weil die Videos keine Untertitel haben.
  // ÄNDERUNG: funktioniert jetzt, sobald das <video> eine <track>-Spur hat.
  const captions = video.textTracks && video.textTracks[0];
  if (captions) captions.mode = 'hidden';
  else captionsButton.hidden = true;

  on(captionsButton, 'click', toggleCaptions);

  function toggleCaptions() {
    if (!captions) return;
    const areCaptionsHidden = captions.mode === 'hidden';
    captions.mode = areCaptionsHidden ? 'showing' : 'hidden';
    videoContainer.classList.toggle('-Captions', areCaptionsHidden);
  }

  // Duration
  const showTotalTime = () => {
    totalTimeElement.textContent = formatDuration(video.duration);
  };
  on(video, 'loadeddata', showTotalTime);
  on(video, 'loadedmetadata', showTotalTime); // ÄNDERUNG: Länge schon ohne Vorladen anzeigen
  if (video.readyState >= 1) showTotalTime();

  on(video, 'timeupdate', () => {
    currentTimeElement.textContent = formatDuration(video.currentTime);
    const videoProgress = video.currentTime / video.duration;
    timelineContainer.style.setProperty('--progress-position', videoProgress);
  });

  const leadingZeroFormatter = new Intl.NumberFormat(undefined, {
    minimumIntegerDigits: 2,
  });

  function formatDuration(time) {
    if (!Number.isFinite(time)) return '0:00'; // ÄNDERUNG
    const seconds = Math.floor(time % 60);
    const minutes = Math.floor(time / 60) % 60;
    const hours = Math.floor(time / 3600);
    if (hours === 0) {
      return `${minutes}:${leadingZeroFormatter.format(seconds)}`;
    } else {
      return `${hours}:${leadingZeroFormatter.format(minutes)}:${leadingZeroFormatter.format(seconds)}`;
    }
  }

  function skip(duration) {
    video.currentTime += duration;
  }

  //Timeline

  let videoIsScrubbing = false;
  let notScrubbing = true;
  let videoWasPaused = false;

  const toggleMouseScrubbing = (event) => {
    videoContainer.classList.toggle('-Scrubbing');

    notScrubbing = false;

    videoIsScrubbing = (event.buttons & 1) === 1;

    timelineScrubbing();
  };

  const toggleTouchScrubbing = (event) => {
    videoContainer.classList.toggle('-Scrubbing');

    if (event.type === 'touchstart') {
      notScrubbing = false;
      videoIsScrubbing = true;
      timelineScrubbing();
    }
    if (event.type === 'touchend') {
      videoIsScrubbing = false;
      timelineScrubbing();
    }
  };

  const hoverPreview = (event) => {
    const timelineContainerRectangle = timelineContainer.getBoundingClientRect();
    const horizontalCursorPosition =
      Math.min(Math.max(0, event.x - timelineContainerRectangle.x), timelineContainerRectangle.width) /
      timelineContainerRectangle.width;

    const previewImageSource = previewSource(horizontalCursorPosition * video.duration);
    if (previewImageSource) timelinePreviewImage.src = previewImageSource;
    timelineContainer.style.setProperty('--preview-position', horizontalCursorPosition);
  };

  const updateVideoCurrentTime = () => {
    const timeSliderValue = timeline.getAttribute('data-value-value');
    if (!Number.isFinite(video.duration) || timeSliderValue == null) return; // ÄNDERUNG

    video.currentTime = timeSliderValue * video.duration;
  };

  const handleTimelineUpate = () => {
    const timeSliderValue = timeline.getAttribute('data-value-value');

    // ÄNDERUNG: Vorschaubilder nur beim Ziehen laden – vorher wurde bei jedem
    // timeupdate (4×/Sekunde) ein Bild angefragt
    if (!videoIsScrubbing) return;

    const previewImageSource = previewSource(timeSliderValue * video.duration);
    if (previewImageSource) {
      timelinePreviewImage.src = previewImageSource;
      videoThumbail.src = previewImageSource;
    }
    timelineContainer.style.setProperty('--preview-position', timeSliderValue);
    timelineContainer.style.setProperty('--progress-position', timeSliderValue);
  };

  const timelineScrubbing = () => {
    if (videoIsScrubbing) {
      videoWasPaused = video.paused;
      video.pause();
    } else {
      updateVideoCurrentTime();

      if (!videoWasPaused) {
        video.play();
      }

      notScrubbing = true;
    }
  };

  // ÄNDERUNG: Touch UND Maus registrieren (vorher entweder/oder)
  on(timeline, 'touchstart', toggleTouchScrubbing, { passive: true });
  on(document, 'touchmove', () => {
    if (videoIsScrubbing) timelineScrubbing();
  });
  on(timeline, 'touchend', toggleTouchScrubbing);
  on(timeline, 'mousedown', toggleMouseScrubbing);
  on(timeline, 'mousemove', hoverPreview);
  on(document, 'mouseup', (event) => {
    if (videoIsScrubbing) toggleMouseScrubbing(event);
  });

  on(timeline, 'customSliderInput', handleTimelineUpate);

  on(video, 'timeupdate', () => {
    if (notScrubbing) {
      const videoProgress = video.currentTime / video.duration;
      timeline.setAttribute('data-value-value', videoProgress);
    }
  });

  //Volume Controls

  function toggleMute() {
    video.muted = !video.muted;
  }

  on(volumeSlider, 'customSliderInput', (event) => {
    if (video.muted) return;
    video.volume = event.detail.value;
    video.muted = Number(event.detail.value) === 0;
  });

  on(video, 'volumechange', () => {
    volumeSlider.setAttribute('data-value-value', video.volume);
    let volumeLevel;
    if (video.muted || video.volume === 0) {
      volumeSlider.setAttribute('data-value-value', 0);
      volumeLevel = 'muted';
    } else if (video.volume >= 0.5) {
      volumeLevel = 'high';
    } else {
      volumeLevel = 'low';
    }

    videoContainer.dataset.volume = volumeLevel;
  });

  on(volumeButton, 'click', toggleMute);

  //ViewModes

  function toggelMiniPlayerMode() {
    if (videoContainer.classList.contains('-MiniPlayer')) {
      document.exitPictureInPicture();
    } else if (video.requestPictureInPicture) {
      video.requestPictureInPicture();
    }
  }

  function toggleTheaterMode() {
    videoContainer.classList.toggle('-Theater');
  }

  function toggleFullscreenMode() {
    if (document.fullscreenElement == null) {
      videoContainer.requestFullscreen();
    } else {
      document.exitFullscreen();
    }
  }

  on(miniPlayerButton, 'click', toggelMiniPlayerMode);
  on(theaterButton, 'click', toggleTheaterMode);
  on(fullscreenButton, 'click', toggleFullscreenMode);
  on(document, 'fullscreenchange', () => {
    // ÄNDERUNG: nur dieser Player ist im Vollbild, nicht alle
    videoContainer.classList.toggle('-Fullscreen', document.fullscreenElement === videoContainer);
  });
  on(video, 'enterpictureinpicture', () => {
    videoContainer.classList.add('-MiniPlayer');
  });
  on(video, 'leavepictureinpicture', () => {
    videoContainer.classList.remove('-MiniPlayer');
  });

  // Play/Pause
  on(video, 'play', () => {
    videoContainer.classList.remove('-Paused');
  });

  on(video, 'pause', () => {
    videoContainer.classList.add('-Paused');
  });

  on(video, 'click', togglePlay);

  const hideControls = () => {
    if (controlsContainer.classList.contains('-VisuallyHidden')) return;
    else {
      controlsContainer.classList.add('-VisuallyHidden');
    }
  };
  const showControls = () => {
    if (!controlsContainer.classList.contains('-VisuallyHidden')) return;
    else {
      controlsContainer.classList.remove('-VisuallyHidden');
    }
  };

  // ÄNDERUNG: benannte Funktionen, damit removeEventListener auch wirklich greift
  let hideTimeout;
  const onMouseStop = () => {
    if (video.currentTime > 0 && !video.paused && !video.ended) {
      hideTimeout = setTimeout(hideControls, 1000);
    }
  };
  const onMouseMove = () => {
    clearTimeout(hideTimeout);
    showControls();
  };

  const enableMouseMovementCheck = () => {
    document.addEventListener('mousestop', onMouseStop);
    document.addEventListener('mousemove', onMouseMove);
  };

  const disableMouseMovementCheck = () => {
    document.removeEventListener('mousestop', onMouseStop);
    document.removeEventListener('mousemove', onMouseMove);
    clearTimeout(hideTimeout);
    showControls();
  };

  on(video, 'play', enableMouseMovementCheck);
  on(video, 'pause', disableMouseMovementCheck);
  on(video, 'ended', disableMouseMovementCheck);

  // Video anhalten, wenn sein Slide nicht mehr aktiv ist (wie im Original per
  // MutationObserver auf die Klasse "swiper-slide-active")
  const videoSlide = videoContainer.parentNode;
  let mutationObserver = null;
  if (videoSlide && videoSlide.classList.contains('swiper-slide')) {
    mutationObserver = new MutationObserver((mutationList) => {
      mutationList.forEach(function (mutation) {
        if (mutation.type === 'attributes' && mutation.attributeName === 'class') {
          if (!mutation.target.classList.contains('swiper-slide-active')) {
            video.pause();
          }
        } else return;
      });
    });
    mutationObserver.observe(videoSlide, { attributes: true });
  }

  // Aufräumen
  return () => {
    controller.abort();
    disableMouseMovementCheck();
    mutationObserver?.disconnect();
    if (lastUsedContainer === videoContainer) lastUsedContainer = null;
  };
}
