/**
 * Mittlere Spalte: iframe mit preview.html. Kommunikation per postMessage.
 */
import { useEffect, useRef, useState } from 'react';
import { useEditor, useLang } from '../context.js';
import { pageProps } from '../../theme/lib/content.js';

const WIDTHS = { desktop: '100%', tablet: '820px', mobile: '390px' };

export default function Preview() {
  const { state, dispatch } = useEditor();
  const frameRef = useRef(null);
  const [ready, setReady] = useState(0);
  const lastScroll = useRef(state.ui.scrollToken);
  const { content, ui } = state;
  const { lang } = useLang();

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

  return (
    <section className={`preview preview--${ui.device}`}>
      <div className="preview__frame-wrap" style={{ width: WIDTHS[ui.device] }}>
        <iframe ref={frameRef} src="/src/cms/preview.html" title="Vorschau" className="preview__frame" />
      </div>
    </section>
  );
}
