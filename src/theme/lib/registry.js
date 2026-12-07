/**
 * Findet automatisch alle Sections in theme/sections/*.jsx.
 * Der Dateiname ist der Section-Typ: theme/sections/hero.jsx → type "hero".
 *
 * Du musst hier nichts eintragen – neue Datei anlegen genügt.
 */
import { normalizeSchema } from './schema.js';

const modules = import.meta.glob('../sections/*.jsx', { eager: true });

export const sections = {};

for (const [path, mod] of Object.entries(modules)) {
  const type = path.split('/').pop().replace(/\.jsx$/, '');
  sections[type] = {
    type,
    component: mod.default,
    schema: normalizeSchema(mod.schema, type),
  };
}

/** Nur die (serialisierbaren) Schemas – werden ans CMS geschickt. */
export function getSchemas() {
  const out = {};
  for (const [type, entry] of Object.entries(sections)) out[type] = entry.schema;
  return JSON.parse(JSON.stringify(out));
}
