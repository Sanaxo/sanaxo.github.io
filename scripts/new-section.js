/**
 * Legt eine neue Section an (JSX + SCSS) – fertig zum Anpassen.
 *
 *   npm run new:section -- mein-slider "Mein Slider"
 */
import fs from 'node:fs';
import path from 'node:path';
import { ROOT } from './vite-shared.js';

const [type, ...nameParts] = process.argv.slice(2);
const name = nameParts.join(' ') || type;

if (!type || !/^[a-z][a-z0-9-]*$/.test(type)) {
  console.error('Bitte einen Namen in kebab-case angeben, z.B.:\n  npm run new:section -- mein-slider "Mein Slider"');
  process.exit(1);
}

const dir = path.join(ROOT, 'src', 'theme', 'sections');
const jsx = path.join(dir, `${type}.jsx`);
const scss = path.join(dir, `${type}.scss`);
if (fs.existsSync(jsx)) {
  console.error(`src/theme/sections/${type}.jsx gibt es schon.`);
  process.exit(1);
}

const component = type.replace(/(^|-)([a-z0-9])/g, (_, __, c) => c.toUpperCase());

fs.writeFileSync(
  jsx,
  `/**
 * Section: ${name}
 */
import Image from '../snippets/Image.jsx';
import RichText from '../snippets/RichText.jsx';
import './${type}.scss';

// Das Schema beschreibt, welche Felder das CMS anzeigt.
export const schema = {
  name: '${name}',
  icon: '◆',
  description: 'Kurze Beschreibung für die Section-Auswahl',
  settings: [
    { type: 'text', id: 'heading', label: 'Überschrift', default: '${name}' },
    { type: 'richtext', id: 'text', label: 'Text' },
  ],
  blocks: [
    {
      type: 'item',
      name: 'Eintrag',
      settings: [
        { type: 'image', id: 'image', label: 'Bild' },
        { type: 'text', id: 'title', label: 'Titel', default: 'Eintrag' },
      ],
    },
  ],
  presets: [{ name: '${name}', blocks: [{ type: 'item' }, { type: 'item' }] }],
};

// Die Komponente bekommt die Werte aus dem CMS als "settings" und "blocks".
// Schreib einfach HTML – nur "class" heißt hier "className".
export default function ${component}({ settings, blocks }) {
  return (
    <section className="${type} container">
      {settings.heading && <h2>{settings.heading}</h2>}
      <RichText html={settings.text} />

      <div className="${type}__items">
        {blocks.map((block) => (
          <div key={block.id} className="${type}__item panel" {...block.attrs}>
            <Image src={block.settings.image} alt={block.settings.title} />
            <h3>{block.settings.title}</h3>
          </div>
        ))}
      </div>
    </section>
  );
}
`,
);

fs.writeFileSync(
  scss,
  `// Mixins wie @include mobile, @include glass usw. sind automatisch verfügbar.
.${type} {
  &__items {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
    gap: 1rem;
  }

  &__item img {
    width: 100%;
    aspect-ratio: 4 / 3;
    object-fit: cover;
    border-radius: calc(var(--radius) / 2);
  }
}
`,
);

console.log(`✔ Angelegt:\n  src/theme/sections/${type}.jsx\n  src/theme/sections/${type}.scss\nDie Section erscheint sofort im CMS unter „Section hinzufügen“.`);
