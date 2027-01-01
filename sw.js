const CACHE_NAME = 'yumai-v18';
const PRECACHE_URLS = [
  './',
  './index.html',
  './data.js',
  './manifest.json',
  './apple-touch-icon.png',
  './mascots/logo_normal.png',
  './mascots/logo_blink.png',
  './mascots/logo_wink.png',
  './mascots/logo_happy.png',
  './mascots/logo_surprised.png',
  './mascots/streak_active.png',
  './mascots/streak_zero.png',
  './mascots/mascot_1_tiny_kitten.jpeg',
  './mascots/mascot_2_cream_kitten.jpeg',
  './mascots/mascot_3_tabby.jpeg',
  './mascots/mascot_4_ginger_cat.jpeg',
  './mascots/mascot_5_tuxedo_cat.jpeg',
  './mascots/mascot_6_siamese.jpeg',
  './mascots/mascot_7_van_cat.jpeg',
  './mascots/mascot_8_angora.jpeg',
  './mascots/mascot_9_british_blue.jpeg',
  './mascots/mascot_10_persian.jpeg',
  './mascots/mascot_11_calico.jpeg',
  './mascots/mascot_12_scottish_fold.jpeg',
  './mascots/mascot_13_lynx.jpeg',
  './mascots/mascot_14_ocelot.jpeg',
  './mascots/mascot_15_serval.jpeg',
  './mascots/mascot_16_caracal.jpeg',
  './mascots/mascot_17_cheetah.jpeg',
  './mascots/mascot_18_leopard.jpeg',
  './mascots/mascot_19_jaguar.jpeg',
  './mascots/mascot_20_puma.jpeg',
  './mascots/mascot_21_snow_leopard.jpeg',
  './mascots/mascot_22_black_panther.jpeg',
  './mascots/mascot_23_tiger.jpeg',
  './mascots/mascot_24_white_tiger.jpeg',
  './mascots/mascot_25_lion.jpeg',
  './mascots/mascot_26_king_lion.jpeg',
  './mascots/mascot_27_queen_lion.jpeg'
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