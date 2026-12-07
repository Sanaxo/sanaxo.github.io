/**
 * Zustand des CMS (Reducer) + alle Bearbeitungs-Operationen.
 *
 * Inhalte werden bei jeder Änderung geklont und dann "ganz normal" mutiert –
 * das ist einfacher zu lesen als verschachtelte Spread-Operatoren.
 * Jede Änderung landet im Verlauf (Rückgängig / Wiederholen).
 */
import { createSection, createBlock } from '../theme/lib/schema.js';
import { uid } from '../theme/lib/helpers.js';

export const initialState = {
  status: 'loading', // loading | ready | error
  error: null,
  content: null, // { settings, pages }
  savedJson: '', // letzter gespeicherter Stand (zum Vergleichen)
  past: [],
  future: [],
  lastEdit: null, // { key, time } – zum Zusammenfassen von Tipp-Änderungen
  schemas: null, // Section-Schemas aus der Vorschau
  ui: {
    pageHandle: 'index',
    selection: null, // { group, sectionId, blockId? } | { kind: 'theme' } | { kind: 'page' }
    device: 'desktop',
    lang: null, // Sprache, die gerade bearbeitet wird (null = Standardsprache)
    modal: null, // { type, ...props }
    scrollToken: 0, // erhöht sich, wenn die Vorschau zur Auswahl scrollen soll
  },
};

const HISTORY_LIMIT = 150;
const COALESCE_MS = 900;

export function reducer(state, action) {
  switch (action.type) {
    case 'LOAD': {
      const handle = state.ui.pageHandle in action.content.pages ? state.ui.pageHandle : 'index';
      return {
        ...state,
        status: 'ready',
        content: action.content,
        savedJson: JSON.stringify(action.content),
        past: [],
        future: [],
        ui: { ...state.ui, pageHandle: handle },
      };
    }
    case 'ERROR':
      return { ...state, status: 'error', error: action.error };

    case 'SCHEMAS':
      return { ...state, schemas: action.schemas };

    case 'EDIT': {
      const draft = structuredClone(state.content);
      const uiPatch = action.fn(draft, state) || null;
      const now = Date.now();
      const coalesce =
        action.key && state.lastEdit && state.lastEdit.key === action.key && now - state.lastEdit.time < COALESCE_MS;
      return {
        ...state,
        content: draft,
        past: coalesce ? state.past : [...state.past, { content: state.content, ui: state.ui }].slice(-HISTORY_LIMIT),
        future: [],
        lastEdit: { key: action.key || null, time: now },
        ui: uiPatch ? { ...state.ui, ...uiPatch } : state.ui,
      };
    }

    case 'UNDO': {
      if (!state.past.length) return state;
      const prev = state.past[state.past.length - 1];
      return {
        ...state,
        content: prev.content,
        past: state.past.slice(0, -1),
        future: [{ content: state.content, ui: state.ui }, ...state.future],
        lastEdit: null,
        ui: { ...state.ui, pageHandle: prev.ui.pageHandle in prev.content.pages ? prev.ui.pageHandle : 'index' },
      };
    }
    case 'REDO': {
      if (!state.future.length) return state;
      const next = state.future[0];
      return {
        ...state,
        content: next.content,
        past: [...state.past, { content: state.content, ui: state.ui }],
        future: state.future.slice(1),
        lastEdit: null,
        ui: { ...state.ui, pageHandle: next.ui.pageHandle in next.content.pages ? next.ui.pageHandle : 'index' },
      };
    }

    case 'SAVED':
      return { ...state, savedJson: action.json };

    case 'UI':
      return { ...state, ui: { ...state.ui, ...action.patch } };

    case 'SELECT':
      return {
        ...state,
        ui: {
          ...state.ui,
          selection: action.selection,
          scrollToken: action.scroll ? state.ui.scrollToken + 1 : state.ui.scrollToken,
        },
      };

    default:
      return state;
  }
}

// ---------------------------------------------------------------------------
//  Zugriff auf Section-Listen
// ---------------------------------------------------------------------------

export const GROUPS = [
  { id: 'header', label: 'Header', hint: 'Auf allen Seiten' },
  { id: 'page', label: 'Seite', hint: 'Nur diese Seite' },
  { id: 'footer', label: 'Footer', hint: 'Auf allen Seiten' },
];

/** Liefert das Array mit Sections einer Gruppe (header/page/footer). */
export function getSectionList(content, group, pageHandle) {
  if (group === 'page') {
    const page = content.pages[pageHandle];
    page.sections = page.sections || [];
    return page.sections;
  }
  content.settings.layout = content.settings.layout || {};
  content.settings.layout[group] = content.settings.layout[group] || [];
  return content.settings.layout[group];
}

export function findSection(content, group, pageHandle, sectionId) {
  return getSectionList(content, group, pageHandle).find((s) => s.id === sectionId);
}

const move = (list, from, to) => {
  const [item] = list.splice(from, 1);
  list.splice(to, 0, item);
};

// ---------------------------------------------------------------------------
//  Operationen – jede liefert eine Funktion für dispatch({ type: 'EDIT', fn })
//  Rückgabewert der Funktion = optionaler UI-Patch (z.B. neue Auswahl)
// ---------------------------------------------------------------------------

export const ops = {
  addSection: (group, type, schema, index) => (c, s) => {
    const list = getSectionList(c, group, s.ui.pageHandle);
    const section = createSection(type, schema);
    list.splice(index ?? list.length, 0, section);
    return { selection: { group, sectionId: section.id }, scrollToken: s.ui.scrollToken + 1 };
  },

  removeSection: (group, sectionId) => (c, s) => {
    const list = getSectionList(c, group, s.ui.pageHandle);
    list.splice(
      list.findIndex((x) => x.id === sectionId),
      1,
    );
    return { selection: null };
  },

  duplicateSection: (group, sectionId) => (c, s) => {
    const list = getSectionList(c, group, s.ui.pageHandle);
    const index = list.findIndex((x) => x.id === sectionId);
    const copy = structuredClone(list[index]);
    copy.id = uid('s');
    copy.blocks = (copy.blocks || []).map((b) => ({ ...b, id: uid('b') }));
    delete copy.anchor;
    list.splice(index + 1, 0, copy);
    return { selection: { group, sectionId: copy.id }, scrollToken: s.ui.scrollToken + 1 };
  },

  moveSection: (group, from, to) => (c, s) => move(getSectionList(c, group, s.ui.pageHandle), from, to),

  toggleSection: (group, sectionId) => (c, s) => {
    const section = findSection(c, group, s.ui.pageHandle, sectionId);
    section.disabled = !section.disabled;
    if (!section.disabled) delete section.disabled;
  },

  setSectionSetting: (group, sectionId, key, value) => (c, s) => {
    findSection(c, group, s.ui.pageHandle, sectionId).settings[key] = value;
  },

  setSectionField: (group, sectionId, key, value) => (c, s) => {
    const section = findSection(c, group, s.ui.pageHandle, sectionId);
    if (value === '' || value == null) delete section[key];
    else section[key] = value;
  },

  addBlock: (group, sectionId, blockType, schema) => (c, s) => {
    const section = findSection(c, group, s.ui.pageHandle, sectionId);
    const block = createBlock(blockType, schema);
    section.blocks = [...(section.blocks || []), block];
    return { selection: { group, sectionId, blockId: block.id }, scrollToken: s.ui.scrollToken + 1 };
  },

  removeBlock: (group, sectionId, blockId) => (c, s) => {
    const section = findSection(c, group, s.ui.pageHandle, sectionId);
    section.blocks = section.blocks.filter((b) => b.id !== blockId);
    return { selection: { group, sectionId } };
  },

  duplicateBlock: (group, sectionId, blockId) => (c, s) => {
    const section = findSection(c, group, s.ui.pageHandle, sectionId);
    const index = section.blocks.findIndex((b) => b.id === blockId);
    const copy = { ...structuredClone(section.blocks[index]), id: uid('b') };
    section.blocks.splice(index + 1, 0, copy);
    return { selection: { group, sectionId, blockId: copy.id } };
  },

  moveBlock: (group, sectionId, from, to) => (c, s) =>
    move(findSection(c, group, s.ui.pageHandle, sectionId).blocks, from, to),

  toggleBlock: (group, sectionId, blockId) => (c, s) => {
    const block = findSection(c, group, s.ui.pageHandle, sectionId).blocks.find((b) => b.id === blockId);
    block.disabled = !block.disabled;
    if (!block.disabled) delete block.disabled;
  },

  setBlockSetting: (group, sectionId, blockId, key, value) => (c, s) => {
    findSection(c, group, s.ui.pageHandle, sectionId).blocks.find((b) => b.id === blockId).settings[key] = value;
  },

  setTheme: (key, value) => (c) => {
    c.settings.theme = c.settings.theme || {};
    c.settings.theme[key] = value;
  },

  resetTheme: () => (c) => {
    c.settings.theme = {};
  },

  setSite: (key, value) => (c) => {
    c.settings.site = c.settings.site || {};
    c.settings.site[key] = value;
  },

  setPageField: (key, value) => (c, s) => {
    c.pages[s.ui.pageHandle][key] = value;
  },

  createPage: (handle, title, copyFrom) => (c) => {
    const base = copyFrom ? structuredClone(c.pages[copyFrom]) : { sections: [] };
    base.sections = (base.sections || []).map((sec) => ({
      ...sec,
      id: uid('s'),
      blocks: (sec.blocks || []).map((b) => ({ ...b, id: uid('b') })),
    }));
    const maxOrder = Math.max(0, ...Object.values(c.pages).map((p) => (p.navOrder ?? 0) < 90 ? p.navOrder ?? 0 : 0));
    c.pages[handle] = { ...base, title, navLabel: title, description: '', showInNav: true, navOrder: maxOrder + 1 };
    return { pageHandle: handle, selection: { kind: 'page' } };
  },

  deletePage: (handle) => (c) => {
    delete c.pages[handle];
    return { pageHandle: 'index', selection: null };
  },

  /** Seite umbenennen – Links "page:alt" überall auf "page:neu" anpassen */
  renamePage: (from, to) => (c) => {
    const json = JSON.stringify(c).split(`"page:${from}"`).join(`"page:${to}"`);
    const next = JSON.parse(json);
    const pages = {};
    for (const [handle, page] of Object.entries(next.pages)) pages[handle === from ? to : handle] = page;
    c.settings = next.settings;
    c.pages = pages;
    return { pageHandle: to };
  },
};

/** "Mein tolles Projekt!" → "mein-tolles-projekt" */
export function slugify(text) {
  return String(text)
    .toLowerCase()
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .replace(/ß/g, 'ss')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}
