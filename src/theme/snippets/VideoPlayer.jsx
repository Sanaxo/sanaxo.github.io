/**
 * Snippet: VideoPlayer
 * Dein eigener Video-Player (YouTube-Nachbau) aus
 * legacy/sanaxo.github.io/src/partials/swiper-with-video-player/.
 *
 * Aufbau:
 *   - Das HTML unten ist das Markup aus swiper-with-video-player.hbs
 *     (gleiche Klassen, gleiche SVG-Icons), nur in JSX-Schreibweise.
 *   - Die ganze Logik steht unverändert-nah in ./video-player/video-player.js
 *     (initializeVideo) und ./video-player/custom-slider.js – React startet sie
 *     nur, sobald der Player im Browser ist, und räumt beim Entfernen auf.
 *   - Styles: ./VideoPlayer.scss (= swiper-with-video-player.scss)
 *
 *   <VideoPlayer src="/assets/videos/clip.mp4" preview="/assets/videos/preview/clip" />
 *
 * Props:
 *   src       Video-Datei oder URL
 *   preview   Anfang der Vorschaubild-Pfade für die Timeline: aus "…/clip" wird
 *             "…/clip-1.jpg", "…/clip-2.jpg" … (ein Bild pro Sekunde)
 *   poster    Standbild vor dem Abspielen (optional)
 */
import { useEffect, useRef } from 'react';
import { initializeVideo } from './video-player/video-player.js';
import { asset, cx } from '../lib/helpers.js';
import { t } from '../lib/i18n.js';
import './VideoPlayer.scss';

/** Dateityp aus der Endung (WebM-Dateien dürfen nicht als MP4 angekündigt werden) */
const videoType = (src = '') => {
  const ext = src.split('?')[0].split('.').pop().toLowerCase();
  return { webm: 'video/webm', ogv: 'video/ogg', mov: 'video/quicktime' }[ext] || 'video/mp4';
};

export default function VideoPlayer({ src, preview, poster, className }) {
  const containerRef = useRef(null);

  // Deine Player-Logik starten (nur im Browser) und beim Entfernen aufräumen
  useEffect(() => {
    if (!src || !containerRef.current) return;
    const previewImage = preview ? (n) => `${asset(preview)}-${n}.jpg` : null;
    return initializeVideo(containerRef.current, { previewImage });
  }, [src, preview]);

  if (!src) return <div className={cx('Video__Container', 'placeholder', className)}>{t('editor.choose_video')}</div>;

  return (
    <div
      ref={containerRef}
      className={cx('Video__Container -Paused -NoSwipping', className)}
      data-volume="high"
      data-js-video
    >
      <img className="Video__Thumbnail" alt="" />
      <div className="Controls__Container">
        <div className="Controls__TimelineContainer">
          <div className="TimeLineSlider__Container" data-js-slider-container>
            <div className="TimeLineSlider" style={{ '--seek-position': 0 }} data-js-slider>
              <div className="TimeLineSlider__Thumb" data-js-slider-thumb></div>
              <img className="TimeLineSlider__PreviewImage" alt="" />
              <div className="TimeLineSlider__Progress" data-js-slider-progress></div>

              <div className="TimeLineSlider__RunnableTrack" data-js-slider-runnable-track></div>
            </div>
          </div>
        </div>
        <div className="Controls">
          <button className="Controls__PlayPause" aria-label={t('video.play')}>
            <svg className="Icon__Play" viewBox="0 0 24 24">
              <path fill="currentColor" d="M8,5.14V19.14L19,12.14L8,5.14Z"></path>
            </svg>
            <svg className="Icon__Pause" viewBox="0 0 24 24">
              <path fill="currentColor" d="M14,19H18V5H14M6,19H10V5H6V19Z"></path>
            </svg>
          </button>
          <div className="Volume__Container">
            <button className="Volume__Icon" aria-label={t('video.mute')}>
              <svg className="Icon__VolumeHigh" viewBox="0 0 24 24">
                <path
                  fill="currentColor"
                  d="M14,3.23V5.29C16.89,6.15 19,8.83 19,12C19,15.17 16.89,17.84 14,18.7V20.77C18,19.86 21,16.28 21,12C21,7.72 18,4.14 14,3.23M16.5,12C16.5,10.23 15.5,8.71 14,7.97V16C15.5,15.29 16.5,13.76 16.5,12M3,9V15H7L12,20V4L7,9H3Z"
                ></path>
              </svg>
              <svg className="Icon__VolumeLow" viewBox="0 0 24 24">
                <path
                  fill="currentColor"
                  d="M5,9V15H9L14,20V4L9,9M18.5,12C18.5,10.23 17.5,8.71 16,7.97V16C17.5,15.29 18.5,13.76 18.5,12Z"
                ></path>
              </svg>
              <svg className="Icon__VolumeMute" viewBox="0 0 24 24">
                <path
                  fill="currentColor"
                  d="M12,4L9.91,6.09L12,8.18M4.27,3L3,4.27L7.73,9H3V15H7L12,20V13.27L16.25,17.53C15.58,18.04 14.83,18.46 14,18.7V20.77C15.38,20.45 16.63,19.82 17.68,18.96L19.73,21L21,19.73L12,10.73M19,12C19,12.94 18.8,13.82 18.46,14.64L19.97,16.15C20.62,14.91 21,13.5 21,12C21,7.72 18,4.14 14,3.23V5.29C16.89,6.15 19,8.83 19,12M16.5,12C16.5,10.23 15.5,8.71 14,7.97V10.18L16.45,12.63C16.5,12.43 16.5,12.21 16.5,12Z"
                ></path>
              </svg>
            </button>
            <div className="VolumeSlider__Container" data-js-slider-container>
              <div className="VolumeSlider" style={{ '--seek-position': 1 }} data-js-slider aria-label={t('video.volume')}>
                <div className="VolumeSlider__Progress" data-js-slider-progress></div>
                <div className="VolumeSlider__Thumb" data-js-slider-thumb></div>
                <div className="VolumeSlider__RunnableTrack" data-js-slider-runnable-track></div>
              </div>
            </div>
          </div>
          <div className="Duration__Container">
            <div className="Duration__CurrentTime">0:00</div>
            /
            <div className="Duration__TotalTime"></div>
          </div>
          <button className="Controls__ClosedCaption" aria-label={t('video.captions')}>
            <svg className="Icon__Captions" viewBox="0 0 24 24">
              <path
                fill="currentColor"
                d="M18,11H16.5V10.5H14.5V13.5H16.5V13H18V14A1,1 0 0,1 17,15H14A1,1 0 0,1 13,14V10A1,1 0 0,1 14,9H17A1,1 0 0,1 18,10M11,11H9.5V10.5H7.5V13.5H9.5V13H11V14A1,1 0 0,1 10,15H7A1,1 0 0,1 6,14V10A1,1 0 0,1 7,9H10A1,1 0 0,1 11,10M19,4H5C3.89,4 3,4.89 3,6V18A2,2 0 0,0 5,20H19A2,2 0 0,0 21,18V6C21,4.89 20.1,4 19,4Z"
              ></path>
            </svg>
          </button>
          <button className="Controls__PlaybackSpeed -WideButton" aria-label={t('video.speed')}>
            1x
          </button>
          <button className="Controls__MiniPlayer" aria-label={t('video.miniplayer')}>
            <svg className="Icon__MiniPlayer" viewBox="0 0 24 24">
              <path
                fill="currentColor"
                d="M21 3H3c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h18c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H3V5h18v14zm-10-7h9v6h-9z"
              ></path>
            </svg>
          </button>
          <button className="Controls__Theater" aria-label={t('video.theater')}>
            <svg className="Icon__TheaterTall" viewBox="0 0 24 24">
              <path
                fill="currentColor"
                d="M19 6H5c-1.1 0-2 .9-2 2v8c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2zm0 10H5V8h14v8z"
              ></path>
            </svg>
            <svg className="Icon__TheaterWide" viewBox="0 0 24 24">
              <path
                fill="currentColor"
                d="M19 7H5c-1.1 0-2 .9-2 2v6c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V9c0-1.1-.9-2-2-2zm0 8H5V9h14v6z"
              ></path>
            </svg>
          </button>
          <button className="Controls__Fullscreen" aria-label={t('video.fullscreen')}>
            <svg className="Icon__FullscreenOpen" viewBox="0 0 24 24">
              <path fill="currentColor" d="M7 14H5v5h5v-2H7v-3zm-2-4h2V7h3V5H5v5zm12 7h-3v2h5v-5h-2v3zM14 5v2h3v3h2V5h-5z"></path>
            </svg>
            <svg className="Icon__FullscreenClose" viewBox="0 0 24 24">
              <path fill="currentColor" d="M5 16h3v3h2v-5H5v2zm3-8H5v2h5V5H8v3zm6 11h2v-3h3v-2h-5v5zm2-11V5h-2v5h5V8h-3z"></path>
            </svg>
          </button>
        </div>
      </div>
      {/* Im Original per createVideoElement() erzeugt – hier direkt im HTML */}
      <video className="Video__Video" preload="metadata" poster={asset(poster) || undefined} playsInline>
        <source src={asset(src)} type={videoType(src)} />
      </video>
    </div>
  );
}
