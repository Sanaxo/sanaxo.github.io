/**
 * Live-Vorschau im iframe des CMS.
 *
 * - bekommt den aktuellen Inhalt per postMessage vom CMS und rendert ihn
 *   mit genau demselben Renderer wie die fertige Seite (theme/lib/Site.jsx)
 * - schickt die Section-Schemas ans CMS
 * - Klick auf eine Section/einen Block → Auswahl im CMS
 */
import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import Site from '../../theme/lib/Site.jsx';
import { getSchemas } from '../../theme/lib/registry.js';
import { getRoot } from '../../theme/lib/helpers.js';
import { getLanguages } from '../../theme/lib/i18n.js';
import './preview.scss';

const post = (message) => window.parent.postMessage({ source: 'pagebuilder-preview', ...message }, '*');

function Preview() {
  const [data, setData] = useState(null);

  useEffect(() => {
    const onMessage = (event) => {
      const msg = event.data;
      if (!msg || msg.source !== 'pagebuilder-cms') return;
      if (msg.type === 'render') setData(msg);
    };
    window.addEventListener('message', onMessage);
    post({ type: 'schemas', schemas: getSchemas() });
    post({ type: 'ready' });
    return () => window.removeEventListener('message', onMessage);
  }, []);

  // Auswahl hervorheben + hinscrollen
  useEffect(() => {
    if (!data) return;
    document.querySelectorAll('.pb-selected').forEach((el) => el.classList.remove('pb-selected'));
    const sel = data.selection;
    if (!sel?.sectionId) return;
    const el =
      (sel.blockId && document.querySelector(`[data-block-id="${sel.blockId}"]`)) ||
      document.querySelector(`[data-section-id="${sel.sectionId}"]`);
    if (!el) return;
    el.classList.add('pb-selected');
    if (data.scroll) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, [data]);

  // Klicks abfangen
  useEffect(() => {
    const onClick = (event) => {
      const link = event.target.closest('a[href]');
      if (link) {
        event.preventDefault();
        const href = link.getAttribute('href');
        if ((event.ctrlKey || event.metaKey) && href.startsWith(getRoot())) {
          // "/en/sketches/" → Sprache "en", Seite "sketches"
          const parts = href.slice(getRoot().length).split('#')[0].split('/').filter(Boolean);
          const lang = getLanguages().includes(parts[0]) ? parts.shift() : null;
          post({ type: 'navigate', handle: parts[0] || 'index', lang: lang || data?.settings?.site?.defaultLanguage });
          return;
        }
      }
      const sectionEl = event.target.closest('[data-section-id]');
      if (!sectionEl) return;
      const blockEl = event.target.closest('[data-block-id]');
      post({
        type: 'select',
        selection: {
          group: sectionEl.dataset.sectionGroup,
          sectionId: sectionEl.dataset.sectionId,
          blockId: blockEl && sectionEl.contains(blockEl) ? blockEl.dataset.blockId : undefined,
        },
      });
    };
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, [data]);

  if (!data) return <div className="pb-preview-loading">Vorschau wird geladen …</div>;
  return <Site settings={data.settings} page={data.page} pages={data.pages} lang={data.lang} editor />;
}

createRoot(document.getElementById('root')).render(<Preview />);
