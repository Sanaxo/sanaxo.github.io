/**
 * Globale Theme-Einstellungen (wie settings_schema.json bei Shopify).
 *
 * Jede Einstellung mit `cssVar` wird automatisch als CSS-Variable auf :root
 * gesetzt und kann in jeder SCSS-Datei benutzt werden, z.B. var(--color-accent).
 *
 * Die Werte werden in content/settings.json unter "theme" gespeichert.
 */
export default [
  {
    name: 'Farben',
    settings: [
      { type: 'color', id: 'color_background', label: 'Hintergrund', default: '#d9dbe3', cssVar: '--color-bg' },
      { type: 'color', id: 'color_surface', label: 'Panels / Karten', default: '#ffffff', cssVar: '--color-surface' },
      { type: 'range', id: 'surface_opacity', label: 'Panel-Deckkraft', min: 20, max: 100, step: 1, unit: '%', default: 68, cssVar: '--surface-opacity' },
      { type: 'color', id: 'color_text', label: 'Text', default: '#14151a', cssVar: '--color-text' },
      { type: 'color', id: 'color_muted', label: 'Text (gedämpft)', default: '#4d5060', cssVar: '--color-muted' },
      { type: 'color', id: 'color_accent', label: 'Akzent', default: '#7784be', cssVar: '--color-accent' },
      { type: 'color', id: 'color_accent_contrast', label: 'Text auf Akzent', default: '#ffffff', cssVar: '--color-on-accent' },
      { type: 'color', id: 'color_border', label: 'Rahmen', default: '#14151a', cssVar: '--color-border' },
    ],
  },
  {
    name: 'Typografie',
    settings: [
      {
        type: 'select',
        id: 'font_heading',
        label: 'Schrift Überschriften',
        default: "'Aerial', 'Impact', sans-serif",
        cssVar: '--font-heading',
        options: [
          { value: "'Aerial', 'Impact', sans-serif", label: 'AERIAL (Legacy)' },
          { value: "'NovaSquare', system-ui, sans-serif", label: 'Nova Square' },
          { value: "system-ui, -apple-system, 'Segoe UI', sans-serif", label: 'System' },
          { value: "Georgia, 'Times New Roman', serif", label: 'Serif' },
        ],
      },
      {
        type: 'select',
        id: 'font_body',
        label: 'Schrift Fließtext',
        default: "'NovaSquare', system-ui, sans-serif",
        cssVar: '--font-body',
        options: [
          { value: "'NovaSquare', system-ui, sans-serif", label: 'Nova Square (Legacy)' },
          { value: "system-ui, -apple-system, 'Segoe UI', sans-serif", label: 'System' },
          { value: "Georgia, 'Times New Roman', serif", label: 'Serif' },
        ],
      },
      { type: 'range', id: 'font_size', label: 'Basis-Schriftgröße', min: 14, max: 22, step: 1, unit: 'px', default: 17, cssVar: '--font-size' },
      { type: 'range', id: 'heading_scale', label: 'Überschriften-Skalierung', min: 80, max: 140, step: 5, unit: '%', cssUnit: '', default: 100, cssVar: '--heading-scale' },
    ],
  },
  {
    name: 'Layout',
    settings: [
      { type: 'range', id: 'max_width', label: 'Maximale Breite', min: 960, max: 1800, step: 20, unit: 'px', default: 1360, cssVar: '--max-width' },
      { type: 'range', id: 'radius', label: 'Eckenradius', min: 0, max: 32, step: 1, unit: 'px', default: 14, cssVar: '--radius' },
      { type: 'range', id: 'border_width', label: 'Rahmenstärke', min: 0, max: 6, step: 1, unit: 'px', default: 2, cssVar: '--border-width' },
      { type: 'range', id: 'section_spacing', label: 'Abstand zwischen Sections', min: 0, max: 160, step: 4, unit: 'px', default: 72, cssVar: '--section-spacing' },
    ],
  },
  {
    name: 'Hintergrund',
    settings: [
      { type: 'image', id: 'background_image', label: 'Hintergrundbild (fixiert)', default: '/assets/backgrounds/bg-layer-1.png', cssSelector: '.site', cssProperty: 'background-image' },
      { type: 'range', id: 'background_blur', label: 'Unschärfe der Panels', min: 0, max: 40, step: 1, unit: 'px', default: 14, cssVar: '--glass-blur' },
      { type: 'checkbox', id: 'background_fixed', label: 'Hintergrund fixiert (Parallax)', default: true },
    ],
  },
  {
    name: 'Animationen',
    settings: [
      { type: 'checkbox', id: 'reveal_on_scroll', label: 'Sections beim Scrollen einblenden', default: true },
      { type: 'range', id: 'tilt_strength', label: 'Stärke des 3D-Tilt-Effekts', min: 0, max: 200, step: 10, unit: '%', default: 100 },
    ],
  },
];
