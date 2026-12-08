/**
 * Aus allen Seiten (handle → JSON) eine sortierte Liste für die Navigation bauen.
 * Wird vom Build (direkt in Node!), vom Client und vom CMS benutzt –
 * deshalb hier keine Imports. Titel bleiben unübersetzt ({de, en}),
 * übersetzt wird erst beim Rendern (Site.jsx).
 */
export function pageList(pages = {}) {
  return Object.entries(pages)
    .filter(([handle]) => handle !== '404')
    .map(([handle, page]) => ({
      handle,
      title: page.title || handle,
      navLabel: page.navLabel || page.title || handle, // kann {de, en} sein
      showInNav: page.showInNav !== false,
      navOrder: page.navOrder ?? 50,
    }))
    .sort((a, b) => a.navOrder - b.navOrder || a.handle.localeCompare(b.handle));
}

/** Nur das, was eine Seite zum Rendern braucht. */
export function pageProps(settings, pages, handle, lang, root = '/') {
  return {
    settings,
    page: { handle, ...pages[handle] },
    pages: pageList(pages),
    lang,
    root, // relativer Weg zum Hauptordner, z.B. "../" (siehe helpers.js)
  };
}
