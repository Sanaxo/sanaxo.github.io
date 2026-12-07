/** Aufrufe an die lokale CMS-API (scripts/cms-api.js). */

async function request(method, url, body, isRaw = false) {
  const res = await fetch(url, {
    method,
    headers: body && !isRaw ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? (isRaw ? body : JSON.stringify(body)) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok && !('log' in data)) throw new Error(data.error || `HTTP ${res.status}`);
  return data;
}

export const api = {
  loadContent: () => request('GET', '/__cms/content'),
  saveContent: (content) => request('PUT', '/__cms/content', content),
  listMedia: () => request('GET', '/__cms/media'),
  uploadMedia: (folder, file) =>
    request('POST', `/__cms/media?path=${encodeURIComponent(`${folder ? folder + '/' : ''}${file.name}`)}`, file, true),
  deleteMedia: (path) => request('DELETE', `/__cms/media?path=${encodeURIComponent(path)}`),
  build: () => request('POST', '/__cms/build'),
  shutdown: () => request('POST', '/__cms/shutdown'),
};
