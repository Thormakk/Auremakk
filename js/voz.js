/* Auremakk — proceso aparte para pasar voz a texto con Whisper "base" o "small" (OpenAI; Apache-2.0), con Transformers.js y ONNX Runtime
   Web. El modelo y el motor se descargan del propio sitio (vendor/), la primera vez con el avance real, y quedan
   guardados en el navegador. Lo que pasa de 20 MB está partido en pedazos y se junta acá. El audio nunca sale. */
/* (28/11, aprobado por Marcelo) Dos precisiones: "normal" = Whisper base y "alta" = Whisper small. Cada una se descarga
   recién la primera vez que se elige. (La placa de video, WebGPU, se probó y se sacó: en la PC de Marcelo, con placa
   integrada, tardaba el doble que el procesador. Ver CLAUDE.md.) */
function comunes(m, cfg) {
  var r = "vendor/modelos/" + m + "/";
  return [
    { ruta: r + "config.json", peso: cfg }, { ruta: r + "generation_config.json", peso: m === "whisper-small" ? 3893 : 3832 },
    { ruta: r + "preprocessor_config.json", peso: 339 }, { ruta: r + "tokenizer.json", peso: 2480466 },
    { ruta: r + "tokenizer_config.json", peso: m === "whisper-small" ? 282683 : 282682 }
  ];
}
function onnx(m, archivo, peso, partes) { return { ruta: "vendor/modelos/" + m + "/onnx/" + archivo, peso: peso, partes: partes }; }
var MODELOS = {
  normal: { nombre: "whisper-base", dispositivo: "wasm", dtype: { encoder_model: "q8", decoder_model_merged: "q8" },
    archivos: comunes("whisper-base", 2243).concat([onnx("whisper-base", "encoder_model_quantized.onnx", 23201314, 0), onnx("whisper-base", "decoder_model_merged_quantized.onnx", 53693315, 3)]) },
  alta: { nombre: "whisper-small", dispositivo: "wasm", dtype: { encoder_model: "q8", decoder_model_merged: "q8" },
    archivos: comunes("whisper-small", 2227).concat([onnx("whisper-small", "encoder_model_quantized.onnx", 92326160, 5), onnx("whisper-small", "decoder_model_merged_quantized.onnx", 156750845, 8)]) }
};
var MOTOR = { mjs: "vendor/ort/ort-wasm-simd-threaded.asyncify.mjs", wasm: "vendor/ort/ort-wasm-simd-threaded.asyncify.wasm", peso: 26861777, partes: 2 };
var CACHE = "auremakk-modelos-1";
// Los códigos de idioma de Whisper y su nombre (el que pide Transformers.js).
var IDIOMAS_WHISPER = { en: "english", zh: "chinese", de: "german", es: "spanish", ru: "russian", ko: "korean", fr: "french", ja: "japanese", pt: "portuguese", tr: "turkish",
  pl: "polish", ca: "catalan", nl: "dutch", ar: "arabic", sv: "swedish", it: "italian", id: "indonesian", hi: "hindi", fi: "finnish", vi: "vietnamese", he: "hebrew",
  uk: "ukrainian", el: "greek", ms: "malay", cs: "czech", ro: "romanian", da: "danish", hu: "hungarian", ta: "tamil", no: "norwegian", th: "thai", ur: "urdu",
  hr: "croatian", bg: "bulgarian", lt: "lithuanian", la: "latin", mi: "maori", ml: "malayalam", cy: "welsh", sk: "slovak", te: "telugu", fa: "persian", lv: "latvian",
  bn: "bengali", sr: "serbian", az: "azerbaijani", sl: "slovenian", kn: "kannada", et: "estonian", mk: "macedonian", br: "breton", eu: "basque", is: "icelandic",
  hy: "armenian", ne: "nepali", mn: "mongolian", bs: "bosnian", kk: "kazakh", sq: "albanian", sw: "swahili", gl: "galician", mr: "marathi", pa: "punjabi",
  si: "sinhala", km: "khmer", sn: "shona", yo: "yoruba", so: "somali", af: "afrikaans", oc: "occitan", ka: "georgian", be: "belarusian", tg: "tajik", sd: "sindhi",
  gu: "gujarati", am: "amharic", yi: "yiddish", lo: "lao", uz: "uzbek", fo: "faroese", ht: "haitian creole", ps: "pashto", tk: "turkmen", nn: "nynorsk", mt: "maltese",
  sa: "sanskrit", lb: "luxembourgish", my: "myanmar", bo: "tibetan", tl: "tagalog", mg: "malagasy", as: "assamese", tt: "tatar", haw: "hawaiian", ln: "lingala",
  ha: "hausa", ba: "bashkir", jw: "javanese", su: "sundanese" };
var tf = null, transcriptor = null, cargado = "", BASE = "";

function avisar(id, d) { d.tipo = "avance"; d.id = id; postMessage(d); }
/* Un archivo entero, desde lo guardado o bajándolo (en pedazos si hace falta). alBajar(bytes nuevos). */
async function obtener(ruta, partes, alBajar) {
  var c = await caches.open(CACHE), url = BASE + ruta;
  var g = await c.match(url);
  if (g) { var b0 = await g.blob(); alBajar(b0.size, true); return b0; }
  var trozos = [];
  for (var i = 0; i < (partes || 1); i++) {
    var r = await fetch(partes ? url + ".parte" + i : url);
    if (!r.ok) throw { codigo: "modelo", detalle: ruta + " " + r.status };
    var lector = r.body.getReader();
    for (;;) { var x = await lector.read(); if (x.done) break; trozos.push(x.value); alBajar(x.value.length, false); }
  }
  var blob = new Blob(trozos, { type: /\.wasm$/.test(ruta) ? "application/wasm" : "" });
  await c.put(url, new Response(blob, { headers: { "content-type": /\.json$/.test(ruta) ? "application/json" : "application/octet-stream" } }));
  return blob;
}
async function preparar(id, precision) {
  var clave = precision === "alta" ? "alta" : "normal", M = MODELOS[clave], ARCHIVOS = M.archivos;
  if (transcriptor && cargado === clave) return transcriptor;
  if (transcriptor) { try { await transcriptor.dispose(); } catch (e) {} transcriptor = null; cargado = ""; }
  var total = MOTOR.peso + ARCHIVOS.reduce(function (t, a) { return t + a.peso; }, 0), hecho = 0, guardado = true;
  var bajo = function (n, deCache) { hecho += n; if (!deCache) guardado = false; avisar(id, { fase: "descarga", hecho: Math.min(hecho, total), total: total, guardado: guardado }); };
  var wasm = await obtener(MOTOR.wasm, MOTOR.partes, bajo);
  for (var i = 0; i < ARCHIVOS.length; i++) await obtener(ARCHIVOS[i].ruta, ARCHIVOS[i].partes, bajo);
  avisar(id, { fase: "preparando" });
  tf = tf || await import(BASE + "vendor/transformers/transformers.min.js");
  var env = tf.env;
  env.allowRemoteModels = false; env.allowLocalModels = true;
  env.localModelPath = BASE + "vendor/modelos/";
  env.useBrowserCache = false;
  // Lo guardado (y juntado) arriba: Transformers.js lo pide por su dirección y lo recibe de acá.
  env.useCustomCache = true;
  env.customCache = {
    match: async function (req) { var c = await caches.open(CACHE); return (await c.match(typeof req === "string" ? req : req.url)) || undefined; },
    put: async function () {}
  };
  env.backends.onnx.wasm.wasmPaths = { mjs: BASE + MOTOR.mjs, wasm: URL.createObjectURL(wasm) };
  // (07/12) En una página aislada (Sin anuncios) se usan todos los núcleos; si no, uno solo (los anuncios lo impiden).
  env.backends.onnx.wasm.numThreads = self.crossOriginIsolated ? Math.max(1, Math.min(navigator.hardwareConcurrency || 4, 8)) : 1;
  cargado = clave;
  transcriptor = await tf.pipeline("automatic-speech-recognition", M.nombre, { dtype: M.dtype, device: M.dispositivo });
  return transcriptor;
}
var CODIGO = { "alemán": "german", "checo": "czech", "chino": "chinese", "coreano": "korean", "eslovaco": "slovak", "español": "spanish", "francés": "french",
  "hindi": "hindi", "indonesio": "indonesian", "inglés": "english", "italiano": "italian", "japonés": "japanese", "neerlandés": "dutch", "polaco": "polish",
  "portugués": "portuguese", "ruso": "russian", "sueco": "swedish", "turco": "turkish", "ucraniano": "ukrainian" };
/* Idioma del audio: con los primeros 30 s, el modelo dice qué idioma es más probable (el primer paso de Whisper). */
async function detectar(t, pcm) {
  var feats = await t.processor(pcm.subarray(0, 30 * 16000));
  var tok = t.tokenizer, inicio = tok.convert_tokens_to_ids("<|startoftranscript|>");
  var ids = new tf.Tensor("int64", BigInt64Array.from([BigInt(inicio)]), [1, 1]);
  var out = await t.model({ input_features: feats.input_features, decoder_input_ids: ids });
  var lg = out.logits.data, V = out.logits.dims[2], base = lg.length - V, mejor = null, max = -Infinity;
  for (var cod in IDIOMAS_WHISPER) {
    var id = tok.convert_tokens_to_ids("<|" + cod + "|>");
    if (id != null && lg[base + id] > max) { max = lg[base + id]; mejor = IDIOMAS_WHISPER[cod]; }
  }
  return mejor || "english";
}
/* Los cortes [inicio, fin) en muestras: tramos de hasta 30 s que terminan en el momento más callado entre los 18 y
   los 30 s (energía promedio en ventanas de 0,3 s, medida cada 0,1 s). */
function cortarEnSilencios(pcm, SR) {
  var MAX = 30 * SR, MIN = 18 * SR, PASO = SR / 10, VEN = 3, out = [], ini = 0;
  function energia(desde) {
    var s = 0, n = Math.min(PASO, pcm.length - desde); if (n <= 0) return 0;
    for (var i = 0; i < n; i++) { var v = pcm[desde + i]; s += v * v; }
    return s / n;
  }
  while (pcm.length - ini > MAX) {
    var mejor = ini + MAX, menor = Infinity;
    for (var p = ini + MIN; p + VEN * PASO <= ini + MAX; p += PASO) {
      var e = 0; for (var q = 0; q < VEN; q++) e += energia(p + q * PASO);
      if (e < menor) { menor = e; mejor = p + Math.floor(VEN * PASO / 2); }
    }
    out.push([ini, mejor]); ini = mejor;
  }
  out.push([ini, pcm.length]);
  return out;
}
/* (28/11, medido con el audio tal como lo lee el navegador) En el silencio donde se corta, Whisper a veces inventa al
   final del tramo una palabra suelta ("y") o un punto solo. Se saca el último segmento si es puro signo, o si es de una
   sola palabra y empieza en los últimos 2 s del tramo. */
function limpiarFinal(nuevos, fin) {
  nuevos = nuevos.filter(function (g) { return palabras(g.x).length; });
  var u = nuevos[nuevos.length - 1];
  if (u && nuevos.length > 1 && palabras(u.x).length <= 1 && u.t[0] >= fin - 2) nuevos.pop();
  return nuevos;
}
function palabras(t) { return t.toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, " ").split(/\s+/).filter(Boolean); }
/* Agrega los segmentos de un tramo nuevo a los anteriores: si el comienzo repite el final de lo anterior (3 palabras o
   más), lo saca; y no agrega un segmento idéntico al anterior (Whisper a veces repite una frase). */
function unir(segs, nuevos) {
  if (segs.length && nuevos.length) {
    var previas = palabras(segs.slice(-6).map(function (g) { return g.x; }).join(" ")).slice(-40);
    var siguientes = palabras(nuevos.map(function (g) { return g.x; }).join(" ")).slice(0, 40), k = 0;
    for (var n = Math.min(previas.length, siguientes.length); n >= 3; n--) {
      if (previas.slice(-n).join(" ") === siguientes.slice(0, n).join(" ")) { k = n; break; }
    }
    while (k > 0 && nuevos.length) {   // se sacan k palabras del comienzo, segmento por segmento
      var w = nuevos[0].x.trim().split(/\s+/).filter(Boolean), cuantas = 0, quitadas = 0;
      while (cuantas < w.length && quitadas < k) { quitadas += palabras(w[cuantas]).length; cuantas++; }
      k -= quitadas; w = w.slice(cuantas);
      if (w.length) { nuevos[0].x = " " + w.join(" "); break; }
      nuevos.shift();
    }
  }
  // Si el tramo nuevo sigue la frase (empieza en minúscula), el punto que Whisper puso al cortar no va.
  var ant = segs[segs.length - 1], pri = nuevos[0];
  if (ant && pri && /^\s*\p{Ll}/u.test(pri.x) && /[^.]\.\s*$/.test(ant.x)) ant.x = ant.x.replace(/\.\s*$/, ",");
  nuevos.forEach(function (g) {
    var u = segs[segs.length - 1];
    if (u && palabras(u.x).join(" ") === palabras(g.x).join(" ") && palabras(g.x).length) return;
    segs.push(g);
  });
}
self.onmessage = async function (e) {
  var d = e.data || {}, id = d.id;
  try {
    BASE = d.base;
    var t = await preparar(id, (d.o || {}).precision);
    var pcm = d.pcm, o = d.o || {}, SR = 16000, largo = pcm.length / SR;
    // (28/11, pedido de Marcelo) Tramos cortados en un silencio, sin superponerse: Whisper escucha como mucho 30 s, así
    // que cada tramo se corta en la parte más callada entre los 18 y los 30 s. Antes eran tramos fijos de 30 s que se
    // pisaban 5 s: en las uniones se repetía texto o se inventaba una frase (palabras cortadas por la mitad).
    var cortes = cortarEnSilencios(pcm, SR);
    var opc = { return_timestamps: true, task: o.tarea || "transcribe" };
    if (o.idioma && CODIGO[o.idioma]) opc.language = CODIGO[o.idioma];
    else opc.language = await detectar(t, pcm);   // Transformers.js no detecta el idioma solo: lo hacemos acá
    avisar(id, { fase: "voz", hecho: 0, total: cortes.length });
    var segs = [];
    for (var k = 0; k < cortes.length; k++) {
      var a = cortes[k][0], b = cortes[k][1], off = a / SR;
      var r = await t(pcm.subarray(a, b), opc);
      var nuevos = (r.chunks && r.chunks.length ? r.chunks : [{ timestamp: [0, (b - a) / SR], text: r.text || "" }]).map(function (c) {
        return { t: [off + (c.timestamp[0] || 0), c.timestamp[1] != null ? off + c.timestamp[1] : null], x: c.text || "" };
      });
      unir(segs, limpiarFinal(nuevos, off + (b - a) / SR));
      avisar(id, { fase: "voz", hecho: k + 1, total: cortes.length });
    }
    segs = segs.filter(function (g) { return g.x.trim(); });
    var texto = segs.map(function (g) { return g.x.trim(); }).join(" ");
    postMessage({ id: id, tipo: "listo", resultado: { idioma: opc.language, texto: texto, tramos: segs, segundos: largo } });
  } catch (err) {
    postMessage({ id: id, tipo: "error", error: err && err.codigo ? err : { codigo: "modelo", detalle: String(err && err.message || err) } });
  }
};
