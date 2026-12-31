'use strict';

// The static host sends the entire media file for a byte range. Satisfy the native
// player's metadata, seek and playback requests from the current edition's
// byte slices. The URL is virtual: no full audio file is required on the server.
importScripts('books/bogac-han/audio/parts.js?v=83',
              'books/salur-kazan-yagma/audio/parts.js?v=83');
const tracks = new Map();
function registerBook(slug, manifest, revision) {
  function addTrack(path, info, version = revision) {
    const directory = new URL('books/' + slug + '/' + path + 'audio/', self.location.href);
    // Older pages may still request the previous virtual MP3 address.
    const names = info.mime === 'audio/mp4' ? ['narration.m4a', 'narration.mp3'] : ['narration.mp3'];
    for (const filename of names) {
      const source = new URL(filename + '?v=' + version + '&stream=1', directory);
      tracks.set(source.href, {directory, ...info});
    }
  }
  addTrack('', manifest);
  if (slug === 'bogac-han') addTrack('', manifest, 'bogac-8');
  for (const [language, info] of Object.entries(manifest.languages || {})) {
    addTrack(language + '/', info);
  }
}
registerBook('bogac-han', recording, 'bogac-10');
registerBook('salur-kazan-yagma', salurRecording, 'salur-1');

self.addEventListener('install', event => event.waitUntil(self.skipWaiting()));
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));
self.addEventListener('fetch', event => {
  const request = event.request;
  const track = tracks.get(request.url);
  if (!track || !['GET', 'HEAD'].includes(request.method)) return;
  const {size} = track;
  const range = request.method === 'GET' && request.headers.get('Range');
  const match = range && /^bytes=(\d*)-(\d*)$/i.exec(range);
  let start = 0, end = size - 1;
  if (match && (match[1] || match[2])) {
    start = match[1] ? Number(match[1]) : Math.max(0, size - Number(match[2]));
    if (match[1] && match[2]) end = Math.min(Number(match[2]), size - 1);
  }
  if (start > end) {
    event.respondWith(new Response(null, {status: 416, headers: {'Content-Range': 'bytes */' + size}}));
    return;
  }
  const headers = {
    'Accept-Ranges': 'bytes',
    'Content-Type': track.mime || 'audio/mpeg',
    'Content-Length': String(end - start + 1)
  };
  if (match) headers['Content-Range'] = 'bytes ' + start + '-' + end + '/' + size;
  const body = request.method === 'HEAD' ? null : partialAudio(track, start, end);
  event.respondWith(new Response(body, {status: match ? 206 : 200, headers}));
});

function partialAudio(track, start, end) {
  const {size, first, chunk, version, directory} = track;
  let offset = start;
  const abort = new AbortController();
  return new ReadableStream({
    async pull(controller) {
      const index = offset < first ? 0 : 1 + Math.floor((offset - first) / chunk);
      const base = index === 0 ? 0 : first + (index - 1) * chunk;
      const name = String(index).padStart(3, '0') + '.bin?v=' + version;
      const timeout = setTimeout(() => abort.abort(), 10000);
      try {
        const response = await fetch(new URL('parts/' + name, directory), {
          signal: abort.signal, cache: 'force-cache'
        });
        const bytes = new Uint8Array(await response.arrayBuffer());
        if (abort.signal.aborted) throw new Error('Ses verisi zaman aşımı');
        if (!response.ok || bytes.length !== Math.min(index ? chunk : first, size - base)) {
          throw new Error('Eksik ses verisi');
        }
        const limit = Math.min(base + bytes.length, end + 1);
        controller.enqueue(bytes.subarray(offset - base, limit - base));
        offset = limit;
        if (offset > end) controller.close();
      } finally {
        clearTimeout(timeout);
      }
    },
    cancel() { abort.abort(); }
  });
}
