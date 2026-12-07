/**
 * Snippet: TiltLayers
 * Zwei übereinanderliegende Bilder (Hintergrund + Vordergrund), die sich bei
 * Mausbewegung / Handyneigung unterschiedlich stark bewegen → 3D-Tiefe.
 * Das ist der Effekt der alten Startseite (layer0 / layer1).
 *
 *   <TiltLayers back={b.settings.layer_back} front={b.settings.layer_front} />
 *
 * Props:
 *   back, front   Bildpfade (front darf leer sein)
 *   mode          'window' (ganze Seite steuert) | 'element' (nur bei Hover)
 *   depth         Stärke des Effekts (1 = normal)
 *   fit           'cover' | 'contain' für das Vordergrundbild
 */
import usePointerTilt from '../hooks/usePointerTilt.js';
import Image from './Image.jsx';
import { cx } from '../lib/helpers.js';
import './TiltLayers.scss';

export default function TiltLayers({ back, front, alt = '', mode = 'window', depth = 1, fit = 'cover', className }) {
  const ref = usePointerTilt(mode);

  return (
    <div ref={ref} className={cx('tilt-layers', className)} style={{ '--depth': depth }}>
      <div className="tilt-layers__layer tilt-layers__layer--back">
        <Image src={back} alt={front ? '' : alt} />
      </div>
      {front && (
        <div className={cx('tilt-layers__layer tilt-layers__layer--front', `is-${fit}`)}>
          <Image src={front} alt={alt} />
        </div>
      )}
    </div>
  );
}
