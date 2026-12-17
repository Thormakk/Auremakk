(function() {
  "use strict";
  var BASE = document.currentScript && document.currentScript.src ? new URL("../", document.currentScript.src).href : new URL("./", document.baseURI).href;
  var CACHE = "auremakk-pesado-3";
  function mb(b) {
    return (b / 1048576).toLocaleString("es-AR", {
      maximumFractionDigits: 0
    });
  }
  function bajarPartes(ruta, partes, total, alAvanzar, tipo) {
    var hecho = 0, blobs = [], cadena = Promise.resolve();
    for (var i = 0; i < partes; i++) (function(i) {
      cadena = cadena.then(function() {
        return fetch(BASE + ruta + ".parte" + i).then(function(r) {
          if (!r.ok) throw {
            codigo: "motor"
          };
          if (!r.body || !r.body.getReader) return r.blob().then(function(b) {
            hecho += b.size;
            if (alAvanzar) alAvanzar(hecho, total);
            blobs.push(b);
          });
          var lector = r.body.getReader(), trozos = [];
          function leer() {
            return lector.read().then(function(x) {
              if (x.done) {
                blobs.push(new Blob(trozos));
                return;
              }
              trozos.push(x.value);
              hecho += x.value.length;
              if (alAvanzar) alAvanzar(Math.min(hecho, total), total);
              return leer();
            });
          }
          return leer();
        });
      });
    })(i);
    return cadena.then(function() {
      return new Blob(blobs, {
        type: tipo || "application/wasm"
      });
    });
  }
  var FF_WASM = {
    ruta: "vendor/ffmpeg-core/ffmpeg-core.wasm",
    partes: 1,
    total: 3703349
  };
  var ff = null, ffCargando = null, ffAvance = null;
  function motor(alAvanzar) {
    if (ff) return Promise.resolve(ff);
    if (ffCargando) return ffCargando;
    ffCargando = Promise.all([ import(BASE + "vendor/ffmpeg/index.js"), bajarPartes(FF_WASM.ruta, FF_WASM.partes, FF_WASM.total, function(a, t) {
      if (alAvanzar) alAvanzar("Descargando el motor de audio: " + mb(a) + " de " + mb(t) + " MB.");
    }) ]).then(function(r) {
      if (alAvanzar) alAvanzar("Preparando el motor de audio…");
      var f = new r[0].FFmpeg;
      f.on("progress", function(p) {
        if (ffAvance) ffAvance(p.progress);
      });
      var wasm = URL.createObjectURL(r[1]);
      return f.load({
        coreURL: BASE + "vendor/ffmpeg-core/ffmpeg-core.js",
        wasmURL: wasm
      }).then(function() {
        URL.revokeObjectURL(wasm);
        ff = f;
        ffCargando = null;
        return f;
      });
    }).catch(function(e) {
      ffCargando = null;
      throw e && e.codigo ? e : {
        codigo: "motor",
        detalle: String(e && e.message || e)
      };
    });
    return ffCargando;
  }
  var nro = 0;
  function nombreSeguro(n) {
    return "e" + ++nro + "." + (String(n).match(/\.(\w{1,5})$/) || [ , "bin" ])[1].toLowerCase();
  }
  function correr(entradas, args, salida, alAvanzar, alCargar) {
    return Promise.all(entradas.map(function(e) {
      return e instanceof Blob && esDeVideo(e) && e.size > GRANDE ? audioCopiado(e, alCargar).then(function(b) {
        return new File([ b ], "audio.m4a", {
          type: "audio/mp4"
        });
      }, function() {
        return e;
      }) : e;
    })).then(function(ents) {
      return correrConRespaldo(ents, args, salida, alAvanzar, alCargar);
    }).catch(function(e) {
      if (!e || e.codigo !== "audio") throw e;
      return refinarEntradas(entradas, e, alCargar).then(function(x) {
        throw x;
      });
    });
  }
  function correrConRespaldo(entradas, args, salida, alAvanzar, alCargar) {
    return correr1(entradas, args, salida, alAvanzar, alCargar).catch(function(e) {
      var m = e && e.detalle && e.detalle.match(/Decoder \(codec (\w+)\) not found for input stream #(\d+):(\d+)/);
      if (!m) throw e;
      var i = +m[2], ent = entradas[i];
      if (!ent || ent.wavDelNavegador || !(ent instanceof Blob)) throw e;
      var hz = (e.detalle.match(new RegExp("Stream #" + i + ":" + m[3] + "[^\\n]*?Audio: " + m[1] + "[^\\n]*?(\\d+) Hz")) || [])[1];
      return wavDelNavegador(ent, +hz || 48e3, alCargar).then(function(w) {
        var otras = entradas.slice();
        otras[i] = w;
        return correr(otras, args, salida, alAvanzar, alCargar);
      }, function() {
        throw e;
      });
    });
  }
  var GRANDE = 1e3 * 1048576;
  function conCopiaDeRespaldo(f, alCargar, abrir) {
    var copiable = esDeVideo(f);
    if (copiable && f.size > GRANDE) return audioCopiado(f, alCargar).then(abrir).catch(function() {
      return abrir(f);
    });
    return abrir(f).catch(function(e) {
      if (!copiable) throw e;
      return audioCopiado(f, alCargar).then(abrir).catch(function() {
        throw e;
      });
    });
  }
  function sondear(f, alCargar) {
    return motor(alCargar).then(function(m) {
      var punto = "/sonda" + ++nMontaje, nombre = nombreSeguro(f.name || "x.bin"), log = [], limpio = false;
      var oy = function(x) {
        log.push(x.message);
        if (log.length > 120) log.shift();
      };
      function limpiar() {
        if (limpio) return Promise.resolve();
        limpio = true;
        m.off("log", oy);
        return m.unmount(punto).catch(function() {}).then(function() {
          return m.deleteDir(punto).catch(function() {});
        });
      }
      m.on("log", oy);
      return m.createDir(punto).then(function() {
        return m.mount("WORKERFS", {
          files: [ new File([ f ], nombre) ]
        }, punto);
      }).then(function() {
        return m.exec([ "-hide_banner", "-i", punto + "/" + nombre ]);
      }).then(function() {}, function() {
        ff = null;
        try {
          m.terminate();
        } catch (x) {}
      }).then(function() {
        var t = log.join("\n");
        return limpiar().then(function() {
          return t;
        }, function() {
          return t;
        });
      });
    });
  }
  var COD_COMUN = /^(aac|mp3|opus|vorbis|flac|pcm_\w+)$/i;
  function refinar(f, e, alCargar) {
    if (!(f instanceof Blob) || !e || e.codigo !== "audio") return Promise.resolve(e);
    return sondear(f, alCargar).then(function(t) {
      var hayAudio = /Stream #\d+:\d+[^\n]*: Audio:/.test(t), hayVideo = /Stream #\d+:\d+[^\n]*: Video:/.test(t);
      var cod = (t.match(/Stream #\d+:\d+[^\n]*: Audio: ([A-Za-z0-9_]+)/) || [])[1] || "";
      var r;
      if (!hayAudio && !hayVideo && /moov atom not found|Invalid data found when processing input|partial file/i.test(t)) r = {
        codigo: "audio-danado"
      }; else if (!hayAudio && hayVideo) r = {
        codigo: "sin-audio"
      }; else if (hayAudio && !COD_COMUN.test(cod)) r = {
        codigo: "audio-codec",
        codec: cod.toUpperCase()
      }; else if (hayAudio && f.size > 200 * 1048576) r = {
        codigo: "audio-pesado",
        mb: Math.round(f.size / 1048576)
      }; else r = e;
      if (r !== e) {
        r.archivo = f.name;
        r.detalle = e.detalle;
      }
      return r;
    }, function() {
      return e;
    });
  }
  function refinarEntradas(entradas, e, alCargar) {
    var blobs = entradas.filter(function(x) {
      return x instanceof Blob;
    }), cadena = Promise.resolve(e);
    blobs.forEach(function(b) {
      cadena = cadena.then(function(r) {
        return r !== e ? r : refinar(b, e, alCargar);
      });
    });
    return cadena;
  }
  function esDeVideo(f) {
    return /^video\//.test(f.type || "") || /\.(mp4|m4v|mov|3gp)$/i.test(f.name || "");
  }
  var nMontaje = 0;
  function audioCopiado(f, alCargar) {
    return motor(alCargar).then(function(m) {
      var punto = "/montaje" + ++nMontaje, nombre = nombreSeguro(f.name || "x.mp4"), salida = "audio" + nMontaje + ".m4a", limpio = false;
      function limpiar() {
        if (limpio) return Promise.resolve();
        limpio = true;
        return Promise.resolve().then(function() {
          return m.deleteFile(salida).catch(function() {});
        }).then(function() {
          return m.unmount(punto).catch(function() {});
        }).then(function() {
          return m.deleteDir(punto).catch(function() {});
        });
      }
      return m.createDir(punto).then(function() {
        return m.mount("WORKERFS", {
          files: [ new File([ f ], nombre) ]
        }, punto);
      }).then(function() {
        return m.exec([ "-hide_banner", "-y", "-i", punto + "/" + nombre, "-vn", "-map", "0:a:0", "-c:a", "copy", salida ]);
      }).then(function(cod) {
        if (cod !== 0) throw {
          codigo: "audio"
        };
        return m.readFile(salida);
      }).then(function(u8) {
        return limpiar().then(function() {
          return new Blob([ u8 ], {
            type: "audio/mp4"
          });
        });
      }, function(e) {
        ff = null;
        try {
          m.terminate();
        } catch (x) {}
        throw e || {
          codigo: "audio"
        };
      });
    });
  }
  function wavDelNavegador(f, hz, alCargar) {
    function abrir(g) {
      return g.arrayBuffer().then(function(ab) {
        var Ctx = window.OfflineAudioContext || window.webkitOfflineAudioContext;
        return new Ctx(2, 1, hz).decodeAudioData(ab);
      });
    }
    return conCopiaDeRespaldo(f, alCargar, abrir).then(function(b) {
      var k = b.numberOfChannels, n = b.length, datos = new ArrayBuffer(44 + n * k * 2), v = new DataView(datos);
      function txt(o, t) {
        for (var j = 0; j < t.length; j++) v.setUint8(o + j, t.charCodeAt(j));
      }
      txt(0, "RIFF");
      v.setUint32(4, 36 + n * k * 2, true);
      txt(8, "WAVE");
      txt(12, "fmt ");
      v.setUint32(16, 16, true);
      v.setUint16(20, 1, true);
      v.setUint16(22, k, true);
      v.setUint32(24, b.sampleRate, true);
      v.setUint32(28, b.sampleRate * k * 2, true);
      v.setUint16(32, k * 2, true);
      v.setUint16(34, 16, true);
      txt(36, "data");
      v.setUint32(40, n * k * 2, true);
      var canales = [];
      for (var c = 0; c < k; c++) canales.push(b.getChannelData(c));
      for (var i = 0, o = 44; i < n; i++) for (c = 0; c < k; c++, o += 2) {
        var x = Math.max(-1, Math.min(1, canales[c][i]));
        v.setInt16(o, x < 0 ? x * 32768 : x * 32767, true);
      }
      return {
        nombre: "navegador.wav",
        datos: new Uint8Array(datos),
        wavDelNavegador: true
      };
    });
  }
  function correr1(entradas, args, salida, alAvanzar, alCargar, alLog) {
    return motor(alCargar).then(function(f) {
      var nombres = [];
      return Promise.all(entradas.map(function(e) {
        var n = nombreSeguro(e.name || e.nombre || e.sitio || "x.bin");
        nombres.push(n);
        var datos = e.datos ? Promise.resolve(e.datos) : e.sitio ? fetch(BASE + e.sitio).then(function(r) {
          if (!r.ok) throw {
            codigo: "motor"
          };
          return r.arrayBuffer();
        }).then(function(b) {
          return new Uint8Array(b);
        }) : e.arrayBuffer().then(function(b) {
          return new Uint8Array(b);
        });
        return datos.then(function(d) {
          return f.writeFile(n, d);
        });
      })).then(function() {
        var final = args.map(function(a) {
          return String(a).replace(/\{(\d+)\}/g, function(_, i) {
            return nombres[+i];
          });
        });
        var log = [], oyente = function(m) {
          log.push(m.message);
          if (log.length > 60) log.shift();
        };
        f.on("log", oyente);
        ffAvance = function(p) {
          if (alAvanzar && p >= 0 && p <= 1) alAvanzar(p);
        };
        return f.exec([ "-hide_banner", "-y" ].concat(final, [ salida ])).catch(function(e) {
          ff = null;
          try {
            f.terminate();
          } catch (x) {}
          throw {
            codigo: "audio",
            detalle: String(e && e.message || e)
          };
        }).then(function(cod) {
          f.off("log", oyente);
          ffAvance = null;
          if (cod !== 0) {
            ff = null;
            try {
              f.terminate();
            } catch (x) {}
            var txt = log.join("\n");
            var e = /does not contain any stream|Output file .* does not contain|matches no streams/i.test(txt) ? {
              codigo: "sin-audio"
            } : {
              codigo: "audio"
            };
            e.detalle = txt.slice(-1500);
            throw e;
          }
          if (alLog) alLog(log.join("\n"));
          return f.readFile(salida);
        }).finally(function() {
          f.off("log", oyente);
          ffAvance = null;
          if (ff === f) nombres.concat([ salida ]).forEach(function(n) {
            f.deleteFile(n).catch(function() {});
          });
        });
      });
    });
  }
  function frecuencia(f, alCargar) {
    var hz = 0;
    return correr1([ f ], [ "-i", "{0}", "-f", "ffmetadata" ], "datos.txt", null, alCargar, function(t) {
      hz = +((t.match(/Stream #0:\d+[^\n]*?Audio:[^\n]*?(\d+) Hz/) || [])[1] || 0);
    }).catch(function() {}).then(function() {
      if (hz) return hz;
      return 48e3;
    });
  }
  function cancelar() {
    if (ff) {
      try {
        ff.terminate();
      } catch (e) {}
      ff = null;
    }
    if (voz) {
      voz.terminate();
      voz = null;
      var p = vozPend;
      vozPend = {};
      Object.keys(p).forEach(function(k) {
        p[k].mal({
          codigo: "cancelado"
        });
      });
    }
  }
  function datosDe(f) {
    return new Promise(function(ok) {
      var a = document.createElement("audio"), u = URL.createObjectURL(f), listo = false;
      var fin = function(r) {
        if (listo) return;
        listo = true;
        URL.revokeObjectURL(u);
        a.removeAttribute("src");
        ok(r);
      };
      a.preload = "metadata";
      a.onloadedmetadata = function() {
        fin({
          duracion: isFinite(a.duration) ? a.duration : null
        });
      };
      a.onerror = function() {
        fin({
          duracion: null
        });
      };
      setTimeout(function() {
        fin({
          duracion: null
        });
      }, 8e3);
      a.src = u;
    });
  }
  function audio16k(f, alCargar) {
    function abrir(g) {
      return g.arrayBuffer().then(function(ab) {
        var Ctx = window.OfflineAudioContext || window.webkitOfflineAudioContext;
        var ctx = new Ctx(1, 16e3, 16e3);
        return ctx.decodeAudioData(ab).then(function(b) {
          if (b.numberOfChannels === 1) return b.getChannelData(0).slice();
          var n = b.length, out = new Float32Array(n), k = b.numberOfChannels;
          for (var c = 0; c < k; c++) {
            var d = b.getChannelData(c);
            for (var i = 0; i < n; i++) out[i] += d[i] / k;
          }
          return out;
        });
      });
    }
    return conCopiaDeRespaldo(f, alCargar, abrir).catch(function() {
      return correr([ f ], [ "-i", "{0}", "-vn", "-ac", "1", "-ar", "16000", "-f", "f32le" ], "salida.raw", null, alCargar).then(function(u8) {
        return new Float32Array(u8.buffer, u8.byteOffset, Math.floor(u8.byteLength / 4));
      });
    }).catch(function(e) {
      return refinar(f, e, alCargar).then(function(x) {
        throw x;
      });
    });
  }
  var voz = null, vozPend = {}, vozN = 0;
  function procVoz() {
    if (voz) return voz;
    voz = new Worker(BASE + "js/voz.js", {
      type: "module"
    });
    voz.onmessage = function(e) {
      var d = e.data || {}, p = vozPend[d.id];
      if (!p) return;
      if (d.tipo === "avance") {
        if (p.av) p.av(d);
        return;
      }
      delete vozPend[d.id];
      if (d.tipo === "error") p.mal(d.error || {
        codigo: "modelo"
      }); else p.ok(d.resultado);
    };
    voz.onerror = function(e) {
      Object.keys(vozPend).forEach(function(k) {
        vozPend[k].mal({
          codigo: "modelo",
          detalle: String(e.message || e)
        });
      });
      vozPend = {};
      voz = null;
    };
    return voz;
  }
  function transcribir(pcm, o, alAvanzar) {
    var w = procVoz(), id = ++vozN;
    return new Promise(function(ok, mal) {
      vozPend[id] = {
        ok: ok,
        mal: mal,
        av: alAvanzar
      };
      w.postMessage({
        id: id,
        op: "transcribir",
        base: BASE,
        pcm: pcm,
        o: o
      }, [ pcm.buffer ]);
    });
  }
  window.IMMotor = {
    base: BASE,
    motor: motor,
    correr: correr,
    frecuencia: frecuencia,
    cancelar: cancelar,
    datosDe: datosDe,
    audio16k: audio16k,
    audioCopiado: audioCopiado,
    transcribir: transcribir,
    formatoRaro: function() {
      return false;
    },
    esRaw: function() {
      return false;
    }
  };
})();