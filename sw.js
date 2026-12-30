const CACHE_NAME = 'yumai-v15';
const PRECACHE_URLS = [
  './',
  './index.html',
  './manifest.json',
  './mascot/mascot_1_tiny_kittten.jpeg',
  './mascot/mascot_2_cream_kitten.jpeg',
  './mascot/mascot_3_tabby.jpeg',
  './mascot/mascot_4_ginger_cat.jpeg',
  './mascot/mascot_5_tuxedo_cat.jpeg',
  './mascot/mascot_6_siamese.jpeg',
  './mascot/mascot_7_van_cat.jpeg',
  './mascot/mascot_8_angora.jpeg',
  './mascot/mascot_9_british_blue.jpeg',
  './mascot/mascot_10_persian.jpeg',
  './mascot/mascot_11_calico.jpeg',
  './mascot/mascot_12_scottish_fold.jpeg',
  './mascot/mascot_13_lynx.jpeg',
  './mascot/mascot_14_ocelot.jpeg',
  './mascot/mascot_15_serval.jpeg',
  './mascot/mascot_16_caracal.jpeg',
  './mascot/mascot_17_cheetah.jpeg',
  './mascot/mascot_18_leopard.jpeg',
  './mascot/mascot_19_jaguar.jpeg',
  './mascot/mascot_20_puma.jpeg',
  './mascot/mascot_21_snow_leopard.jpeg',
  './mascot/mascot_22_black_panther.jpeg',
  './mascot/mascot_23_tiger.jpeg',
  './mascot/mascot_24_white_tiger.jpeg',
  './mascot/mascot_25_lion.jpeg',
  './mascot/mascot_26_king_lion.jpeg',
  './mascot/mascot_27_queen_lion.jpeg'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      Promise.all(
        PRECACHE_URLS.map((url) => cache.add(url).catch(() => null))
      )
    )
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key.startsWith('yumai-') && key !== CACHE_NAME)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  // Supabase ve diğer harici API isteklerini önbelleğe alma
  if (url.origin !== self.location.origin) return;

  const isNavigation =
    req.mode === 'navigate' ||
    url.pathname.endsWith('.html') ||
    url.pathname.endsWith('/Yumai/') ||
    url.pathname.endsWith('/Yumai');

  // Sayfa ve index.html: Önce ağ, çevrimdışıysa önbellek (güncellemeler hemen gelir)
  if (isNavigation) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.status === 200) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put('./index.html', copy));
          }
          return res;
        })
        .catch(() =>
          caches.match('./index.html').then((cached) => cached || caches.match('./'))
        )
    );
    return;
  }

  // manifest.json ve data.js: Önce ağ, çevrimdışıysa önbellek
  if (url.pathname.endsWith('manifest.json') || url.pathname.endsWith('data.js')) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.status === 200) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
          }
          return res;
        })
        .catch(() => caches.match(req))
    );
    return;
  }

  // Kedi görselleri ve statik dosyalar: Önce önbellek (anında açılış + çevrimdışı)
  event.respondWith(
    caches.match(req).then((cached) => {
      if (cached) return cached;
      return fetch(req).then((res) => {
        if (res && res.status === 200 && res.type === 'basic') {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
        }
        return res;
      });
    })
  );
});