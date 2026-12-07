/**
 * Snippet: Icon
 * Kleine SVG-Icons. Die Pfeile sind die kantigen Chevrons der alten Seite.
 *
 *   <Icon name="chevron-right" />
 */
const paths = {
  // aus "right chevron.svg" / "left chevron.svg" der Legacy-Seite
  'chevron-right': <path d="M11.52 0L23.13 16.56L11.655 34.65L0 34.56L11.655 16.605L0.09 0L11.52 0" transform="translate(5.6 0)" />,
  'chevron-left': <path d="M23.0694 0L11.4869 0L0 16.5781L11.3915 34.56L23.0694 34.56L11.5524 16.419L23.0694 0" transform="translate(5.7 0)" />,
  close: <path d="M6 3 17.3 14.3 28.6 3l3 3-11.3 11.3 11.3 11.3-3 3-11.3-11.3L6 31.6l-3-3 11.3-11.3L3 6z" />,
  menu: <path d="M3 7h29v4H3zm0 8.3h29v4H3zm0 8.3h29v4H3z" />,
  play: <path d="M9 4v27l22-13.5z" />,
  pause: <path d="M8 5h7v25H8zm12 0h7v25h-7z" />,
  volume: <path d="M4 12h7l9-8v27l-9-8H4zm20-1.5c2 1.6 3 4 3 7s-1 5.4-3 7l-2-2c1.4-1.2 2-3 2-5s-.6-3.8-2-5z" />,
  mute: <path d="M4 12h7l9-8v27l-9-8H4zm19.5 1.5 2-2 3.5 3.5 3.5-3.5 2 2-3.5 3.5 3.5 3.5-2 2-3.5-3.5-3.5 3.5-2-2 3.5-3.5z" />,
  fullscreen: <path d="M3 3h11v4H7v7H3zm18 0h11v11h-4V7h-7zM3 21h4v7h7v4H3zm25 0h4v11H21v-4h7z" />,
  external: <path d="M20 3h12v12h-4V9.8L16.4 21.4l-2.8-2.8L25.2 7H20zM5 8h10v4H9v14h14v-6h4v10H5z" />,
  zoom: <path d="M14 3a11 11 0 0 1 8.7 17.7l9.3 9.3-2.8 2.8-9.3-9.3A11 11 0 1 1 14 3zm0 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z" />,
};

export default function Icon({ name, size = '1em', className, title }) {
  return (
    <svg
      viewBox="0 0 34.56 34.56"
      width={size}
      height={size}
      fill="currentColor"
      className={className}
      aria-hidden={title ? undefined : 'true'}
      role={title ? 'img' : undefined}
    >
      {title && <title>{title}</title>}
      {paths[name] || null}
    </svg>
  );
}
