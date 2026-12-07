/**
 * Hilfsfunktionen rund um Section-Schemas.
 * Wird vom Theme UND vom CMS benutzt – darf deshalb keine CSS/SCSS importieren.
 */
import { uid } from './helpers.js';

/** Setting-Typen, die nur Beschriftung sind und keinen Wert speichern. */
export const DISPLAY_ONLY = ['header', 'paragraph'];

/** Standardwerte aus einer Settings-Liste lesen: [{id, default}] → {id: default} */
export function defaultsFor(settings = []) {
  const out = {};
  for (const setting of settings) {
    if (!setting.id || DISPLAY_ONLY.includes(setting.type)) continue;
    if (setting.default !== undefined) out[setting.id] = setting.default;
    else if (setting.type === 'checkbox') out[setting.id] = false;
    else if (setting.type === 'range' || setting.type === 'number') out[setting.id] = setting.min ?? 0;
    else out[setting.id] = '';
  }
  return out;
}

/** Schema vervollständigen, damit Sections nur das Nötigste angeben müssen. */
export function normalizeSchema(schema = {}, type) {
  return {
    name: schema.name || type,
    description: schema.description || '',
    icon: schema.icon || '▦',
    groups: schema.groups || ['page'], // wo darf die Section hin? 'page' | 'header' | 'footer'
    limit: schema.limit || 0, // 0 = unbegrenzt oft pro Seite
    max_blocks: schema.max_blocks || 0,
    settings: schema.settings || [],
    blocks: (schema.blocks || []).map((b) => ({ name: b.type, settings: [], limit: 0, ...b })),
    presets: schema.presets || [],
  };
}

/** Neue Section-Instanz aus Schema (+ optional Preset) erzeugen. */
export function createSection(type, schema, preset = schema.presets?.[0]) {
  const blocks = (preset?.blocks || []).map((b) => createBlock(b.type, schema, b.settings));
  return {
    id: uid('s'),
    type,
    settings: { ...defaultsFor(schema.settings), ...(preset?.settings || {}) },
    blocks,
  };
}

/** Neue Block-Instanz erzeugen. */
export function createBlock(blockType, sectionSchema, settings = {}) {
  const blockSchema = sectionSchema.blocks.find((b) => b.type === blockType);
  return {
    id: uid('b'),
    type: blockType,
    settings: { ...defaultsFor(blockSchema?.settings), ...settings },
  };
}
