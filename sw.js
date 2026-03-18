const CACHE_NAME = "FLUPPY"; // Actualizado para forzar recacheo
// Le tuve que cambiar el service-worker, porque había una parte del código de main que no tenía registrado
//El nombre completo de service y lo tenía reducido, y me daba problemas al subirlo a github, por lo que 
//lo tuve que renombrar y me funcionó
// archivos importantes del juego
const FILES_TO_CACHE = [
  "/",
  "/index.html",
  "/gameover.js",
  "/juego.js",
  "/inicio.js",
  "/main.js",
  "/settings.json",
  "/manifest.json",
  "https://cdn.jsdelivr.net/npm/phaser@3/dist/phaser.js",
  "/fondo.png",
  "/bird1.png",
  "/pipe.png",
  "/suelo.png",
  "/icono.png", 
];

// instalar el service worker
self.addEventListener("install", (event) => {
  console.log("Service Worker instalado");

  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log("Guardando archivos en cache");
      return cache.addAll(FILES_TO_CACHE);
    })
  );
  self.skipWaiting();
});

// activar el service worker
self.addEventListener("activate", (event) => {
  console.log("Service Worker activado");
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((key) => {
          if (key !== CACHE_NAME) {
            return caches.delete(key);
          }
        })
      );
    })
  );
  self.clients.claim();
});

// interceptar peticiones
self.addEventListener("fetch", (event) => {
  event.respondWith(
    caches.match(event.request).then((response) => {

      // si existe en cache, lo usa
      if (response) {
        return response;
      }

      // si no existe, lo descarga
      return fetch(event.request)
        .then((networkResponse) => {
          return caches.open(CACHE_NAME).then((cache) => {
            cache.put(event.request, networkResponse.clone());
            return networkResponse;
          });
        })
        .catch(() => {
          console.log("Offline y archivo no encontrado:", event.request.url);
        });
    })
  );
});