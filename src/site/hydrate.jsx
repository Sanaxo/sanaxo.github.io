/**
 * React an das vorgerenderte HTML "anhängen" (Hydration).
 * Danach funktionieren alle interaktiven Teile der Sections.
 */
import { hydrateRoot } from 'react-dom/client';
import Site from '../theme/lib/Site.jsx';

export default function hydrate(data) {
  hydrateRoot(document.getElementById('root'), <Site {...data} />);
}
