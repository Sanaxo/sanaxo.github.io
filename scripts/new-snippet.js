/**
 * Legt ein neues Snippet an (JSX + SCSS).
 *
 *   npm run new:snippet -- Badge
 */
import fs from 'node:fs';
import path from 'node:path';
import { ROOT } from './vite-shared.js';

const [name] = process.argv.slice(2);
if (!name || !/^[A-Z][A-Za-z0-9]*$/.test(name)) {
  console.error('Bitte einen Namen in PascalCase angeben, z.B.:\n  npm run new:snippet -- Badge');
  process.exit(1);
}

const dir = path.join(ROOT, 'src', 'theme', 'snippets');
const jsx = path.join(dir, `${name}.jsx`);
if (fs.existsSync(jsx)) {
  console.error(`src/theme/snippets/${name}.jsx gibt es schon.`);
  process.exit(1);
}
const cls = name.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();

fs.writeFileSync(
  jsx,
  `/**
 * Snippet: ${name}
 * Benutzung in einer Section:
 *   import ${name} from '../snippets/${name}.jsx';
 *   <${name} text="Hallo" />
 */
import './${name}.scss';

export default function ${name}({ text, children }) {
  return <span className="${cls}">{children || text}</span>;
}
`,
);

fs.writeFileSync(
  path.join(dir, `${name}.scss`),
  `.${cls} {
  display: inline-block;
  padding: 0.2em 0.6em;
  border: var(--border-width) solid var(--color-border);
  border-radius: 999px;
}
`,
);

console.log(`✔ Angelegt: src/theme/snippets/${name}.jsx + .scss`);
