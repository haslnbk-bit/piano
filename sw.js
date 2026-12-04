// Lưu đàn vào bộ nhớ máy để chơi được khi không có mạng.
// Khi sửa index.html, tăng số phiên bản để máy người dùng tải bản mới.
const CACHE = "piano-v6";
const SAMPLES = [];
for (let o = 0; o <= 8; o++) for (const [n, pc] of [["C", 0], ["Ds", 3], ["Fs", 6], ["A", 9]]) {
  const m = 12 * (o + 1) + pc;
  if (m >= 21 && m <= 108) SAMPLES.push("./samples/" + n + o + ".mp3");
}
const FILES = [
  ...SAMPLES,
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/apple-touch-icon.png"
];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Ưu tiên mạng cho trang chính (để luôn có bản mới), dùng bản lưu khi mất mạng.
// Các tệp khác (biểu tượng, phông chữ) lấy từ bộ nhớ trước.
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  const isPage = e.request.mode === "navigate";
  if (isPage) {
    e.respondWith(
      fetch(e.request)
        .then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put("./index.html", copy)); return r; })
        .catch(() => caches.match("./index.html"))
    );
    return;
  }
  e.respondWith(
    caches.match(e.request).then(hit => hit || fetch(e.request).then(r => {
      if (r.ok || r.type === "opaque") { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
      return r;
    }))
  );
});
