/**
 * Mittlere Spalte: iframe mit preview.html. Kommunikation per postMessage.
 *
 * Die Vorschau wird immer in der ECHTEN Breite des Geräts gerendert (Desktop
 * 1440 px, Tablet 820 px, Handy 390 px) und bei Bedarf verkleinert, damit sie in
 * die Spalte passt. So greifen dieselben Breakpoints wie im Browser – vorher war
 * „Desktop“ nur so breit wie die Spalte (~900 px) und zeigte z.B. den Tablet-Header.
 */
import { useEffect, useRef, useState } from 'react';
import { useEditor, useLang } from '../context.js';
import { pageProps } from '../../theme/lib/content.js';

const WIDTHS = { desktop: 1440, tablet: 820, mobile: 390 };
const FRAME_BORDER = { desktop: 2, tablet: 16, mobile: 16 }; // Rahmen um das Gerät (links + rechts)

export default function Preview() {
  const { state, dispatch } = useEditor();
  const frameRef = useRef(null);
  const areaRef = useRef(null);
  const [area, setArea] = useState({ width: 0, height: 0 }); // verfügbarer Platz in der Spalte
  const [ready, setReady] = useState(0);
  const lastScroll = useRef(state.ui.scrollToken);
  const { content, ui } = state;
  const { lang } = useLang();

  // Verfügbaren Platz messen (ändert sich beim Verkleinern des Fensters)
  useEffect(() => {
    const el = areaRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setArea({ width, height });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Nachrichten aus der Vorschau
  useEffect(() => {
    const onMessage = (event) => {
      const msg = event.data;
      if (!msg || msg.source !== 'pagebuilder-preview') return;
      if (msg.type === 'ready') setReady((n) => n + 1);
      if (msg.type === 'schemas') dispatch({ type: 'SCHEMAS', schemas: msg.schemas });
      if (msg.type === 'select') dispatch({ type: 'SELECT', selection: msg.selection });
      if (msg.type === 'navigate') {
        const patch = msg.lang ? { lang: msg.lang } : {};
        if (state.content.pages[msg.handle]) Object.assign(patch, { pageHandle: msg.handle, selection: null });
        dispatch({ type: 'UI', patch });
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [dispatch, state.content.pages]);

  // Aktuellen Stand an die Vorschau schicken
  useEffect(() => {
    if (!ready || !content.pages[ui.pageHandle]) return;
    const scroll = lastScroll.current !== ui.scrollToken;
    lastScroll.current = ui.scrollToken;
    frameRef.current?.contentWindow?.postMessage(
      {
        source: 'pagebuilder-cms',
        type: 'render',
        ...pageProps(content.settings, content.pages, ui.pageHandle, lang),
        selection: ui.selection,
        scroll,
      },
      '*',
    );
  }, [ready, content, lang, ui.pageHandle, ui.selection, ui.scrollToken]);

  // Gerätebreite + Verkleinerung, damit alles in die Spalte passt
  const deviceWidth = WIDTHS[ui.device];
  const usable = Math.max(1, area.width - FRAME_BORDER[ui.device]);
  const scale = area.width ? Math.min(1, usable / deviceWidth) : 1;
  const frameHeight = Math.max(1, area.height - FRAME_BORDER[ui.device]) / scale;

  return (
    <section className={`preview preview--${ui.device}`}>
      <div className="preview__area" ref={areaRef}>
        <div className="preview__frame-wrap" style={{ width: deviceWidth * scale + FRAME_BORDER[ui.device] }}>
          <iframe
            ref={frameRef}
            src="/src/cms/preview.html"
            title="Vorschau"
            className="preview__frame"
            style={{ width: deviceWidth, height: frameHeight, transform: `scale(${scale})` }}
          />
        </div>
        <span className="preview__size">
          {deviceWidth} px{scale < 1 ? ` · ${Math.round(scale * 100)} %` : ''}
        </span>
      </div>
    </section>
  );
}
