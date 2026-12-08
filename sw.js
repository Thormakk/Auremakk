var VERSION = "auremakk-2026-12-08-69";

var BASE = "auremakk-base-" + VERSION, PESADO = "auremakk-pesado-3";

var ESENCIAL = [ "./", "css/auremakk.css", "js/i18n.js", "js/contenido.js", "js/motor.js", "js/herramientas.js", "js/voz.js", "js/abrir.js", "js/app.js", "vendor/fflate.min.js", "img/icono.svg", "img/tema-sol.png", "img/tema-luna.png", "img/thormakk.png", "fuentes/instrument-serif-latin-400-normal.woff2", "fuentes/instrument-serif-latin-400-italic.woff2", "fuentes/inter-latin-400-normal.woff2", "fuentes/inter-latin-500-normal.woff2", "fuentes/inter-latin-600-normal.woff2" ];

var LIVIANOS = [];

self.addEventListener("install", function(e) {
  e.waitUntil(caches.open(BASE).then(function(c) {
    return c.addAll(ESENCIAL);
  }).then(function() {
    return self.skipWaiting();
  }));
});

self.addEventListener("activate", function(e) {
  e.waitUntil(caches.keys().then(function(ks) {
    return Promise.all(ks.filter(function(k) {
      return k.indexOf("auremakk-base-") === 0 && k !== BASE || k.indexOf("auremakk-pesado-") === 0 && k !== PESADO;
    }).map(function(k) {
      return caches.delete(k);
    }));
  }).then(function() {
    return self.clients.claim();
  }));
});

var entregas = {};

self.addEventListener("message", function(e) {
  var d = e.data || {}, p = e.ports && e.ports[0];
  if (d.tipo === "auremakk-livianos") {
    e.waitUntil(caches.open(PESADO).then(function(c) {
      return Promise.all(LIVIANOS.map(function(u) {
        return c.match(u).then(function(g) {
          return g || c.add(u).catch(function() {});
        });
      }));
    }).then(function() {
      if (p) p.postMessage({
        ok: true
      });
    }));
  } else if (d.tipo === "auremakk-guardar") {
    var fin, espera = new Promise(function(r) {
      fin = r;
    });
    entregas[d.clave] = {
      archivos: d.archivos || [],
      fin: fin
    };
    setTimeout(function() {
      if (entregas[d.clave]) {
        delete entregas[d.clave];
        fin();
      }
    }, 3e4);
    if (p) p.postMessage({
      ok: true
    });
    e.waitUntil(espera);
  } else if (d.tipo === "auremakk-pedir" || d.tipo === "auremakk-soltar") {
    var x = entregas[d.clave];
    delete entregas[d.clave];
    if (p) p.postMessage({
      archivos: d.tipo === "auremakk-pedir" && x ? x.archivos : []
    });
    if (x) x.fin();
  }
});

self.addEventListener("fetch", function(e) {
  var r = e.request, u = new URL(r.url);
  if (r.method !== "GET" || u.origin !== location.origin) return;
  var ruta = u.pathname.slice(new URL(self.registration.scope).pathname.length);
  if (/^(api|admin)(\/|$)/.test(ruta)) return;
  if (/^vendor\/modelos\//.test(ruta) || /^vendor\/ort\/.*\.parte\d+$/.test(ruta)) return;
  if (/^vendor\//.test(ruta)) {
    e.respondWith(caches.open(PESADO).then(function(c) {
      return c.match(r).then(function(g) {
        return g || fetch(r).then(function(resp) {
          if (resp.ok && resp.status === 200) c.put(r, resp.clone());
          return resp;
        });
      });
    }));
    return;
  }
  e.respondWith(fetch(r).then(function(resp) {
    if (resp.ok && resp.status === 200) {
      var copia = resp.clone();
      caches.open(BASE).then(function(c) {
        c.put(r, copia);
      });
    }
    return resp;
  }, function() {
    return caches.match(r, {
      ignoreSearch: true
    }).then(function(g) {
      return g || (r.mode === "navigate" ? caches.match(new URL("./", self.registration.scope).href) : undefined);
    });
  }));
});