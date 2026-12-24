/* Auremakk — las herramientas. Cada una arma su vista de trabajo y su proceso; usa la API window.IM (app.js) y el
   motor window.IMMotor (motor.js: FFmpeg y Whisper). Ningún audio sale del equipo. */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function base(n) { return n.replace(/\.[^.]+$/, ""); }
  function ext(n) { return ((n || "").match(/\.(\w+)$/) || [, ""])[1].toLowerCase(); }
  function porc(a, t) { return t ? Math.min(100, Math.floor(a / t * 100)) : 0; }
  function mb(b) { return (b / 1048576).toLocaleString("es-AR", { maximumFractionDigits: 0 }); }
  function campo(id, rotulo, html, oculto) { return '<label class="opc-campo" id="' + id + '"' + (oculto ? " hidden" : "") + "><span>" + esc(rotulo) + "</span>" + html + "</label>"; }
  function mostrarSi(el, si) {
    if (!el) return; el._quiere = !!si;
    if (si) {
      if (el._saliendo) { if (el.getAnimations) el.getAnimations().forEach(function (a) { a.cancel(); }); el._saliendo = false; el.style.overflow = ""; }
      if (el.hidden) { el.hidden = false; IM.expandir(el); }
    } else if (!el.hidden && !el._saliendo) {
      el._saliendo = true;
      IM.contraer(el, function () { el._saliendo = false; el.style.overflow = ""; if (el._quiere === false) el.hidden = true; });
    }
  }
  /* Tiempos: "1:05.3" ⇄ 65.3 s. */
  function aTiempo(s, decimas) {
    s = Math.max(0, s || 0);
    var h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), seg = s % 60;
    var ss = decimas ? seg.toFixed(1) : String(Math.floor(seg));
    if (+ss < 10) ss = "0" + ss;
    return (h ? h + ":" + (m < 10 ? "0" : "") : "") + m + ":" + ss;
  }
  function deTiempo(t) {
    var p = String(t).trim().replace(",", ".").split(":").map(Number);
    if (p.some(isNaN)) return null;
    return p.reduce(function (a, x) { return a * 60 + x; }, 0);
  }

  /* ---------- Formatos de salida ---------- */
  // Calidad de cada formato (kbps; OGG en la escala de Vorbis). (27/11, medido) OPUS no va: el motor se rompe al
  // codificarlo ("memory access out of bounds"), y OGG con Vorbis suena igual de bien.
  var BITS = { mp3: { alta: 256, media: 192, baja: 128 }, ogg: { alta: 7, media: 5, baja: 3 } };
  var BITS_CHICO = { mp3: { alta: 128, media: 96, baja: 64 }, ogg: { alta: 4, media: 2, baja: 0 } };
  function delOriginal(f) {
    var e = ext(f.name);
    if (e === "mp3") return "mp3";
    // M4A/AAC: no se escribe (28/11, patentes de AAC vigentes): "igual que el original" sale en MP3.
    if (/^(ogg|oga|opus)$/.test(e)) return "ogg";
    if (e === "flac") return "flac";
    if (/^(wav|wave|aif|aiff)$/.test(e)) return "wav";
    return "mp3";   // videos, WebM, WMA y lo demás
  }
  function formatoElegido(f) {
    var v = (IM.opcion("Formato") || "").toLowerCase();
    if (!v || /igual/.test(v)) return delOriginal(f);
    return { mp3: "mp3", wav: "wav", ogg: "ogg", flac: "flac" }[v] || "mp3";
  }
  // (07/12, Marcelo) "Igual que el original" con un formato que la web no guarda (M4A, videos, WMA…): sale en MP3 y se avisa.
  function avisoMp3(f, x) {
    var e0 = ext(f.name);
    if (!/igual/i.test(IM.opcion("Formato") || "") || e0 === "mp3" || delOriginal(f) !== "mp3" || !/\.mp3$/i.test(x.nombre || "")) return x;
    var t = "Sale en MP3: Auremakk no puede guardar en " + e0.toUpperCase() + ".";
    x.nota = x.nota ? x.nota.replace(/\.?$/, ".") + " " + t : t; return x;
  }
  function calidad() { var c = (IM.opcion("Calidad") || "alta").toLowerCase(); return /baja/.test(c) ? "baja" : /media/.test(c) ? "media" : "alta"; }
  function codec(fmt, cal, tabla) {
    cal = cal || "alta"; tabla = tabla || BITS;
    if (fmt === "mp3") return ["-c:a", "libmp3lame", "-b:a", tabla.mp3[cal] + "k"];
    if (fmt === "ogg") return ["-c:a", "libvorbis", "-q:a", String(tabla.ogg[cal])];
    if (fmt === "flac") return ["-c:a", "flac"];
    return ["-c:a", "pcm_s16le"];
  }
  function enZip() { return /ZIP/.test(IM.opcion("Resultado") || ""); }

  /* ---------- Proceso de cada archivo, con el avance real y Cancelar ---------- */
  function cargaMotor(av) { return function (t) { av(t); }; }
  function cadaAudio(texto, fn, extra) {
    extra = extra || {};
    var archivos = IM.archivos().map(function (a) { return a.file; });
    return IM.procesar({
      textoInicial: texto + "…", zip: extra.zip !== undefined ? extra.zip : enZip(), nombreZip: extra.nombreZip || "auremakk.zip",
      alCancelar: function () { IMMotor.cancelar(); },
      preparar: function (av, cancelado) {
        var listos = [], cadena = Promise.resolve(), n = archivos.length;
        archivos.forEach(function (f, i) {
          cadena = cadena.then(function () {
            if (cancelado()) throw { codigo: "cancelado" };
            var pre = n > 1 ? "Audio " + (i + 1) + " de " + n + ". " : "";
            av(pre + texto + "…");
            var avance = function (t) { av(pre + t); };
            return Promise.resolve(fn(f, i, avance, cancelado)).then(function (r) {
              // (07/12, Marcelo) "Igual que el original" con un formato que la web no guarda (M4A, videos, WMA…): sale en MP3 y se avisa.
              if (r) [].concat(r).forEach(function (x) { if (x) avisoMp3(f, x); listos.push(x); });
            }, function (e) { if (cancelado()) throw { codigo: "cancelado" }; if (e && !e.archivo && e.codigo !== "cancelado") e.archivo = f.name; throw e; });
          });
        });
        return cadena.then(function () { return { listos: listos }; });
      }
    });
  }
  /* Un archivo por FFmpeg: filtros de audio (af) y formato de salida. */
  function conFfmpeg(f, av, texto, af, fmt, cal, tabla, previos) {
    var args = (previos || []).concat(["-i", "{0}", "-vn", "-map", "0:a:0"]);
    if (af) args.push("-af", af);
    args = args.concat(codec(fmt, cal, tabla));
    if (fmt === "mp3") args.push("-id3v2_version", "3");
    return IMMotor.correr([f], args, "salida." + fmt, function (p) { av(texto + ": " + porc(p, 1) + " %."); }, cargaMotor(av))
      .then(function (u8) { return new Blob([u8], { type: MIME[fmt] }); });
  }
  var MIME = { mp3: "audio/mpeg", wav: "audio/wav", m4a: "audio/mp4", ogg: "audio/ogg", flac: "audio/flac" };
  function notaPeso(antes, despues) {
    var d = Math.round((1 - despues / antes) * 100);
    return "Pesaba " + IM.peso(antes) + " · ahora " + IM.peso(despues) + (d > 0 ? " (−" + d + " %)" : d < 0 ? " (+" + (-d) + " %)" : "");
  }

  window.IMHerramientas = {};
  var H = window.IMHerramientas;

  /* ================= Audio a texto y Subtítulos (Whisper) ================= */
  // (09/12) Hay dos grillas de idiomas ("Idioma del audio" y, en la app, "Traducir a"): cada una se lee por su rótulo.
  function idiomaDe(rotulo) {
    var d = [].filter.call(document.querySelectorAll(".desp-idiomas"), function (x) { return IM_ES(x.querySelector(".desp-rotulo")).replace(/:$/, "") === rotulo; })[0];
    var li = d && d.querySelector('li[aria-selected="true"]'); return li && li.dataset.idioma || "";
  }
  function idiomaElegido() { return idiomaDe("Idioma del audio"); }   // los nombres se ven en su propia lengua; el valor es el nombre en español
  function avanceVoz(av, texto) {
    return function (d) {
      if (d.fase === "descarga" && !d.guardado) av("Descargando el modelo de inteligencia artificial: " + mb(d.hecho) + " de " + mb(d.total) + " MB.");
      else if (d.fase === "descarga" || d.fase === "preparando") av("Preparando el modelo de inteligencia artificial…");
      else if (d.fase === "voz") av(texto + ": " + porc(d.hecho, d.total) + " %. No cierres la página.");
    };
  }
  function oirTexto(f, av, tarea, texto) {
    av("Leyendo el audio…");
    return IMMotor.audio16k(f, cargaMotor(av)).then(function (pcm) {
      if (!pcm.length) throw { codigo: "sin-audio" };
      return IMMotor.transcribir(pcm, { idioma: idiomaElegido(), tarea: tarea, precision: /alta/i.test(IM.opcion("Precisión") || "") ? "alta" : "normal", hablantes: quienHabla() }, avanceVoz(av, texto));
    }).then(function (r) { return traducirSiPide(r, av); });
  }
  /* (08/12) Una sola vez por resultado: el editor de la app corrige estos mismos tramos y los archivos se rehacen con ellos. */
  function tramosLimpios(r) {
    if (r.limpios) return r.limpios;
    return r.limpios = r.tramos.map(function (t, i) {
      var ini = t.t[0] || 0, fin = t.t[1] != null ? t.t[1] : (r.tramos[i + 1] ? r.tramos[i + 1].t[0] : r.segundos);
      return { ini: ini, fin: Math.max(fin, ini + 0.5), x: t.x.trim(), h: t.h != null ? t.h : null };
    }).filter(function (t) { return t.x; });
  }
  /* (08/12, aprobado por Marcelo) Quién habla (solo en la app; en la web no hay "h" y nada cambia). Cada persona se llama
     «Persona 1», «Persona 2»… hasta que en el editor se le pone el nombre real. */
  function AR(es) { return window.IM_ARCHIVO ? window.IM_ARCHIVO(es) : es; }   // (16/12) lo que se le agrega al nombre del archivo, en el idioma de la página
  function T(s, a) { return window.IMT ? window.IMT(s, a) : (a ? s.replace(/\{(\d)\}/g, function (m, n) { return a[+n]; }) : s); }
  function quienHabla() {
    var v = IM.opcion("Quién habla") || "";
    if (!v || /^no$/i.test(v.trim())) return "";
    return (v.match(/\d+/) || [])[0] || "auto";
  }
  /* (08/12) Traducir el resultado (solo en la app: IMMotor.traducir, M2M100). Frase por frase, así cada una conserva sus
     tiempos y el editor y los subtítulos siguen al audio. Si el audio ya está en ese idioma, no se toca. */
  function traducirSiPide(r, av) {
    var v = idiomaDe("Traducir a");
    if (!v || !IMMotor.traducir) return r;
    var a = IMMotor.codigoIdioma(v); if (!a || a === r.codigo) return r;
    var l = tramosLimpios(r);
    av(T("Preparando la traducción…"));
    return IMMotor.traducir(l.map(function (t) { return t.x; }), r.codigo || "", a, function (d) {
      if (d.fase === "traduccion") av(T("Traduciendo") + ": " + porc(d.hecho, d.total) + " %. " + T("No cierres la app."));
    }).then(function (tx) {
      l.forEach(function (t, i) { if (tx[i]) t.x = tx[i]; });
      r.traducidoA = a; return r;
    });
  }
  function persona(r, h) { return (r.nombres && r.nombres[h]) || T("Persona {0}", [h + 1]); }
  function conPersona(r, t) { return t.h != null ? persona(r, t.h) + ": " + t.x : t.x; }
  function hms(s, sep) {
    var ms = Math.round(s * 1000), h = Math.floor(ms / 3600000), m = Math.floor(ms % 3600000 / 60000), se = Math.floor(ms % 60000 / 1000), r = ms % 1000;
    var d = function (n, k) { n = String(n); while (n.length < k) n = "0" + n; return n; };
    return d(h, 2) + ":" + d(m, 2) + ":" + d(se, 2) + sep + d(r, 3);
  }
  function srt(r) { return tramosLimpios(r).map(function (t, i) { return (i + 1) + "\n" + hms(t.ini, ",") + " --> " + hms(t.fin, ",") + "\n" + conPersona(r, t) + "\n"; }).join("\n"); }
  function vtt(r) { return "WEBVTT\n\n" + tramosLimpios(r).map(function (t) { return hms(t.ini, ".") + " --> " + hms(t.fin, ".") + "\n" + conPersona(r, t) + "\n"; }).join("\n"); }
  function conMarcas(r) { return tramosLimpios(r).map(function (t) { return "[" + aTiempo(t.ini) + "] " + conPersona(r, t); }); }
  /* Párrafos: se juntan las frases y se corta donde hay una pausa larga o cada tanto, para que se lea cómodo. */
  function parrafos(r) {
    var out = [], cur = "", ult = 0, quien = null;
    tramosLimpios(r).forEach(function (t) {
      // (08/12) Con quién habla: cada cambio de persona empieza un párrafo con su nombre.
      var cambia = t.h != null && t.h !== quien;
      if (cur && (cambia || ((t.ini - ult > 2 || cur.length > 600) && /[.?!…]$/.test(cur)))) { out.push(cur); cur = ""; }
      if (!cur) cur = (cambia ? persona(r, t.h) + ": " : "") + t.x; else cur = cur + " " + t.x;
      if (t.h != null) quien = t.h;
      ult = t.fin;
    });
    if (cur) out.push(cur);
    return out.length ? out : [r.texto];
  }
  function xmlEsc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, ""); }
  function docx(lineas) {
    var m = {};
    var put = function (k, v) { m[k] = fflate.strToU8(v); };
    put("[Content_Types].xml", '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/></Types>');
    put("_rels/.rels", '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>');
    put("word/_rels/document.xml.rels", '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>');
    put("word/styles.xml", '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:eastAsia="Calibri" w:cs="Calibri"/><w:sz w:val="22"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="160"/></w:pPr></w:pPrDefault></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style></w:styles>');
    put("word/document.xml", '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>' +
      lineas.map(function (l) { return '<w:p><w:r><w:t xml:space="preserve">' + xmlEsc(l) + "</w:t></w:r></w:p>"; }).join("") +
      '<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1134" w:header="0" w:footer="0" w:gutter="0"/></w:sectPr></w:body></w:document>');
    return new Blob([fflate.zipSync(m)], { type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" });
  }
  var DOCX = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
  function txt(t) { return new Blob(["﻿" + t], { type: "text/plain;charset=utf-8" }); }
  /* El último texto queda a la vista, con "Copiar" (para pegarlo en otro lado sin descargar nada). */
  function vistaTexto(cont) {
    cont.innerHTML = '<div class="texto-res" hidden><div class="texto-cab"><p class="texto-tit"></p><button type="button" class="boton-borde" data-copiar>Copiar</button></div><div class="trans-cuerpo" tabindex="0"></div><p class="trans-aviso">La transcripción la hace un modelo de inteligencia artificial liviano, pensado para funcionar en el navegador, y puede tener errores, sobre todo en nombres propios y palabras poco comunes.</p></div>';
    var caja = $(".texto-res", cont);
    $("[data-copiar]", caja).addEventListener("click", function () {
      var b = this, t = $(".trans-cuerpo", caja).innerText;
      (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { b.textContent = "Copiado"; setTimeout(function () { b.textContent = "Copiar"; }, 1600); }, function () {});
    });
    return function (titulo, lineas) {
      $(".texto-tit", caja).textContent = titulo;
      $(".trans-cuerpo", caja).innerHTML = lineas.map(function (l) { return "<p>" + esc(l) + "</p>"; }).join("");
      if (caja.hidden) { caja.hidden = false; IM.expandir(caja); }
    };
  }
  /* Subtítulos: además del texto, un reproductor con el archivo (local, sin subir nada). Video: franja negra con el
     subtítulo en blanco debajo de la imagen (sobre la imagen muchas veces no se lee); pantalla completa propia, que
     agranda video y franja juntos. Audio: la frase que suena queda resaltada y la lista la sigue. Tocar una línea salta ahí. */
  var EXT_VIDEO = /\.(mp4|m4v|mov|webm|mkv|ogv|avi)$/i;
  function vistaSubtitulos(cont) {
    cont.innerHTML = '<div class="texto-res" hidden><div class="texto-cab"><p class="texto-tit"></p><button type="button" class="boton-borde" data-copiar>Copiar</button></div>' +
      '<div class="sub-rep" hidden></div><p class="ed-ayuda" hidden></p><div class="trans-cuerpo sub-lista" tabindex="0"></div><p class="trans-aviso">La transcripción la hace un modelo de inteligencia artificial liviano, pensado para funcionar en el navegador, y puede tener errores, sobre todo en nombres propios y palabras poco comunes.</p></div>';
    var caja = $(".texto-res", cont), rep = $(".sub-rep", caja), lista = $(".sub-lista", caja), url = "", medio = null, tramos = [], act = -1, banda = null, giro = 0, ed = null;
    $("[data-copiar]", caja).addEventListener("click", function () {
      var b = this, t = ed ? ed.copiar() : lista.innerText;
      (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { b.textContent = "Copiado"; setTimeout(function () { b.textContent = "Copiar"; }, 1600); }, function () {});
    });
    function cual(t) {
      for (var i = 0; i < tramos.length; i++) { if (t < tramos[i].ini) return -1; if (t < tramos[i].fin) return i; }
      return -1;
    }
    function marcar() {
      if (!medio) return;
      var i = cual(medio.currentTime);
      if (i === act) return;
      var ant = act >= 0 && lista.children[act]; if (ant) ant.classList.remove("sub-ahora");
      act = i;
      if (banda) banda.textContent = i >= 0 ? (ed ? conPersona(ed.r, tramos[i]) : tramos[i].x) : "";
      var p = i >= 0 && lista.children[i];
      if (p) {
        p.classList.add("sub-ahora");
        /* Solo se mueve la lista, nunca la página. */
        var arriba = p.offsetTop - lista.offsetTop, alto = lista.clientHeight;
        if (arriba < lista.scrollTop || arriba + p.offsetHeight > lista.scrollTop + alto) lista.scrollTo({ top: Math.max(0, arriba - alto / 3), behavior: "smooth" });
      }
    }
    function bucle() { marcar(); giro = medio && !medio.paused ? requestAnimationFrame(bucle) : 0; }
    lista.addEventListener("click", function (e) {
      if (ed) {
        var chip = e.target.closest(".ed-p"); if (chip) { renombrar(chip); return; }
        if (e.target.closest(".ed-x")) return;   // tocar el texto es para corregirlo: no salta
      }
      var p = e.target.closest("p[data-i]"); if (!p || !medio) return;
      medio.currentTime = tramos[+p.dataset.i].ini + 0.01; marcar();
      var r = medio.play(); if (r && r.catch) r.catch(function () {});
    });
    /* (08/12) Editor de la app: el texto de cada frase se corrige ahí mismo; el nombre de una persona se cambia una vez
       y vale para todas sus frases. Cada cambio rehace los archivos del resultado (ed.cambio). */
    var espera = 0;
    function avisarCambio() { clearTimeout(espera); espera = setTimeout(function () { if (ed) ed.cambio(); }, 400); }
    lista.addEventListener("input", function (e) {
      var x = ed && e.target.closest(".ed-x"); if (!x) return;
      var i = +x.closest("p[data-i]").dataset.i;
      tramos[i].x = x.textContent.replace(/\s+/g, " ").trim();
      if (i === act && banda) banda.textContent = conPersona(ed.r, tramos[i]);
      avisarCambio();
    });
    lista.addEventListener("keydown", function (e) { if (ed && e.key === "Enter" && e.target.closest(".ed-x")) { e.preventDefault(); e.target.blur(); } });
    function chips(h) { $$('.ed-p[data-h="' + h + '"]', lista).forEach(function (c) { c.textContent = persona(ed.r, h); }); }
    function renombrar(chip) {
      if (chip.querySelector("input")) return;
      var h = +chip.dataset.h, ant = persona(ed.r, h);
      chip.innerHTML = '<input type="text" class="ed-nombre" maxlength="40" spellcheck="false">';
      var inp = $("input", chip); inp.value = ant; inp.focus(); inp.select();
      var listo = false;
      function fin(guardar) {
        if (listo) return; listo = true;
        var v = inp.value.replace(/\s+/g, " ").trim();
        ed.r.nombres = ed.r.nombres || {};
        if (guardar && v && v !== T("Persona {0}", [h + 1])) ed.r.nombres[h] = v; else if (guardar && !v) delete ed.r.nombres[h];
        chips(h);
        if (guardar && v !== ant) { if (banda && act >= 0) banda.textContent = conPersona(ed.r, tramos[act]); ed.cambio(); }
      }
      inp.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); fin(true); } else if (e.key === "Escape") { e.preventDefault(); fin(false); } });
      inp.addEventListener("blur", function () { fin(true); });
    }
    function sinReproductor() { rep.hidden = true; rep.innerHTML = ""; medio = null; banda = null; }
    function armar(f) {
      if (url) URL.revokeObjectURL(url);
      url = URL.createObjectURL(f); act = -1; cancelAnimationFrame(giro);
      var esVideo = /^video\//.test(f.type) || EXT_VIDEO.test(f.name);
      if (esVideo) {
        rep.innerHTML = '<div class="sub-marco"><video class="sub-video" controls playsinline preload="metadata" controlslist="nofullscreen nodownload" disablepictureinpicture></video>' +
          '<div class="sub-banda"><p aria-live="off"></p><button type="button" class="sub-pantalla" aria-label="Pantalla completa" title="Pantalla completa">' +
          '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg></button></div></div>';
        banda = $(".sub-banda p", rep);
        var marco = $(".sub-marco", rep), bt = $(".sub-pantalla", rep);
        var pedir = marco.requestFullscreen || marco.webkitRequestFullscreen;
        if (!pedir) bt.hidden = true;
        bt.addEventListener("click", function () {
          var en = document.fullscreenElement || document.webkitFullscreenElement;
          if (en) (document.exitFullscreen || document.webkitExitFullscreen).call(document);
          else { var r = pedir.call(marco); if (r && r.catch) r.catch(function () {}); }
        });
        var cambio = function () {
          var en = (document.fullscreenElement || document.webkitFullscreenElement) === marco;
          bt.setAttribute("aria-label", en ? "Salir de pantalla completa" : "Pantalla completa"); bt.title = bt.getAttribute("aria-label");
        };
        document.addEventListener("fullscreenchange", cambio); document.addEventListener("webkitfullscreenchange", cambio);
      } else {
        rep.innerHTML = '<audio class="sub-audio" controls preload="metadata" controlslist="nodownload"></audio>';
        banda = null;
      }
      medio = $("video, audio", rep);
      medio.addEventListener("error", sinReproductor);
      /* Un video sin imagen (o con una que el navegador no sabe mostrar) queda como audio: sin franja ni recuadro negro. */
      medio.addEventListener("loadedmetadata", function () { if (esVideo && !medio.videoWidth) { rep.classList.add("sub-solo-audio"); } });
      ["play", "seeked"].forEach(function (ev) { medio.addEventListener(ev, function () { cancelAnimationFrame(giro); bucle(); }); });
      medio.addEventListener("pause", marcar);
      rep.classList.remove("sub-solo-audio");
      medio.src = url;
      rep.hidden = false;
    }
    return function (f, lineas, tr, edicion) {
      $(".texto-tit", caja).textContent = f.name;
      tramos = tr; ed = edicion || null;
      lista.classList.toggle("ed-lista", !!ed);
      // (08/12, aprobado por Marcelo 12:51) Cómo se usa el editor, solo en la app.
      var ayuda = $(".ed-ayuda", caja); ayuda.hidden = !ed;
      if (ed) ayuda.textContent = T("Tocá un texto para corregirlo y el nombre de una persona para cambiarlo. Los cambios pasan al archivo del resultado.");
      if (ed) lista.innerHTML = tr.map(function (t, i) {
        return '<p data-i="' + i + '"><button type="button" class="ed-t" title="' + esc(T("Escuchar desde acá")) + '">' + esc(aTiempo(t.ini)) + "</button>" +
          (t.h != null ? '<button type="button" class="ed-p" data-h="' + t.h + '" title="' + esc(T("Cambiar el nombre")) + '">' + esc(persona(ed.r, t.h)) + "</button>" : "") +
          '<span class="ed-x" contenteditable="plaintext-only" spellcheck="true">' + esc(t.x) + "</span></p>";
      }).join("");
      else lista.innerHTML = lineas.map(function (l, i) { return '<p data-i="' + i + '">' + esc(l) + "</p>"; }).join("");
      lista.scrollTop = 0;
      armar(f);
      if (caja.hidden) { caja.hidden = false; IM.expandir(caja); }
    };
  }
  var NOMBRE_IDIOMA = { english: "inglés", spanish: "español", german: "alemán", french: "francés", italian: "italiano", portuguese: "portugués", dutch: "neerlandés",
    russian: "ruso", ukrainian: "ucraniano", polish: "polaco", czech: "checo", slovak: "eslovaco", swedish: "sueco", turkish: "turco", japanese: "japonés",
    korean: "coreano", chinese: "chino", hindi: "hindi", indonesian: "indonesio" };
  function queIdioma(r) {
    // (08/12, aprobado por Marcelo 13:23) Si se tradujo (app): «Idioma: español. Traducción: inglés.»
    var a = r.traducidoA && window.IMMotor && IMMotor.nombreIdioma ? NOMBRE_IDIOMA[IMMotor.nombreIdioma(r.traducidoA)] : "";
    if (a && NOMBRE_IDIOMA[r.idioma]) return "Idioma: " + NOMBRE_IDIOMA[r.idioma] + ". Traducción: " + a + ".";
    return (NOMBRE_IDIOMA[r.idioma] ? "Idioma: " + NOMBRE_IDIOMA[r.idioma] + "." : "");
  }

  /* (08/12) En la app, el resultado se ve en el editor: el audio o el video con la frase que suena resaltada; el texto y
     los nombres de las personas se corrigen ahí y el archivo del resultado se rehace con los cambios. */
  function enApp() { return !!window.AUREMAKK_ESCRITORIO; }
  H["audio-a-texto"] = {
    montar: function (cont) { this.ver = enApp() ? vistaSubtitulos(cont) : vistaTexto(cont); },
    procesar: function () {
      var ver = this.ver, marcas = /con marcas/i.test(IM.opcion("Marcas de tiempo") || ""), word = /Word/.test(IM.opcion("Formato") || "");
      cadaAudio("Pasando a texto", function (f, i, av) {
        return oirTexto(f, av, "transcribe", "Pasando a texto").then(function (r) {
          var nota = queIdioma(r);
          function lineas() { return marcas ? conMarcas(r) : parrafos(r); }
          function archivo() {
            var l = lineas();
            return word ? { nombre: base(f.name) + ".docx", blob: docx(l), nota: nota } : { nombre: base(f.name) + ".txt", blob: txt(l.join(marcas ? "\n" : "\n\n") + "\n"), nota: nota };
          }
          if (enApp()) ver(f, null, tramosLimpios(r), { r: r, copiar: function () { return lineas().join(marcas ? "\n" : "\n\n"); },
            cambio: function () { var a = archivo(); IM.cambiarResultado(a.nombre, a.blob); } });
          else ver(f.name, lineas());
          return archivo();
        });
      }, { zip: false });
    }
  };
  H["subtitulos"] = {
    montar: function (cont) { this.ver = vistaSubtitulos(cont); },
    procesar: function () {
      var ver = this.ver, fo = IM.opcion("Formato") || "SRT";
      cadaAudio("Generando los subtítulos", function (f, i, av) {
        return oirTexto(f, av, "transcribe", "Generando los subtítulos").then(function (r) {
          var nota = queIdioma(r);
          // (08/12) App: «dentro del video» suma los subtítulos como pista del video, sin volver a codificarlo. Con un audio
          // (no hay video donde meterlos) sale el SRT.
          var adentro = enApp() && /dentro/i.test(fo) && IMMotor.subtitularVideo && (/^video\//.test(f.type) || EXT_VIDEO.test(f.name));
          function archivos() {
            var out = [];
            if (adentro) return IMMotor.subtitularVideo(f, srt(r), r.traducidoA || r.codigo || "").then(function (v) { return [{ nombre: base(f.name) + "." + v.ext, blob: v.blob, nota: nota }]; });
            if (/SRT|dos/i.test(fo) || (enApp() && /dentro/i.test(fo))) out.push({ nombre: base(f.name) + ".srt", blob: new Blob([srt(r)], { type: "application/x-subrip" }), nota: nota });
            if (/VTT|dos/i.test(fo)) out.push({ nombre: base(f.name) + ".vtt", blob: new Blob([vtt(r)], { type: "text/vtt" }), nota: nota });
            return out;
          }
          if (enApp()) ver(f, null, tramosLimpios(r), { r: r, copiar: function () { return conMarcas(r).join("\n"); },
            cambio: function () { Promise.resolve(archivos()).then(function (l) { l.forEach(function (a) { IM.cambiarResultado(a.nombre, a.blob); }); }); } });
          else ver(f, conMarcas(r), tramosLimpios(r));
          if (adentro) av(T("Sumando los subtítulos al video…"));
          return archivos();
        });
      }, { zip: false, nombreZip: AR("subtitulos") + ".zip" });
    }
  };
  /* ================= Quitar ruido: RNNoise (modelo "somnolent-hogwash", para voz grabada) ================= */
  H["quitar-ruido"] = {
    montar: function () {},
    procesar: function () {
      var i = (IM.opcion("Intensidad") || "media").toLowerCase();
      var af = /suave/.test(i) ? "arnndn=m={1}:mix=0.6" : /fuerte/.test(i) ? "arnndn=m={1}:mix=1,afftdn=nr=12:nf=-40" : "arnndn=m={1}:mix=0.85";
      cadaAudio("Quitando el ruido", function (f, k, av) {
        var fmt = formatoElegido(f), args;
        // RNNoise trabaja a 48 kHz: después se vuelve a la frecuencia original.
        return IMMotor.frecuencia(f, av).then(function (hz) {
          args = ["-i", "{0}", "-vn", "-map", "0:a:0", "-af", af + ",aformat=sample_rates=" + hz].concat(codec(fmt));
          return IMMotor.correr([f, { sitio: "vendor/rnnoise/sh.rnnn" }], args, "salida." + fmt, function (p) { av("Quitando el ruido: " + porc(p, 1) + " %."); }, av)
            .then(function (u8) { return { nombre: base(f.name) + "-" + AR("sin-ruido") + "." + fmt, blob: new Blob([u8], { type: MIME[fmt] }) }; });
        });
      }, { nombreZip: AR("sin-ruido") + ".zip" });
    }
  };

  /* ================= Convertir, Extraer audio y Comprimir ================= */
  H["convertir-audio"] = {
    montar: function () { var a = function () { IM.mostrarOpcion("Calidad", /MP3|OGG/.test(IM.opcion("Formato") || "")); }; IM.alCambiarOpcion(a); a(); },
    procesar: function () {
      var cal = calidad();
      cadaAudio("Convirtiendo", function (f, i, av) {
        var fmt = formatoElegido(f);
        return conFfmpeg(f, av, "Convirtiendo", null, fmt, cal).then(function (b) { return { nombre: base(f.name) + "." + fmt, blob: b, nota: notaPeso(f.size, b.size) }; });
      }, { nombreZip: AR("convertidos") + ".zip" });
    }
  };
  H["extraer-audio-de-un-video"] = {
    montar: H["convertir-audio"].montar,
    procesar: function () {
      var cal = calidad();
      cadaAudio("Extrayendo el audio", function (f, i, av) {
        var fmt = formatoElegido(f);
        return conFfmpeg(f, av, "Extrayendo el audio", null, fmt, cal).then(function (b) { return { nombre: base(f.name) + "." + fmt, blob: b }; });
      }, { nombreZip: AR("audios") + ".zip" });
    }
  };
  H["comprimir-audio"] = {
    montar: function () {},
    procesar: function () {
      var cal = calidad(), mono = /mono/i.test(IM.opcion("Canales") || "");
      cadaAudio("Comprimiendo", function (f, i, av) {
        var fmt = formatoElegido(f);
        return conFfmpeg(f, av, "Comprimiendo", mono ? "pan=mono|c0=0.5*c0+0.5*c1" : null, fmt, cal, BITS_CHICO).catch(function (e) {
          // Un audio que ya era de un solo canal no tiene c1: se comprime sin mezclar.
          if (mono) return conFfmpeg(f, av, "Comprimiendo", null, fmt, cal, BITS_CHICO);
          throw e;
        }).then(function (b) { return { nombre: base(f.name) + "-" + AR("comprimido") + "." + fmt, blob: b, nota: notaPeso(f.size, b.size) }; });
      }, { nombreZip: AR("comprimidos") + ".zip" });
    }
  };

  /* ================= Efectos (un filtro por archivo) ================= */
  function efecto(texto, sufijo, filtro, zip) {
    return {
      montar: function () {},
      procesar: function () {
        var af = filtro();
        cadaAudio(texto, function (f, i, av) {
          var fmt = formatoElegido(f);
          return Promise.resolve(typeof af === "function" ? af(f, av) : af).then(function (x) {
            return conFfmpeg(f, av, texto, x, fmt, "alta");
          }).then(function (b) { return { nombre: base(f.name) + "-" + (typeof sufijo === "function" ? sufijo() : AR(sufijo)) + "." + fmt, blob: b }; });
        }, { nombreZip: AR(zip.replace(/\.zip$/, "")) + ".zip" });
      }
    };
  }
  H["volumen-y-normalizar"] = efecto("Aplicando", "volumen", function () {
    // loudnorm trabaja a 192 kHz: se vuelve a la frecuencia original (28/11, medido: sin esto el WAV salía 4 veces más pesado).
    if (/normalizar/i.test(IM.opcion("Cómo") || "")) return function (f, av) { return IMMotor.frecuencia(f, av).then(function (hz) { return "loudnorm=I=-16:TP=-1.5:LRA=11,aformat=sample_rates=" + hz; }); };
    var v = parseInt(IM.opcion("Volumen") || "100", 10) / 100;
    return "volume=" + v + (v > 1 ? ",alimiter=limit=0.98:level=disabled" : "");
  }, "volumen.zip");
  H["volumen-y-normalizar"].montar = function () { var a = function () { IM.mostrarOpcion("Volumen", /subir/i.test(IM.opcion("Cómo") || "")); }; IM.alCambiarOpcion(a); a(); };
  /* Velocidad y tono por separado: el tono sube o baja cambiando la frecuencia, y la velocidad se compensa con atempo
     (que solo acepta de 0,5 a 100 por paso: si hace falta menos, en dos pasos). */
  function atempo(x) { var p = []; while (x < 0.5) { p.push("atempo=0.5"); x /= 0.5; } p.push("atempo=" + x.toFixed(5)); return p.join(","); }
  // (07/12, Marcelo) El nombre dice qué se hizo: jfk-1,5x.mp3 · jfk-tono+4.mp3 · jfk-1,5x-tono+4.mp3.
  function nombreVelTono() {
    var v = parseFloat(String(IM.opcion("Velocidad") || "1").replace(",", ".")) || 1;
    var st = parseInt(String(IM.opcion("Tono") || "0").replace("−", "-"), 10) || 0, p = [];
    if (v !== 1) p.push(String(v).replace(".", ",") + "x");
    if (st) p.push(AR("tono") + (st > 0 ? "+" : "-") + Math.abs(st));
    return p.join("-") || AR("velocidad");
  }
  H["velocidad-y-tono"] = efecto("Aplicando", nombreVelTono, function () {
    var v = parseFloat(String(IM.opcion("Velocidad") || "1").replace(",", ".")) || 1;
    var st = parseInt(String(IM.opcion("Tono") || "0").replace("−", "-"), 10) || 0, k = Math.pow(2, st / 12);
    if (!st) return v === 1 ? "anull" : atempo(v);
    return function (f, av) {
      return IMMotor.frecuencia(f, av).then(function (hz) { return "aresample=" + hz + ",asetrate=" + Math.round(hz * k) + ",aresample=" + hz + "," + atempo(v / k); });
    };
  }, "velocidad.zip");
  H["fundido-de-entrada-y-salida"] = efecto("Aplicando el fundido", "fundido", function () {
    var ent = parseInt(IM.opcion("Entrada") || "0", 10) || 0, sal = parseInt(IM.opcion("Salida") || "0", 10) || 0;
    return function (f) {
      var p = [];
      if (ent) p.push("afade=t=in:st=0:d=" + ent);
      if (!sal) return p.join(",") || "anull";
      return IMMotor.datosDe(f).then(function (d) {
        // Sin la duración, el fundido de salida se hace dando vuelta el audio (más lento, mismo resultado).
        if (d.duracion) p.push("afade=t=out:st=" + Math.max(0, d.duracion - sal).toFixed(3) + ":d=" + sal);
        else p.push("areverse,afade=t=in:d=" + sal + ",areverse");
        return p.join(",");
      });
    };
  }, "fundido.zip");
  var EQ = {
    // (07/12, Marcelo: no se notaba la diferencia) Más marcados: ±10 dB en graves (desde 300 Hz, donde los parlantes de PC
    // sí reproducen; "más graves" además baja un poco los agudos para que suene más oscuro) y agudos (desde 3 kHz);
    // la voz más clara recorta lo grave que la empasta y realza la zona donde se entienden las consonantes. Al subir, un
    // limitador evita que sature.
    // (07/12, Marcelo: con +14 dB se oía un ruido de fondo constante) El realce subía todo 12 dB, ruido incluido: ahora
    // se compensa el volumen (cambia el color, no el volumen) y se corta lo de menos de 90 Hz (retumbe sin voz).
    // (16:20) La grabación tiene un murmullo de fondo justo en la zona que se realza (270–365 Hz, medido en las pausas):
    // una compuerta suave lo baja entre palabra y palabra (−18 dB cuando no hay voz).
    // (16:27, Marcelo: "más plano" y más bajo) Sin recortar agudos (eso lo apagaba): +10 dB desde 300 Hz, volumen
    // apenas compensado (la voz queda algo más fuerte que el original) y la compuerta suave para el murmullo.
    "más graves": "highpass=f=90:p=2,volume=-3dB,bass=g=10:f=300:w=0.8,agate=threshold=0.004:ratio=3:range=0.12:attack=5:release=200:knee=4,alimiter=limit=0.95",
    "menos graves": "volume=4dB,bass=g=-14:f=400:w=0.7,alimiter=limit=0.95",
    "más agudos": "treble=g=10:f=3000:w=0.8,alimiter=limit=0.95", "menos agudos": "treble=g=-10:f=3000:w=0.8",
    "voz más clara": "highpass=f=120,equalizer=f=250:t=q:w=1:g=-6,equalizer=f=3000:t=q:w=0.8:g=8,alimiter=limit=0.95",
    "quitar zumbido": [50, 100, 150, 200, 60, 120, 180, 240].map(function (f) { return "bandreject=f=" + f + ":width_type=q:w=8"; }).join(",")   // (07/12) zumbido de la red (50 o 60 Hz) y sus armónicos hasta el cuarto
  };
  H["ecualizador"] = efecto("Aplicando", "ecualizado", function () { return EQ[(IM.opcion("Ajuste") || "").toLowerCase()] || "anull"; }, "ecualizados.zip");
  H["invertir-audio"] = efecto("Invirtiendo", "invertido", function () { return "areverse"; }, "invertidos.zip");

  /* ================= Unir audios ================= */
  H["unir-audios"] = {
    montar: function () {},
    procesar: function () {
      var fs = IM.archivos().map(function (a) { return a.file; }), pausa = parseInt(IM.opcion("Pausa entre audios") || "0", 10) || 0;
      var fmt = formatoElegido(fs[0]);
      IM.procesar({
        textoInicial: "Uniendo…", alCancelar: function () { IMMotor.cancelar(); },
        preparar: function (av) {
          var args = [], fil = [], partes = [], n = fs.length;
          fs.forEach(function (f, i) { args.push("-i", "{" + i + "}"); fil.push("[" + i + ":a:0]aresample=44100,aformat=sample_fmts=fltp:channel_layouts=stereo[a" + i + "]"); });
          for (var i = 0; i < n; i++) {
            partes.push("[a" + i + "]");
            if (pausa && i < n - 1) { fil.push("anullsrc=r=44100:cl=stereo,atrim=duration=" + pausa + "[s" + i + "]"); partes.push("[s" + i + "]"); }
          }
          fil.push(partes.join("") + "concat=n=" + partes.length + ":v=0:a=1[out]");
          args = args.concat(["-filter_complex", fil.join(";"), "-map", "[out]"], codec(fmt));
          return IMMotor.correr(fs, args, "unido." + fmt, function (p) { av("Uniendo: " + porc(p, 1) + " %."); }, av).then(function (u8) {
            return { listos: [avisoMp3(fs[0], { nombre: base(fs[0].name) + "-" + AR("unido") + "." + fmt, blob: new Blob([u8], { type: MIME[fmt] }), nota: n + " audios unidos." })] };
          });
        }
      });
    }
  };

  /* ================= Cortar audio: onda con dos bordes ================= */
  function picos(f, n) {
    return f.arrayBuffer().then(function (ab) {
      var Ctx = window.OfflineAudioContext || window.webkitOfflineAudioContext;
      return new Ctx(1, 8000, 8000).decodeAudioData(ab);
    }).then(function (b) {
      var d = b.getChannelData(0), paso = Math.max(1, Math.floor(d.length / n)), out = [];
      for (var i = 0; i < n; i++) { var m = 0; for (var j = i * paso; j < Math.min(d.length, (i + 1) * paso); j++) { var v = Math.abs(d[j]); if (v > m) m = v; } out.push(m); }
      var max = Math.max.apply(null, out) || 1;
      return { picos: out.map(function (v) { return v / max; }), duracion: b.duration };
    });
  }
  H["cortar-audio"] = {
    montar: function (cont) {
      var st = { dur: 0, ini: 0, fin: 0, picos: null, url: null, arch: null, partes: [], vacia: false }, yo = this;
      cont.innerHTML = '<div class="corte" hidden>' +
        '<div class="onda" role="group" aria-label="Parte elegida del audio"><canvas></canvas><span class="onda-partes"></span><span class="onda-sel"></span>' +
        '<span class="onda-borde izq" role="slider" tabindex="0" aria-label="Inicio"></span><span class="onda-borde der" role="slider" tabindex="0" aria-label="Fin"></span><span class="onda-cursor" hidden></span></div>' +
        '<div class="corte-barra"><button type="button" class="boton-borde" data-oir>Escuchar la parte elegida</button><button type="button" class="boton-borde" data-otra>+ Marcar otra parte</button><button type="button" class="boton-borde" data-queda>Escuchar cómo queda</button>' +
        '<label>Inicio <input type="text" inputmode="decimal" data-ini></label><label>Fin <input type="text" inputmode="decimal" data-fin></label>' +
        '<span class="corte-largo"></span><button type="button" class="quitar" data-rest>Restablecer</button></div>' +
        '<div class="corte-partes" hidden><p class="corte-partes-tit"></p><ol></ol><p class="corte-partes-total"></p></div></div>';
      var caja = $(".corte", cont), onda = $(".onda", cont), cv = $("canvas", cont), sel = $(".onda-sel", cont), bi = $(".onda-borde.izq", cont), bd = $(".onda-borde.der", cont), cur = $(".onda-cursor", cont);
      var audio = new Audio(); audio.preload = "auto";
      function dibujar() {
        if (!st.picos) return;
        var w = onda.clientWidth, h = onda.clientHeight, r = window.devicePixelRatio || 1;
        cv.width = w * r; cv.height = h * r;
        var c = cv.getContext("2d"), cs = getComputedStyle(onda), n = st.picos.length;
        c.scale(r, r); c.clearRect(0, 0, w, h);
        for (var i = 0; i < n; i++) {
          var x = i / n * w, t = i / n * st.dur, dentro = enParte(t), a = Math.max(1, st.picos[i] * (h - 8));
          c.fillStyle = dentro ? cs.getPropertyValue("--onda-sel") : cs.getPropertyValue("--onda");
          c.fillRect(x, (h - a) / 2, Math.max(1, w / n - 1), a);
        }
        var x0 = st.ini / st.dur * 100, x1 = st.fin / st.dur * 100;
        sel.style.left = x0 + "%"; sel.style.width = (x1 - x0) + "%";
        bi.style.left = x0 + "%"; bd.style.left = x1 + "%";
        sel.hidden = bi.hidden = bd.hidden = st.vacia;
        bi.setAttribute("aria-valuetext", aTiempo(st.ini, true)); bd.setAttribute("aria-valuetext", aTiempo(st.fin, true));
        $("[data-ini]", cont).value = st.vacia ? "" : aTiempo(st.ini, true); $("[data-fin]", cont).value = st.vacia ? "" : aTiempo(st.fin, true);
        $(".corte-largo", cont).textContent = st.vacia ? "Hacé doble clic en la onda donde empieza la parte" : "Elegido: " + aTiempo(st.fin - st.ini, true);
        $("[data-oir]", cont).disabled = st.vacia; $("[data-otra]", cont).disabled = st.vacia; $("[data-queda]", cont).disabled = !todas().length;
        pintarPartes();
      }
      /* (07/12, Marcelo) Varias partes de una vez: "Marcar otra parte" deja fija la parte elegida (numerada sobre la onda) y
         permite marcar la siguiente; "Cortar" quita (o conserva) todas juntas y une lo que queda. */
      function todas() {   // las partes fijas más la que se está marcando, ordenadas y sin superponerse
        var l = st.partes.slice(); if (!st.vacia) l.push({ ini: st.ini, fin: st.fin });
        l.sort(function (a, b) { return a.ini - b.ini; });
        var r = []; l.forEach(function (p) { var u = r[r.length - 1]; if (u && p.ini <= u.fin) u.fin = Math.max(u.fin, p.fin); else r.push({ ini: p.ini, fin: p.fin }); });
        return r;
      }
      function enParte(t) { return todas().some(function (p) { return t >= p.ini && t <= p.fin; }); }
      function quitando() { return /quitar/i.test(IM.opcion("Qué hacer") || ""); }
      function resultado() { var u = todas(), s = u.reduce(function (a, p) { return a + p.fin - p.ini; }, 0); return quitando() ? st.dur - s : s; }
      function pintarPartes() {
        var capa = $(".onda-partes", cont), lista = $(".corte-partes", cont);
        capa.innerHTML = st.partes.map(function (p, i) {
          return '<span class="onda-parte" data-parte="' + i + '" title="Arrastrala para moverla" style="left:' + (p.ini / st.dur * 100) + '%;width:' + ((p.fin - p.ini) / st.dur * 100) + '%"><b>' + (i + 1) +
            '</b><button type="button" class="onda-parte-x" data-borrar="' + i + '" aria-label="Borrar la parte ' + (i + 1) + '">×</button></span>';
        }).join("");
        var hay = st.partes.length > 0;
        if (hay === lista.hidden) mostrarSi(lista, hay);
        if (!hay) return;
        $(".corte-partes-tit", cont).textContent = quitando() ? "Partes a quitar" : "Partes a conservar";
        var filas = st.partes.map(function (p, i) { return { n: i + 1, p: p, actual: false }; });
        if (!st.vacia) filas.push({ n: st.partes.length + 1, p: { ini: st.ini, fin: st.fin }, actual: true });
        $("ol", lista).innerHTML = filas.map(function (f) {
          return '<li><span class="cp-n">' + f.n + '</span><span class="cp-t">' + aTiempo(f.p.ini, true) + " – " + aTiempo(f.p.fin, true) +
            (f.actual ? ' <small>(la que estás marcando)</small>' : "") + '</span><button type="button" class="quitar" data-sacar="' + (f.actual ? "actual" : f.n - 1) + '">Borrar</button></li>';
        }).join("");
        var n = filas.length, r = resultado();
        $(".corte-partes-total", cont).textContent = (quitando() ? "Al tocar \"Cortar\" se quitan las " + n + " partes y se une lo que queda" : "Al tocar \"Cortar\" se conservan las " + n + " partes, unidas una tras otra") + ": dura " + aTiempo(r, true) + ".";
      }
      function cargar() {
        var a = IM.archivos()[IM.elegido()] || IM.archivos()[0];
        if (!a) { if (!caja.hidden) mostrarSi(caja, false); st.arch = null; return; }
        if (st.arch === a.file) return;
        st.arch = a.file; audio.pause();
        if (st.url) URL.revokeObjectURL(st.url);
        st.url = URL.createObjectURL(a.file); audio.src = st.url;
        picos(a.file, 600).then(function (p) {
          if (st.arch !== a.file) return;
          st.picos = p.picos; st.dur = p.duracion; st.ini = 0; st.fin = p.duracion; st.proximo = "ini"; st.partes = []; st.vacia = false;
          if (caja.hidden) { caja.hidden = false; dibujar(); IM.expandir(caja); } else dibujar();
        }, function () { IM.aviso(a.file.name + ": no se pudo leer el audio de ese archivo."); });
      }
      function arrastrar(borde, esIni) {
        borde.addEventListener("pointerdown", function (e) {
          e.preventDefault(); borde.setPointerCapture(e.pointerId);
          var mover = function (ev) {
            var r = onda.getBoundingClientRect(), t = Math.min(1, Math.max(0, (ev.clientX - r.left) / r.width)) * st.dur;
            if (esIni) st.ini = Math.min(t, st.fin - 0.1); else st.fin = Math.max(t, st.ini + 0.1);
            dibujar();
          };
          var soltar = function () { borde.removeEventListener("pointermove", mover); borde.removeEventListener("pointerup", soltar); };
          borde.addEventListener("pointermove", mover); borde.addEventListener("pointerup", soltar);
        });
        borde.addEventListener("keydown", function (e) {
          var d = e.key === "ArrowLeft" ? -0.1 : e.key === "ArrowRight" ? 0.1 : 0; if (!d) return;
          e.preventDefault();
          if (esIni) st.ini = Math.min(Math.max(0, st.ini + d), st.fin - 0.1); else st.fin = Math.max(Math.min(st.dur, st.fin + d), st.ini + 0.1);
          dibujar();
        });
      }
      arrastrar(bi, true); arrastrar(bd, false);
      $("[data-ini]", cont).addEventListener("change", function () { if (st.vacia) { st.vacia = false; st.ini = 0; st.fin = st.dur; } var t = deTiempo(this.value); if (t != null) st.ini = Math.min(Math.max(0, t), st.fin - 0.1); dibujar(); });
      $("[data-fin]", cont).addEventListener("change", function () { if (st.vacia) { st.vacia = false; st.ini = 0; st.fin = st.dur; } var t = deTiempo(this.value); if (t != null) st.fin = Math.max(Math.min(st.dur, t), st.ini + 0.1); dibujar(); });
      $("[data-rest]", cont).addEventListener("click", function () { st.ini = 0; st.fin = st.dur; st.proximo = "ini"; st.partes = []; st.vacia = false; dibujar(); });
      $("[data-otra]", cont).addEventListener("click", function () {
        if (st.vacia) return;
        parar(); st.partes.push({ ini: st.ini, fin: st.fin }); st.vacia = true; st.proximo = "ini"; dibujar();
      });
      $(".corte-partes", cont).addEventListener("click", function (e) {
        var b = e.target.closest("[data-sacar]"); if (!b) return;
        if (b.dataset.sacar === "actual") { st.vacia = true; st.proximo = "ini"; }
        else st.partes.splice(+b.dataset.sacar, 1);
        if (!st.partes.length && st.vacia) { st.vacia = false; st.ini = 0; st.fin = st.dur; }
        dibujar();
      });
      IM.alCambiarOpcion(function () { if (st.dur) pintarPartes(); });
      var oir = $("[data-oir]", cont), tick = null;
      var queda = $("[data-queda]", cont), tramosOir = null;
      function parar() { audio.pause(); cur.hidden = true; oir.textContent = "Escuchar la parte elegida"; queda.textContent = "Escuchar cómo queda"; tramosOir = null; cancelAnimationFrame(tick); }
      /* (07/12, Marcelo) "Escuchar cómo queda": suena de corrido lo que va a quedar según "Qué hacer": las partes marcadas
         (quedarse) o todo lo que no está marcado (quitar), saltando de un tramo al siguiente. */
      function quedan() {
        var u = todas(); if (!quitando()) return u.map(function (p) { return { ini: p.ini, fin: p.fin }; });
        var r = [], desde = 0;
        u.forEach(function (p) { if (p.ini - desde > 0.05) r.push({ ini: desde, fin: p.ini }); desde = p.fin; });
        if (st.dur - desde > 0.05) r.push({ ini: desde, fin: st.dur });
        return r;
      }
      function sonarTramos() {
        var l = quedan(); if (!l.length) return;
        cancelAnimationFrame(tick); var k = 0; tramosOir = l; audio.currentTime = l[0].ini;
        audio.play().then(function () {
          queda.textContent = "Detener"; cur.hidden = false;
          (function paso() {
            if (audio.paused || tramosOir !== l) return;
            if (audio.currentTime >= l[k].fin - 0.02) { k++; if (k >= l.length) { parar(); return; } audio.currentTime = l[k].ini; }
            cur.style.left = (audio.currentTime / st.dur * 100) + "%"; tick = requestAnimationFrame(paso);
          })();
        }, function () {});
      }
      queda.addEventListener("click", function () { if (!audio.paused) { parar(); return; } sonarTramos(); });
      function sonar(desde) {
        cancelAnimationFrame(tick); tramosOir = null; queda.textContent = "Escuchar cómo queda"; audio.currentTime = desde;
        audio.play().then(function () {
          oir.textContent = "Detener"; cur.hidden = false;
          (function paso() {
            if (audio.paused || tramosOir) return;
            // (07/12, Marcelo) Se detiene en el fin de la parte elegida (leído en vivo: si se mueve el borde mientras suena,
            // vale el nuevo); solo si se empezó después del fin, sigue hasta el final del audio.
            if (audio.currentTime >= (desde < st.fin ? st.fin : st.dur)) { parar(); return; }
            cur.style.left = (audio.currentTime / st.dur * 100) + "%"; tick = requestAnimationFrame(paso);
          })();
        }, function () {});
      }
      oir.addEventListener("click", function () {
        if (!audio.paused) { parar(); return; }
        sonar(st.ini);
      });
      /* (07/12, Marcelo) Sobre la onda: un clic hace sonar el audio desde ese punto (hasta el fin de la parte elegida, o
         hasta el final si se tocó después del fin; con la línea que avanza); doble clic lleva ahí el borde más cercano (en la mitad izquierda de la parte elegida o antes, el
         inicio; en la mitad derecha o después, el fin). */
      function tiempoEn(x) { var r = onda.getBoundingClientRect(); return Math.min(1, Math.max(0, (x - r.left) / r.width)) * st.dur; }
      onda.addEventListener("click", function (e) {
        var x = e.target.closest("[data-borrar]");
        if (x) { e.stopPropagation(); parar(); st.partes.splice(+x.dataset.borrar, 1); if (!st.partes.length && st.vacia) { st.vacia = false; st.ini = 0; st.fin = st.dur; } dibujar(); return; }
        if (arrastrado) { arrastrado = false; return; }
        if (!st.dur || e.target.closest(".onda-borde")) return;
        sonar(tiempoEn(e.clientX));
      });
      /* (07/12, Marcelo) Mover con el mouse una parte ya marcada (la fija o la que se está marcando): se arrastra el bloque
         entero y conserva su largo. Hace falta mover más de 4 px; si no, es un clic (suena desde ahí). */
      var arrastrado = false;
      onda.addEventListener("pointerdown", function (e) {
        if (!st.dur || e.button !== 0 || e.target.closest(".onda-borde, [data-borrar]")) return;
        var t0 = tiempoEn(e.clientX), fija = e.target.closest("[data-parte]"), idx = fija ? +fija.dataset.parte : -1;
        if (idx < 0 && (st.vacia || t0 < st.ini || t0 > st.fin)) return;
        var p = idx >= 0 ? st.partes[idx] : { ini: st.ini, fin: st.fin }, ini0 = p.ini, largo = p.fin - p.ini, x0 = e.clientX, movio = false;
        var mover = function (ev) {
          if (!movio && Math.abs(ev.clientX - x0) < 4) return;
          if (!movio) { movio = true; try { onda.setPointerCapture(e.pointerId); } catch (z) {} onda.classList.add("moviendo"); parar(); }
          var ni = Math.min(Math.max(0, ini0 + tiempoEn(ev.clientX) - t0), st.dur - largo);
          if (idx >= 0) { st.partes[idx].ini = ni; st.partes[idx].fin = ni + largo; } else { st.ini = ni; st.fin = ni + largo; }
          dibujar();
        };
        var soltar = function () {
          onda.removeEventListener("pointermove", mover); onda.removeEventListener("pointerup", soltar); onda.removeEventListener("pointercancel", soltar);
          onda.classList.remove("moviendo"); if (movio) arrastrado = true;
        };
        onda.addEventListener("pointermove", mover); onda.addEventListener("pointerup", soltar); onda.addEventListener("pointercancel", soltar);
      });
      onda.addEventListener("dblclick", function (e) {
        if (!st.dur || e.target.closest(".onda-borde")) return;
        e.preventDefault();
        var t = tiempoEn(e.clientX);
        // 07/12 (Marcelo): el primer doble clic marca el inicio y el siguiente, el fin (y así sucesivamente). Si el fin
        // se marca antes del inicio, se dan vuelta: el punto nuevo pasa a ser el inicio y el anterior, el fin.
        if (st.proximo !== "fin" || st.vacia) {
          st.ini = Math.min(t, st.dur - 0.1); if (st.vacia || st.fin < st.ini + 0.1) st.fin = st.dur; st.vacia = false; st.proximo = "fin";
        } else {
          if (t >= st.ini + 0.1) st.fin = t; else { st.fin = Math.max(st.ini, t + 0.1); st.ini = t; }
          st.proximo = "ini";
        }
        dibujar();
      });
      window.addEventListener("resize", dibujar);
      IM.usarEleccion(); IM.alElegirArchivo(cargar); IM.alCambiarArchivos(cargar); cargar();
      yo.estado = st; yo.parar = parar;
      yo.desmontar = function () { parar(); window.removeEventListener("resize", dibujar); if (st.url) URL.revokeObjectURL(st.url); };
    },
    procesar: function () {
      var st = this.estado, f = st.arch; if (!f || !st.dur) return;
      this.parar();
      var quitarla = /quitar/i.test(IM.opcion("Qué hacer") || ""), fmt = formatoElegido(f);
      var l = st.partes.slice(); if (!st.vacia) l.push({ ini: st.ini, fin: st.fin });
      l.sort(function (a, b) { return a.ini - b.ini; });
      var u = []; l.forEach(function (p) { var z = u[u.length - 1]; if (z && p.ini <= z.fin) z.fin = Math.max(z.fin, p.fin); else u.push({ ini: p.ini, fin: p.fin }); });
      if (!u.length) { IM.aviso("Marcá una parte sobre la onda."); return; }
      // Los tramos que quedan: con "quitar", lo que está entre las partes; con "quedarse", las partes.
      var tramos = [];
      if (quitarla) {
        var desde = 0;
        u.forEach(function (p) { if (p.ini - desde > 0.05) tramos.push({ ini: desde, fin: p.ini }); desde = p.fin; });
        if (st.dur - desde > 0.05) tramos.push({ ini: desde, fin: null });
      } else tramos = u;
      // Quitar todo no deja nada: se avisa en vez de entregar un archivo vacío.
      if (!tramos.length) { IM.aviso(u.length > 1 ? "Las partes elegidas cubren el audio entero: no quedaría nada." : "La parte elegida es el audio entero: no quedaría nada. Mové los bordes."); return; }
      var largo = tramos.reduce(function (a, t) { return a + (t.fin == null ? st.dur : t.fin) - t.ini; }, 0);
      function corte(t) { return "atrim=start=" + t.ini.toFixed(3) + (t.fin == null ? "" : ":end=" + t.fin.toFixed(3)) + ",asetpts=PTS-STARTPTS"; }
      IM.procesar({
        textoInicial: "Cortando…", alCancelar: function () { IMMotor.cancelar(); },
        preparar: function (av) {
          var args;
          if (tramos.length === 1) args = ["-i", "{0}", "-vn", "-map", "0:a:0", "-af", corte(tramos[0])];
          else {
            var n = tramos.length, g = "[0:a:0]asplit=" + n + tramos.map(function (t, k) { return "[s" + k + "]"; }).join("") + ";";
            g += tramos.map(function (t, k) { return "[s" + k + "]" + corte(t) + "[t" + k + "]"; }).join(";") + ";";
            g += tramos.map(function (t, k) { return "[t" + k + "]"; }).join("") + "concat=n=" + n + ":v=0:a=1[out]";
            args = ["-i", "{0}", "-filter_complex", g, "-map", "[out]"];
          }
          return IMMotor.correr([f], args.concat(codec(fmt)), "corte." + fmt, function (p) { av("Cortando: " + porc(p, 1) + " %."); }, av).then(function (u8) {
            return { listos: [avisoMp3(f, { nombre: base(f.name) + "-" + AR("cortado") + "." + fmt, blob: new Blob([u8], { type: MIME[fmt] }), nota: "Dura " + aTiempo(largo, true) + "." })] };
          });
        }
      });
    }
  };

  /* ================= Grabar audio ================= */
  H["grabar-audio"] = {
    montar: function (cont) {
      var yo = this, rec = null, flujo = null, t0 = 0, reloj = null, n = 0;
      cont.innerHTML = '<div class="grabador"><button type="button" class="boton-principal" data-grabar>Empezar a grabar</button><span class="grab-tiempo" aria-live="off"></span><p class="grab-aviso" hidden></p></div>';
      var b = $("[data-grabar]", cont), tiempo = $(".grab-tiempo", cont), aviso = $(".grab-aviso", cont);
      function terminar() { if (rec && rec.state !== "inactive") rec.stop(); }
      b.addEventListener("click", function () {
        if (rec && rec.state === "recording") { terminar(); return; }
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !window.MediaRecorder) { aviso.textContent = "Este navegador no puede grabar audio."; mostrarSi(aviso, true); return; }
        navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }).then(function (s) {
          flujo = s; mostrarSi(aviso, false);
          var tipo = ["audio/webm;codecs=opus", "audio/ogg;codecs=opus", "audio/mp4"].filter(function (t) { return MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(t); })[0];
          rec = new MediaRecorder(s, tipo ? { mimeType: tipo, audioBitsPerSecond: 192000 } : undefined);
          var trozos = [];
          rec.ondataavailable = function (e) { if (e.data && e.data.size) trozos.push(e.data); };
          rec.onstop = function () {
            clearInterval(reloj); flujo.getTracks().forEach(function (t) { t.stop(); });
            b.textContent = "Empezar a grabar"; b.classList.remove("grabando"); tiempo.textContent = "";
            var mt = rec.mimeType || "audio/webm", e = /mp4/.test(mt) ? "m4a" : /ogg/.test(mt) ? "ogg" : "webm";
            var bl = new Blob(trozos, { type: mt.split(";")[0] });
            if (bl.size) IM.agregar([new File([bl], AR("grabacion") + "-" + (++n) + "." + e, { type: bl.type.replace(/^video/, "audio") })]);
          };
          rec.start(1000); t0 = Date.now();
          b.textContent = "Terminar"; b.classList.add("grabando");
          tiempo.textContent = "0:00";
          reloj = setInterval(function () { tiempo.textContent = aTiempo((Date.now() - t0) / 1000); }, 250);
        }, function () { aviso.textContent = "No se pudo usar el micrófono: el navegador no dio permiso o no encontró ninguno."; mostrarSi(aviso, true); });
      });
      yo.desmontar = function () { terminar(); };
    },
    procesar: function () {
      cadaAudio("Guardando", function (f, i, av) {
        var fmt = formatoElegido(f);
        return conFfmpeg(f, av, "Guardando", null, fmt, "alta").then(function (b) { return { nombre: base(f.name) + "." + fmt, blob: b }; });
      }, { nombreZip: AR("grabaciones") + ".zip" });
    }
  };

  /* ================= Editar etiquetas ================= */
  var CAMPOS = [["title", "Título"], ["artist", "Artista"], ["album", "Álbum"], ["album_artist", "Artista del álbum"], ["date", "Año"], ["track", "Número de pista"], ["genre", "Género"], ["comment", "Comentario"]];
  function leerEtiquetas(f, av) {
    return IMMotor.correr([f], ["-i", "{0}", "-f", "ffmetadata"], "datos.txt", null, av).then(function (u8) {
      var t = new TextDecoder().decode(u8), d = {};
      t.split(/\n(?=[^\n]*=)/).forEach(function (l) {
        var m = l.match(/^([A-Za-z_]+)=([\s\S]*)$/); if (!m) return;
        var k = m[1].toLowerCase(), v = m[2].replace(/\\(.)/g, "$1").replace(/\n$/, "");
        if (k === "tyer" || k === "year") k = "date";
        if (k === "album_artist" || k === "albumartist") k = "album_artist";
        if (!d[k]) d[k] = v;
      });
      return d;
    }).catch(function () { return {}; });
  }
  H["editar-etiquetas"] = {
    montar: function (cont) {
      var yo = this, datos = {}, portadas = {}, actual = null;
      cont.innerHTML = '<div class="etiquetas" hidden><p class="et-tit"></p><div class="et-campos">' +
        CAMPOS.map(function (c) { return '<label class="opc-campo"><span>' + esc(c[1]) + '</span><input type="text" data-k="' + c[0] + '"></label>'; }).join("") +
        '<div class="opc-campo et-portada"><span>Portada (JPG o PNG)</span><span class="et-port-ctl"><span class="et-portada-nombre"></span><button type="button" class="quitar" data-port-quitar hidden>Quitar</button>' +
        '<button type="button" class="boton-elegir et-port-elegir" data-port-elegir>Elegir imagen</button><input type="file" accept="image/jpeg,image/png" data-portada hidden></span></div></div>' +
        '<button type="button" class="quitar" data-rest>Restablecer</button></div>';
      var caja = $(".etiquetas", cont);
      function clave(f) { return f.name + "|" + f.size + "|" + f.lastModified; }
      function pintar() {
        var a = IM.archivos()[IM.elegido()] || IM.archivos()[0];
        if (!a) { if (!caja.hidden) mostrarSi(caja, false); actual = null; return; }
        var k = clave(a.file); actual = k;
        $(".et-tit", caja).textContent = a.file.name;
        var poner = function () {
          if (actual !== k) return;
          var d = datos[k].vals;
          $$("[data-k]", caja).forEach(function (i) { i.value = d[i.dataset.k] || ""; });
          $("[data-portada]", caja).value = "";
          pintarPortada();
          // OGG no guarda portada con este motor: el campo no aparece.
          mostrarSi($(".et-portada", caja), ext(a.file.name) !== "ogg" && ext(a.file.name) !== "oga");
          if (caja.hidden) { caja.hidden = false; IM.expandir(caja); }
        };
        if (datos[k]) return poner();
        IM.aviso("");
        leerEtiquetas(a.file, function () {}).then(function (d) { datos[k] = { orig: d, vals: Object.assign({}, d) }; poner(); });
      }
      $$("[data-k]", caja).forEach(function (i) { i.addEventListener("input", function () { if (actual && datos[actual]) datos[actual].vals[i.dataset.k] = i.value; }); });
      // 07/12 (Marcelo): botón propio en vez del control nativo del navegador ("Seleccionar archivo").
      function pintarPortada() {
        var pt = actual && portadas[actual];
        $(".et-portada-nombre", caja).textContent = pt ? pt.name : "";
        $(".et-portada-nombre", caja).title = pt ? pt.name : "";
        $("[data-port-quitar]", caja).hidden = !pt;
        $("[data-port-elegir]", caja).textContent = pt ? "Cambiar" : "Elegir imagen";
      }
      $("[data-port-elegir]", caja).addEventListener("click", function () { $("[data-portada]", caja).click(); });
      $("[data-port-quitar]", caja).addEventListener("click", function () { if (actual) delete portadas[actual]; pintarPortada(); });
      $("[data-portada]", caja).addEventListener("change", function () { if (actual && this.files[0]) { portadas[actual] = this.files[0]; this.value = ""; pintarPortada(); } });
      $("[data-rest]", caja).addEventListener("click", function () { if (!actual || !datos[actual]) return; datos[actual].vals = Object.assign({}, datos[actual].orig); delete portadas[actual]; pintar(); });
      IM.usarEleccion(); IM.alElegirArchivo(pintar); IM.alCambiarArchivos(pintar); pintar();
      yo.datos = datos; yo.portadas = portadas; yo.clave = clave;
    },
    procesar: function () {
      var yo = this;
      cadaAudio("Guardando", function (f, i, av) {
        var k = yo.clave(f), d = (yo.datos[k] || { vals: {} }).vals, pt = yo.portadas[k], e = ext(f.name);
        var fmt = /^(mp3|m4a|flac|ogg|oga)$/.test(e) ? e.replace("oga", "ogg") : delOriginal(f);
        var ents = [f], args = ["-i", "{0}"];
        if (pt && fmt !== "ogg") { ents.push(pt); args.push("-i", "{1}", "-map", "0:a", "-map", "1:0", "-disposition:v:0", "attached_pic", "-metadata:s:v", "title=Cover", "-metadata:s:v", "comment=Cover (front)"); }
        else args.push("-map", "0");
        args.push("-c", "copy", "-map_metadata", "0");
        CAMPOS.forEach(function (c) { args.push("-metadata", c[0] + "=" + (d[c[0]] || "")); });
        if (fmt === "mp3") args.push("-id3v2_version", "3");
        if (fmt === "m4a") args.push("-f", "ipod");
        return IMMotor.correr(ents, args, "salida." + fmt, function (p) { av("Guardando: " + porc(p, 1) + " %."); }, av)
          .then(function (u8) { return { nombre: base(f.name).replace(new RegExp("-(editado|" + AR("editado").replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + ")$"), "") + "-" + AR("editado") + "." + fmt, blob: new Blob([u8], { type: MIME[fmt] }) }; });
      }, { nombreZip: AR("etiquetas") + ".zip" });
    }
  };
})();
