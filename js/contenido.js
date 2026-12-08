window.AUREMAKK = {
  herramientas: {
    "audio-a-texto": {
      titulo: "Audio a texto",
      bajada: "Pasá tus audios y videos a texto con inteligencia artificial, de manera local (sin subirlos a ningún servidor).",
      zona: [ "Soltá acá tus audios o videos: MP3, WAV, M4A, MP4, MOV y más", "o elegilos desde tu equipo" ],
      secciones: [ {
        t: "Opciones",
        l: [ "Idioma del audio: detectar solo · alemán · checo · chino · coreano · eslovaco · español · francés · hindi · indonesio · inglés · italiano · japonés · neerlandés · polaco · portugués · ruso · sueco · turco · ucraniano.", "Precisión: normal · alta.", "Marcas de tiempo: sin marcas · con marcas.", "Formato: texto (TXT) · Word (DOCX)." ]
      }, {
        t: "Cómo se hace",
        l: [ "1. Soltá tus audios o videos en la zona de arriba.", "2. Elegí el idioma del audio, o dejá que se detecte solo, y la precisión.", '3. Tocá "Pasar a texto". La primera vez se descarga el modelo de inteligencia artificial.', '4. Revisá el texto y tocá "Descargar".' ]
      } ],
      faq: [ {
        p: "¿Qué tan preciso es?",
        r: [ "Con una grabación clara, acierta casi todas las palabras. El ruido de fondo, la música o varias personas hablando a la vez bajan la precisión." ]
      }, {
        p: "¿Cuánto se descarga la primera vez?",
        r: [ "Con la precisión normal, unos 100 MB; con la alta, unos 275 MB. Es el modelo de inteligencia artificial y el motor que lo hace funcionar. Cada precisión se descarga recién la primera vez que la usás, queda guardada en tu navegador y no se vuelve a descargar." ]
      }, {
        p: "¿Qué cambia entre la precisión normal y la alta?",
        r: [ "La alta usa un modelo de inteligencia artificial más grande: se equivoca menos, sobre todo con palabras poco comunes, pero tarda unas cuatro veces más y la primera vez descarga más." ]
      }, {
        p: "¿En qué idiomas funciona?",
        r: [ 'En casi 100 idiomas. Si elegís "detectar solo", Auremakk reconoce el idioma con el comienzo del audio.' ]
      }, {
        p: "¿Cuánto tarda?",
        r: [ "Depende de tu equipo y del largo del audio. Mientras trabaja, ves cuánto lleva hecho." ]
      } ],
      comunes: [ "¿Mis archivos se suben a algún lado?", "¿Funciona sin conexión?", "¿Hay un límite de archivos o de tamaño?" ],
      nombre: "Audio a texto",
      categoria: "Con inteligencia artificial",
      icono: '<path d="M4 10v4M7 7v10M10 9v6"/><path d="M14 8h7M14 12h7M14 16h5"/>',
      acepta: [ "audio", "video" ],
      base: "audio-a-texto",
      elegidas: {
        Formato: "texto (TXT)"
      },
      sinConexion: "Sí. Una vez cargada la página, funciona aunque te quedes sin internet. La primera vez se descarga el modelo de inteligencia artificial (y, si tu navegador no sabe leer el formato del archivo, el motor de audio), y después queda guardado en tu navegador."
    },
    subtitulos: {
      titulo: "Subtítulos",
      bajada: "Generá los subtítulos de un video o un audio con inteligencia artificial, de manera local (sin subirlo a ningún servidor).",
      zona: [ "Soltá acá tus audios o videos: MP3, WAV, M4A, MP4, MOV y más", "o elegilos desde tu equipo" ],
      secciones: [ {
        t: "Opciones",
        l: [ "Idioma del audio: detectar solo · alemán · checo · chino · coreano · eslovaco · español · francés · hindi · indonesio · inglés · italiano · japonés · neerlandés · polaco · portugués · ruso · sueco · turco · ucraniano.", "Precisión: normal · alta.", "Formato: SRT · VTT · los dos." ]
      }, {
        t: "Cómo se hace",
        l: [ "1. Soltá tus videos o audios en la zona de arriba.", "2. Elegí el idioma del audio, o dejá que se detecte solo, y la precisión.", '3. Tocá "Generar subtítulos". La primera vez se descarga el modelo de inteligencia artificial.', '4. Revisá el resultado y tocá "Descargar".' ]
      } ],
      faq: [ {
        p: "¿Qué diferencia hay entre SRT y VTT?",
        r: [ "Los dos guardan el texto con el momento en que aparece. SRT es el que aceptan casi todos los reproductores y editores de video; VTT es el que usan los videos de las páginas web." ]
      }, {
        p: "¿Cómo los agrego a mi video?",
        r: [ "Subí el archivo de subtítulos junto con el video en la plataforma donde lo publicás, o abrilo con tu reproductor: la mayoría lo carga solo si tiene el mismo nombre que el video." ]
      }, {
        p: "¿Cuánto se descarga la primera vez?",
        r: [ "Con la precisión normal, unos 100 MB; con la alta, unos 275 MB. Es el mismo modelo de Audio a texto: si ya lo usaste con la misma precisión, no se vuelve a descargar." ]
      } ],
      comunes: [ "¿Mis archivos se suben a algún lado?", "¿Funciona sin conexión?", "¿Hay un límite de archivos o de tamaño?" ],
      nombre: "Subtítulos",
      categoria: "Con inteligencia artificial",
      icono: '<rect x="3" y="5" width="18" height="14" rx="1"/><path d="M6 14h5M13 14h5M6 11h3M11 11h7"/>',
      acepta: [ "audio", "video" ],
      base: "subtitulos",
      elegidas: {
        Formato: "SRT"
      },
      sinConexion: "Sí. Una vez cargada la página, funciona aunque te quedes sin internet. La primera vez se descarga el modelo de inteligencia artificial (y, si tu navegador no sabe leer el formato del archivo, el motor de audio), y después queda guardado en tu navegador."
    },
    "quitar-ruido": {
      titulo: "Quitar ruido",
      bajada: "Limpiá el ruido de fondo de tus grabaciones de voz, de manera local (sin subirlas a ningún servidor).",
      zona: [ "Soltá acá tus audios o videos: MP3, WAV, M4A, MP4, MOV y más", "o elegilos desde tu equipo" ],
      secciones: [ {
        t: "Opciones",
        l: [ "Intensidad: suave · media · fuerte.", "Formato: igual que el original · MP3 · WAV · OGG." ]
      }, {
        t: "Cómo se hace",
        l: [ "1. Soltá tus audios o videos en la zona de arriba.", "2. Elegí la intensidad.", '3. Tocá "Quitar ruido".', '4. Escuchá el resultado y tocá "Descargar".' ]
      } ],
      faq: [ {
        p: "¿Qué ruidos quita?",
        r: [ "Los ruidos parejos de fondo: zumbidos, ventiladores, aire acondicionado, el siseo del micrófono y el murmullo de la calle. Está pensado para voz: en música puede apagar instrumentos." ]
      }, {
        p: "¿Qué intensidad elijo?",
        r: [ "Empezá por media. Si queda ruido, probá fuerte; si la voz suena apagada o metálica, probá suave." ]
      } ],
      comunes: [ "¿Mis archivos se suben a algún lado?", "¿Mi archivo original cambia?", "¿Funciona sin conexión?" ],
      nombre: "Quitar ruido",
      categoria: "Con inteligencia artificial",
      icono: '<path d="M3 12h2l2-5 3 10 3-8 2 5 2-2h4"/><path d="M4 4l16 16" stroke-dasharray="2 2"/>',
      acepta: [ "audio", "video" ],
      base: "quitar-ruido",
      elegidas: {
        Intensidad: "media"
      },
      sinConexion: "Sí. Una vez cargada la página, funciona aunque te quedes sin internet. La primera vez se descarga el motor de audio, y después queda guardado en tu navegador."
    },
    "convertir-audio": {
      titulo: "Convertir audio",
      bajada: "Pasá tus audios a MP3, WAV, OGG o FLAC, de manera local (sin subirlos a ningún servidor).",
      zona: [ "Soltá acá tus audios o videos: MP3, WAV, M4A, MP4, MOV y más", "o elegilos desde tu equipo" ],
      secciones: [ {
        t: "Opciones",
        l: [ "Formato: MP3 · WAV · OGG · FLAC.", "Calidad: alta · media · baja.", "Resultado: un archivo por audio · todos juntos en un ZIP." ]
      }, {
        t: "Cómo se hace",
        l: [ "1. Soltá tus audios en la zona de arriba.", "2. Elegí el formato y la calidad.", '3. Tocá "Convertir".', '4. Revisá el resultado y tocá "Descargar".' ]
      } ],
      faq: [ {
        p: "¿Qué formato elijo?",
        r: [ "MP3 se escucha en cualquier lado. OGG suena igual pesando menos. WAV y FLAC no pierden nada de calidad: WAV pesa mucho más; FLAC, menos, pero algunos equipos viejos no lo abren." ]
      }, {
        p: "¿Pierdo calidad al convertir?",
        r: [ "A WAV o FLAC, no. A MP3 u OGG, muy poco en calidad alta, sin diferencia que se note al escuchar." ]
      }, {
        p: "¿Puedo convertir a M4A?",
        r: [ "No. Auremakk guarda en MP3, WAV, OGG y FLAC. MP3 se abre en los mismos equipos que M4A." ]
      } ],
      comunes: [ "¿Mis archivos se suben a algún lado?", "¿Mi archivo original cambia?", "¿Funciona sin conexión?" ],
      nombre: "Convertir audio",
      categoria: "Convertir",
      icono: '<path d="M5 9v6M8 7v10M11 10v4"/><path d="M14 12h7m-3-3 3 3-3 3"/>',
      acepta: [ "audio", "video" ],
      base: "convertir-audio",
      elegidas: {
        Formato: "MP3",
        Calidad: "alta"
      },
      sinConexion: "Sí. Una vez cargada la página, funciona aunque te quedes sin internet. La primera vez se descarga el motor de audio, y después queda guardado en tu navegador."
    },
    "extraer-audio-de-un-video": {
      titulo: "Extraer audio de un video",
      bajada: "Sacale el audio a tus videos y guardalo en MP3, WAV, OGG u otro formato, de manera local (sin subirlos a ningún servidor).",
      zona: [ "Soltá acá tus videos: MP4, MOV, MKV, WebM, AVI y más", "o elegilos desde tu equipo" ],
      secciones: [ {
        t: "Opciones",
        l: [ "Formato: MP3 · WAV · OGG · FLAC.", "Calidad: alta · media · baja." ]
      }, {
        t: "Cómo se hace",
        l: [ "1. Soltá tus videos en la zona de arriba.", "2. Elegí el formato y la calidad.", '3. Tocá "Extraer audio".', '4. Escuchá el resultado y tocá "Descargar".' ]
      } ],
      faq: [ {
        p: "¿Sirve para videos del celular?",
        r: [ "Sí. Acepta los videos de cualquier celular o cámara, y también los que bajaste o grabaste de la pantalla." ]
      } ],
      comunes: [ "¿Mis archivos se suben a algún lado?", "¿Mi archivo original cambia?", "¿Funciona sin conexión?" ],
      nombre: "Extraer audio de un video",
      categoria: "Convertir",
      icono: '<rect x="3" y="5" width="11" height="10" rx="1"/><path d="m14 8 4-2v8l-4-2"/><path d="M8 19v2M11 18v3M14 19v2M17 17v4"/>',
      acepta: [ "video" ],
      base: "extraer-audio-de-un-video",
      elegidas: {
        Formato: "MP3",
        Calidad: "alta"
      },
      sinConexion: "Sí. Una vez cargada la página, funciona aunque te quedes sin internet. La primera vez se descarga el motor de audio, y después queda guardado en tu navegador."
    },
    "comprimir-audio": {
      titulo: "Comprimir audio",
      bajada: "Hacé más livianos tus audios para mandarlos o guardarlos, de manera local (sin subirlos a ningún servidor).",
      zona: [ "Soltá acá tus audios o videos: MP3, WAV, M4A, MP4, MOV y más", "o elegilos desde tu equipo" ],
      secciones: [ {
        t: "Opciones",
        l: [ "Calidad: alta · media · baja.", "Formato: MP3 · OGG.", "Canales: igual que el original · mono." ]
      }, {
        t: "Cómo se hace",
        l: [ "1. Soltá tus audios en la zona de arriba.", "2. Elegí la calidad y el formato.", '3. Tocá "Comprimir". Al terminar ves cuánto pesaba cada uno y cuánto pesa ahora.', '4. Escuchá el resultado y tocá "Descargar".' ]
      } ],
      faq: [ {
        p: "¿Cuánto se achica?",
        r: [ "Depende del original. Un WAV suele quedar entre 10 y 20 veces más liviano; un MP3 que ya estaba comprimido se achica menos." ]
      }, {
        p: '¿Qué es "mono"?',
        r: [ "Un solo canal en vez de dos. Para voz (clases, entrevistas, notas de voz) no se nota la diferencia y el archivo pesa la mitad." ]
      } ],
      comunes: [ "¿Mis archivos se suben a algún lado?", "¿Mi archivo original cambia?", "¿Funciona sin conexión?" ],
      nombre: "Comprimir audio",
      categoria: "Convertir",
      icono: '<path d="M7 5v14M11 8v8M15 10v4M19 9v6M3 10v4"/><path d="M12 2v3m-2-2 2 2 2-2M12 22v-3m-2 2 2-2 2 2"/>',
      acepta: [ "audio", "video" ],
      base: "comprimir-audio",
      elegidas: {
        Calidad: "media"
      },
      sinConexion: "Sí. Una vez cargada la página, funciona aunque te quedes sin internet. La primera vez se descarga el motor de audio, y después queda guardado en tu navegador."
    },
    "cortar-audio": {
      titulo: "Cortar audio",
      bajada: "Cortá tus audios y quedate con la parte que querés, de manera local (sin subirlos a ningún servidor).",
      zona: [ "Soltá acá tus audios: MP3, WAV, M4A, OGG, FLAC y más", "o elegilos desde tu equipo" ],
      secciones: [ {
        t: "Opciones",
        l: [ "Qué hacer: quedarse con la parte elegida · quitar la parte elegida.", "Formato: igual que el original · MP3 · WAV · OGG." ]
      }, {
        t: "Cómo se hace",
        l: [ "1. Soltá tu audio en la zona de arriba.", "2. Marcá la parte que querés: hacé doble clic en la onda donde empieza y otro donde termina, mové los bordes, o escribí el inicio y el fin.", '3. Tocá "Cortar".', '4. Escuchá el resultado y tocá "Descargar".' ]
      } ],
      faq: [ {
        p: "¿Puedo escuchar la parte elegida antes de cortar?",
        r: [ 'Sí. "Escuchar la parte elegida" toca solo lo que está entre los dos bordes, y "Escuchar cómo queda" toca de corrido cómo va a quedar el audio: las partes marcadas, o todo lo que no marcaste, según lo que elegiste en "Qué hacer".' ]
      }, {
        p: "¿Puedo quitar una parte del medio?",
        r: [ 'Sí. Elegí "quitar la parte elegida": se borra lo que está entre los bordes y se une lo de antes con lo de después.' ]
      }, {
        p: "¿Puedo cortar varias partes de una vez?",
        r: [ 'Sí. Marcá una parte y tocá "Marcar otra parte": queda fija sobre la onda y podés marcar la siguiente. Al tocar "Cortar", se quitan todas juntas, o se conservan todas unidas una tras otra, según lo que elegiste en "Qué hacer". Cada parte marcada se puede mover arrastrándola con el mouse, o borrar con la × de la onda o con "Borrar" en la lista.' ]
      } ],
      comunes: [ "¿Mis archivos se suben a algún lado?", "¿Mi archivo original cambia?", "¿Funciona sin conexión?" ],
      nombre: "Cortar audio",
      categoria: "Editar",
      icono: '<circle cx="6" cy="18" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="M7.8 16.2 17 4M16.2 16.2 7 4"/>',
      acepta: [ "audio" ],
      base: "cortar-audio",
      uno: 1,
      sinConexion: "Sí. Una vez cargada la página, funciona aunque te quedes sin internet. La primera vez se descarga el motor de audio, y después queda guardado en tu navegador."
    },
    "unir-audios": {
      titulo: "Unir audios",
      bajada: "Uní varios audios en uno solo, en el orden que quieras, de manera local (sin subirlos a ningún servidor).",
      zona: [ "Soltá acá tus audios: MP3, WAV, M4A, OGG, FLAC y más", "o elegilos desde tu equipo" ],
      secciones: [ {
        t: "Opciones",
        l: [ "Pausa entre audios: sin pausa · 1 segundo · 2 segundos.", "Formato: MP3 · WAV · OGG · FLAC." ]
      }, {
        t: "Cómo se hace",
        l: [ "1. Soltá tus audios en la zona de arriba.", "2. Ordenalos arrastrándolos en la lista.", '3. Tocá "Unir".', '4. Escuchá el resultado y tocá "Descargar".' ]
      } ],
      faq: [ {
        p: "¿Puedo unir audios de formatos distintos?",
        r: [ "Sí. Podés mezclar MP3, WAV, M4A y los demás: el resultado sale en el formato que elijas." ]
      } ],
      comunes: [ "¿Mis archivos se suben a algún lado?", "¿Mi archivo original cambia?", "¿Funciona sin conexión?" ],
      nombre: "Unir audios",
      categoria: "Editar",
      icono: '<path d="M3 8v4M6 6v8M9 9v2"/><path d="M15 13v4M18 11v8M21 14v2"/><path d="M11 10h2v4h2"/>',
      acepta: [ "audio" ],
      base: "unir-audios",
      minimo: 2,
      sinConexion: "Sí. Una vez cargada la página, funciona aunque te quedes sin internet. La primera vez se descarga el motor de audio, y después queda guardado en tu navegador."
    },
    "volumen-y-normalizar": {
      titulo: "Volumen y normalizar",
      bajada: "Subí o bajá el volumen de tus audios, o dejalos todos al mismo nivel, de manera local (sin subirlos a ningún servidor).",
      zona: [ "Soltá acá tus audios o videos: MP3, WAV, M4A, MP4, MOV y más", "o elegilos desde tu equipo" ],
      secciones: [ {
        t: "Opciones",
        l: [ "Cómo: normalizar · subir o bajar.", "Volumen: 25 % · 50 % · 75 % · 125 % · 150 % · 200 % · 300 %.", "Formato: igual que el original · MP3 · WAV · OGG." ]
      }, {
        t: "Cómo se hace",
        l: [ "1. Soltá tus audios en la zona de arriba.", "2. Elegí normalizar, o cuánto subir o bajar el volumen.", '3. Tocá "Aplicar".', '4. Escuchá el resultado y tocá "Descargar".' ]
      } ],
      faq: [ {
        p: "¿Qué es normalizar?",
        r: [ "Llevar el audio al volumen recomendado para escuchar en plataformas y reproductores. Con varios audios, quedan todos al mismo nivel y no hay que tocar el volumen al pasar de uno a otro." ]
      }, {
        p: "¿Subir mucho el volumen lo distorsiona?",
        r: [ "Auremakk lo evita: si un pico se pasa del máximo, lo baja apenas en ese momento, sin cortar el sonido." ]
      } ],
      comunes: [ "¿Mis archivos se suben a algún lado?", "¿Mi archivo original cambia?", "¿Funciona sin conexión?" ],
      nombre: "Volumen y normalizar",
      categoria: "Editar",
      icono: '<path d="M4 10v4h3l5 4V6L7 10z"/><path d="M15.5 9.5a4 4 0 0 1 0 5M18 7a7.5 7.5 0 0 1 0 10"/>',
      acepta: [ "audio", "video" ],
      base: "volumen-y-normalizar",
      elegidas: {
        Volumen: "150 %"
      },
      sinConexion: "Sí. Una vez cargada la página, funciona aunque te quedes sin internet. La primera vez se descarga el motor de audio, y después queda guardado en tu navegador."
    },
    "velocidad-y-tono": {
      titulo: "Velocidad y tono",
      bajada: "Acelerá o frená tus audios sin que cambie la voz, o cambiá el tono sin cambiar la velocidad, de manera local (sin subirlos a ningún servidor).",
      zona: [ "Soltá acá tus audios o videos: MP3, WAV, M4A, MP4, MOV y más", "o elegilos desde tu equipo" ],
      secciones: [ {
        t: "Opciones",
        l: [ "Velocidad: 0,5× · 0,75× · 1× · 1,25× · 1,5× · 2×.", "Tono: −4 semitonos · −2 semitonos · sin cambio · +2 semitonos · +4 semitonos.", "Formato: igual que el original · MP3 · WAV · OGG." ]
      }, {
        t: "Cómo se hace",
        l: [ "1. Soltá tus audios en la zona de arriba.", "2. Elegí la velocidad, el tono, o los dos.", '3. Tocá "Aplicar".', '4. Escuchá el resultado y tocá "Descargar".' ]
      } ],
      faq: [ {
        p: "¿Al acelerar la voz suena aguda?",
        r: [ "No. La velocidad y el tono se cambian por separado: podés acelerar una clase sin que la voz suene aguda." ]
      } ],
      comunes: [ "¿Mis archivos se suben a algún lado?", "¿Mi archivo original cambia?", "¿Funciona sin conexión?" ],
      nombre: "Velocidad y tono",
      categoria: "Editar",
      icono: '<path d="M5 18a8 8 0 1 1 14 0"/><path d="m12 13 4-5"/><circle cx="12" cy="13" r="1.2"/>',
      acepta: [ "audio", "video" ],
      base: "velocidad-y-tono",
      elegidas: {
        Velocidad: "1×",
        Tono: "sin cambio"
      },
      sinConexion: "Sí. Una vez cargada la página, funciona aunque te quedes sin internet. La primera vez se descarga el motor de audio, y después queda guardado en tu navegador."
    },
    "fundido-de-entrada-y-salida": {
      titulo: "Fundido de entrada y salida",
      bajada: "Hacé que tus audios empiecen y terminen de a poco, sin cortes bruscos, de manera local (sin subirlos a ningún servidor).",
      zona: [ "Soltá acá tus audios o videos: MP3, WAV, M4A, MP4, MOV y más", "o elegilos desde tu equipo" ],
      secciones: [ {
        t: "Opciones",
        l: [ "Entrada: sin fundido · 1 segundo · 2 segundos · 3 segundos · 5 segundos.", "Salida: sin fundido · 1 segundo · 2 segundos · 3 segundos · 5 segundos.", "Formato: igual que el original · MP3 · WAV · OGG." ]
      }, {
        t: "Cómo se hace",
        l: [ "1. Soltá tus audios en la zona de arriba.", "2. Elegí cuánto dura el fundido al empezar y al terminar.", '3. Tocá "Aplicar".', '4. Escuchá el resultado y tocá "Descargar".' ]
      } ],
      faq: [ {
        p: "¿Para qué sirve?",
        r: [ "Para que una canción, un tono de llamada o la música de un video no arranque ni corte de golpe." ]
      } ],
      comunes: [ "¿Mis archivos se suben a algún lado?", "¿Mi archivo original cambia?", "¿Funciona sin conexión?" ],
      nombre: "Fundido de entrada y salida",
      categoria: "Editar",
      icono: '<path d="M3 18 9 7h6l6 11"/><path d="M3 20h18"/>',
      acepta: [ "audio", "video" ],
      base: "fundido-de-entrada-y-salida",
      elegidas: {
        Entrada: "2 segundos",
        Salida: "2 segundos"
      },
      sinConexion: "Sí. Una vez cargada la página, funciona aunque te quedes sin internet. La primera vez se descarga el motor de audio, y después queda guardado en tu navegador."
    },
    ecualizador: {
      titulo: "Ecualizador",
      bajada: "Ajustá los graves, los medios y los agudos de tus audios, de manera local (sin subirlos a ningún servidor).",
      zona: [ "Soltá acá tus audios o videos: MP3, WAV, M4A, MP4, MOV y más", "o elegilos desde tu equipo" ],
      secciones: [ {
        t: "Opciones",
        l: [ "Ajuste: más graves · menos graves · más agudos · menos agudos · voz más clara · quitar zumbido.", "Formato: igual que el original · MP3 · WAV · OGG." ]
      }, {
        t: "Cómo se hace",
        l: [ "1. Soltá tus audios en la zona de arriba.", "2. Elegí el ajuste.", '3. Tocá "Aplicar".', '4. Escuchá el resultado y tocá "Descargar".' ]
      } ],
      faq: [ {
        p: '¿Qué hace "voz más clara"?',
        r: [ "Baja los graves que embarran la voz y sube un poco los tonos donde se entienden las palabras. Sirve para clases, entrevistas y notas de voz." ]
      }, {
        p: '¿Qué hace "quitar zumbido"?',
        r: [ "Corta el zumbido grave de la corriente eléctrica (50 y 60 Hz, y sus múltiplos) que se cuela en algunas grabaciones." ]
      } ],
      comunes: [ "¿Mis archivos se suben a algún lado?", "¿Mi archivo original cambia?", "¿Funciona sin conexión?" ],
      nombre: "Ecualizador",
      categoria: "Editar",
      icono: '<path d="M6 4v16M12 4v16M18 4v16"/><rect x="4" y="13" width="4" height="2.5" rx=".5"/><rect x="10" y="7" width="4" height="2.5" rx=".5"/><rect x="16" y="15" width="4" height="2.5" rx=".5"/>',
      acepta: [ "audio", "video" ],
      base: "ecualizador",
      sinConexion: "Sí. Una vez cargada la página, funciona aunque te quedes sin internet. La primera vez se descarga el motor de audio, y después queda guardado en tu navegador."
    },
    "invertir-audio": {
      titulo: "Invertir audio",
      bajada: "Hacé que tus audios suenen al revés, del final al principio, de manera local (sin subirlos a ningún servidor).",
      zona: [ "Soltá acá tus audios o videos: MP3, WAV, M4A, MP4, MOV y más", "o elegilos desde tu equipo" ],
      secciones: [ {
        t: "Opciones",
        l: [ "Formato: igual que el original · MP3 · WAV · OGG." ]
      }, {
        t: "Cómo se hace",
        l: [ "1. Soltá tus audios en la zona de arriba.", '2. Tocá "Invertir".', '3. Escuchá el resultado y tocá "Descargar".' ]
      } ],
      faq: [ {
        p: "¿Para qué sirve?",
        r: [ "Para buscar mensajes ocultos en canciones, para el juego de decir una palabra al revés y ver si se entiende, y para crear efectos de sonido, como voces o platillos que crecen en lugar de apagarse." ]
      }, {
        p: "¿Se puede volver al original?",
        r: [ "Sí: invertí el resultado otra vez y vuelve a sonar como antes." ]
      } ],
      comunes: [ "¿Mis archivos se suben a algún lado?", "¿Mi archivo original cambia?", "¿Funciona sin conexión?" ],
      nombre: "Invertir audio",
      categoria: "Editar",
      icono: '<path d="M20 8H7l3-3M7 8l3 3"/><path d="M4 16h13l-3-3m3 3-3 3"/>',
      acepta: [ "audio", "video" ],
      base: "invertir-audio",
      sinConexion: "Sí. Una vez cargada la página, funciona aunque te quedes sin internet. La primera vez se descarga el motor de audio, y después queda guardado en tu navegador."
    },
    "grabar-audio": {
      titulo: "Grabar audio",
      bajada: "Grabá con el micrófono de tu equipo y guardá la grabación en MP3, WAV u otro formato, de manera local (sin subirla a ningún servidor).",
      zona: [ "Tus grabaciones aparecen acá", "o elegí audios desde tu equipo" ],
      secciones: [ {
        t: "Opciones",
        l: [ "Formato: MP3 · WAV · OGG." ]
      }, {
        t: "Cómo se hace",
        l: [ '1. Empezá con el botón "Empezar a grabar". La primera vez, el navegador pide permiso para usar el micrófono.', '2. Hablá, y tocá "Terminar" cuando quieras. La grabación aparece en la lista.', '3. Tocá "Guardar".', '4. Escuchá el resultado y tocá "Descargar".' ]
      } ],
      faq: [ {
        p: "¿Se graba en algún servidor?",
        r: [ "No. La grabación queda en la memoria de tu navegador hasta que la descargás o cerrás la página." ]
      }, {
        p: "¿Por qué me pide permiso?",
        r: [ "El navegador pide permiso la primera vez que una página quiere usar el micrófono. Auremakk lo usa solo mientras grabás." ]
      } ],
      comunes: [ "¿Funciona sin conexión?" ],
      nombre: "Grabar audio",
      categoria: "Crear",
      icono: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M9 21h6"/>',
      acepta: [ "audio" ],
      base: "grabar-audio",
      sinConexion: "Sí. Una vez cargada la página, funciona aunque te quedes sin internet. La primera vez se descarga el motor de audio, y después queda guardado en tu navegador."
    },
    "editar-etiquetas": {
      titulo: "Editar etiquetas",
      bajada: "Cambiá el título, el artista, el álbum y la portada de tus MP3 y otros audios, de manera local (sin subirlos a ningún servidor).",
      zona: [ "Soltá acá tus audios: MP3, M4A, FLAC y OGG", "o elegilos desde tu equipo" ],
      secciones: [ {
        t: "Opciones",
        l: []
      }, {
        t: "Cómo se hace",
        l: [ "1. Soltá tus audios en la zona de arriba.", "2. Elegí cada audio en la lista y completá sus datos.", '3. Tocá "Guardar".', '4. Revisá el resultado y tocá "Descargar".' ]
      } ],
      faq: [ {
        p: "¿Cambia el sonido?",
        r: [ "No. Solo se cambian los datos que muestran los reproductores; el sonido queda igual, sin volver a comprimirlo." ]
      }, {
        p: "¿Qué imagen sirve de portada?",
        r: [ "Una JPG o PNG. Los reproductores la muestran cuadrada, así que conviene que lo sea. A los OGG no se les puede poner portada." ]
      } ],
      comunes: [ "¿Mis archivos se suben a algún lado?", "¿Mi archivo original cambia?", "¿Funciona sin conexión?" ],
      nombre: "Editar etiquetas",
      categoria: "Crear",
      icono: '<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.5"/>',
      acepta: [ "audio" ],
      base: "editar-etiquetas",
      sinConexion: "Sí. Una vez cargada la página, funciona aunque te quedes sin internet. La primera vez se descarga el motor de audio, y después queda guardado en tu navegador."
    }
  },
  extra: [],
  comunes: [ {
    p: "¿Es gratis?",
    r: [ "Sí. Todas las herramientas, sin límites, sin marca de agua, sin registro, y completamente local. La web se mantiene con anuncios." ]
  }, {
    p: "¿Tengo que crear una cuenta?",
    r: [ "No. Entrás y usás cualquier herramienta sin crear una cuenta ni identificarte." ]
  }, {
    p: "¿En qué navegadores funciona?",
    r: [ "En los navegadores actuales de computadora (Chrome, Edge, Firefox, Safari, Opera y otros), en Windows, Mac y Linux." ]
  }, {
    p: "¿Mis archivos se suben a algún lado?",
    r: [ "No. Se procesan en tu navegador y no salen de tu equipo." ]
  }, {
    p: "¿Funciona sin conexión?",
    r: [ "Sí. Una vez cargada la página, las herramientas funcionan aunque te quedes sin internet. Lo que se descarga aparte necesita conexión la primera vez que lo usás, y después queda guardado en tu navegador: el modelo de inteligencia artificial que pasa el audio a texto y el motor de audio que usan las herramientas de edición." ]
  }, {
    p: "¿Mi archivo original cambia?",
    r: [ "No. El resultado es siempre una copia nueva, y el original queda en tu equipo tal como estaba." ]
  }, {
    p: "¿Hay un límite de archivos o de tamaño?",
    r: [ "No. Depende solamente de la memoria de tu equipo." ]
  }, {
    p: "¿Qué formatos acepta?",
    r: [ "MP3, WAV, M4A, AAC, OGG, OPUS, FLAC, WMA, AIFF y WebM, y también videos (MP4, MOV, MKV, WebM y AVI) para sacarles el audio." ]
  } ],
  paginas: {
    "acerca-de": [ [ "h1", "Acerca de Auremakk" ], [ "p", "Auremakk reúne las herramientas para trabajar con audio que la gente necesita todos los días: pasar audio a texto, generar subtítulos, cortar, unir, convertir, quitar el ruido y mucho más." ], [ "p", "Todo pasa en tu navegador. Tus audios no se suben a ningún servidor: se procesan en tu propio equipo, y vos decidís si enviarlos, a quién y cuándo." ], [ "p", "Es gratis, sin límites, sin marca de agua y sin registro. La web se mantiene con anuncios y con donaciones." ], [ "p", "Auremakk es de Thormakk (thormakk.dev), igual que Foliomakk (PDF), Imagomakk (imágenes), Signomakk (códigos QR y de barras), Rotamakk (ruletas y sorteos) y Verbomakk (texto). El código de la web es abierto: cualquiera puede revisarlo y comprobar que tus audios no salen de tu equipo." ] ],
    "politica-de-privacidad": [ [ "h1", "Política de privacidad" ], [ "p", "Última actualización: diciembre de 2026" ], [ "p", "Esta página está disponible en varios idiomas por conveniencia. Si hay diferencias entre la versión en inglés y una traducción, vale la versión en inglés." ], [ "h2", "1. Resumen" ], [ "p", "Auremakk procesa tus audios en tu navegador, en tu propio equipo. No tenemos servidores que reciban tus archivos, y no tenemos forma de verlos. La web se mantiene con anuncios de Google AdSense, que usan cookies, como explica la sección 5." ], [ "h2", "2. Tus archivos" ], [ "p", "Cuando soltás un audio, tu navegador lo lee y lo procesa en la memoria de tu equipo. No se sube a ningún lado, ni para procesarlo ni para guardarlo. El resultado queda en la memoria de la pestaña hasta que lo descargás. Si pasás a otra página de Auremakk, tus archivos pasan con vos: quedan un momento en la memoria de tu navegador, sin salir de tu equipo. Al cerrar o recargar la pestaña, lo que quedaba en memoria desaparece." ], [ "h2", "3. Lo que se guarda en tu navegador" ], [ "p", "Auremakk guarda en tu navegador:" ], [ "li", "tus preferencias, como el tema y el idioma;" ], [ "li", "los componentes que las herramientas descargan para funcionar (ver la sección 4), para no volver a bajarlos." ], [ "p", "Todo eso queda en tu equipo. Lo podés borrar borrando los datos del sitio en tu navegador." ], [ "h2", "4. Lo que se descarga para que las herramientas funcionen" ], [ "p", "La primera vez que abrís Auremakk, tu navegador descarga el motor de las herramientas, para que funcionen también sin conexión. Algunas herramientas descargan además sus componentes la primera vez que las usás, como el modelo de inteligencia artificial que pasa el audio a texto o el motor de audio de las herramientas de edición. Todo se descarga desde la misma web de Auremakk, no desde sitios de terceros, y queda guardado en tu navegador para las próximas veces. Esas descargas traen las herramientas a tu equipo y no llevan nada tuyo." ], [ "h2", "5. Publicidad" ], [ "p", "Los anuncios los muestra Google AdSense. Google y sus socios usan cookies e identificadores para mostrarlos, medirlos y, si lo aceptás, personalizarlos. Si estás en el Espacio Económico Europeo, el Reino Unido o Suiza, antes te pedimos permiso con un aviso de consentimiento. Podés cambiar tu elección cuando quieras. Los anuncios aparecen en espacios propios de Google, y Auremakk no les pasa tus audios ni su contenido. Cómo usa Google estos datos: https://policies.google.com/technologies/ads" ], [ "p", "Google puede usar cookies para mostrarte anuncios según tus visitas a este y a otros sitios. Podés desactivar los anuncios personalizados en la Configuración de anuncios de Google: https://adssettings.google.com" ], [ "p", "Además de Google, otras empresas de publicidad aprobadas por Google pueden mostrar anuncios en esta web y usar sus propias cookies. La lista de esas empresas está en esta página de Google: https://support.google.com/adsense/answer/9012903" ], [ "p", "Para desactivar los de otros proveedores: https://www.aboutads.info" ], [ "h2", "6. Alojamiento" ], [ "p", "La web está alojada en Cloudflare. Como cualquier sitio, Cloudflare procesa datos técnicos de la conexión, como tu dirección IP y tu navegador, para entregarte la página y protegerla de ataques. Esos datos se rigen por la política de privacidad de Cloudflare: https://www.cloudflare.com/privacypolicy/" ], [ "h2", "7. Métricas de uso" ], [ "p", "Para mejorar Auremakk medimos cómo se usa, sin saber quién la usa:" ], [ "li", "Visitas, con Cloudflare Web Analytics: qué páginas se visitan, desde qué países, con qué tipo de dispositivo y navegador, de dónde llegaron y cuánto tardan en cargar." ], [ "li", 'Uso de las herramientas: qué herramienta y qué opciones se usaron, si terminó bien o con error, rangos aproximados de cantidad y tamaño, y tu respuesta a "¿Te sirvió?".' ], [ "p", "Son números de conjunto. No usan cookies, no te identifican y no te siguen entre sitios. Nunca incluyen tus audios, sus nombres, su contenido ni nada de lo que escribís." ], [ "h2", "8. Lo que Auremakk no tiene" ], [ "li", "No hay cuentas ni registro." ], [ "li", "No vemos, guardamos ni analizamos tus audios." ], [ "li", "No armamos perfiles de quién sos ni de lo que hacés." ], [ "h2", "9. Donaciones" ], [ "p", "Donar es voluntario: Auremakk es gratis, dones o no. La web no procesa pagos. Elegir una criptomoneda copia una dirección a tu portapapeles, y transferís vos desde tu billetera. La opción de tarjeta abre Ko-fi en tu navegador. Ningún dato de pago pasa por Auremakk. Lo que pasa en Ko-fi se rige por su política de privacidad: https://more.ko-fi.com/privacy" ], [ "h2", "10. Contacto" ], [ "p", "Si nos escribís desde el formulario de la web o a support@thormakk.dev, guardamos tu mensaje y, si lo dejás, tu correo, solo para leerlo y responderte. Los mensajes del formulario se guardan en Cloudflare y no se publican ni se comparten. Para frenar el spam, el formulario usa una verificación de Cloudflare (Turnstile)." ], [ "h2", "11. Cambios" ], [ "p", "Si cambiamos esta política, actualizamos la fecha de arriba." ] ],
    "terminos-y-condiciones": [ [ "h1", "Términos y condiciones" ], [ "p", "Última actualización: diciembre de 2026" ], [ "p", "Esta página está disponible en varios idiomas por conveniencia. Si hay diferencias entre la versión en inglés y una traducción, vale la versión en inglés." ], [ "h2", "1. Aceptación" ], [ "p", "Al usar Auremakk aceptás estos términos. Si no estás de acuerdo con alguna parte, no la uses." ], [ "h2", "2. Uso permitido" ], [ "p", "Auremakk es para trabajar con tus audios. Está prohibido usarla para actividades ilegales, para alterar audios con el fin de engañar, o para procesar audios sobre los que no tenés derecho." ], [ "h2", "3. Tus archivos son tu responsabilidad" ], [ "p", "Tus audios se procesan en tu equipo y nosotros no los escuchamos. Por eso no podemos recuperar un audio que perdiste ni un resultado que no descargaste. Revisá siempre el resultado antes de enviarlo o de borrar el original." ], [ "h2", "4. Resultados de la inteligencia artificial" ], [ "p", "Pasar audio a texto, generar subtítulos y quitar el ruido se hace con modelos de inteligencia artificial, que pueden equivocarse en palabras, nombres o tiempos, o apagar sonidos que querías conservar. Revisá el resultado antes de usarlo." ], [ "h2", "5. Publicidad y servicios de terceros" ], [ "p", "La web muestra anuncios de Google AdSense y está alojada en Cloudflare. Esos servicios se rigen por sus propios términos y no están bajo nuestro control." ], [ "h2", "6. Donaciones" ], [ "p", "Donar es voluntario y no es una compra: Auremakk es gratis, dones o no. Las donaciones con tarjeta las maneja Ko-fi con sus propios términos. Las donaciones en cripto las hacés vos desde tu billetera y no se pueden revertir: una transferencia a una dirección mal escrita o por una red distinta de la indicada no la puede recuperar nadie." ], [ "h2", "7. Código abierto" ], [ "p", "El código de la web se publica con la licencia AGPL-3.0. Usarlo en un producto de código cerrado requiere una licencia comercial." ], [ "h2", "8. Sin garantías" ], [ "p", 'Auremakk se ofrece "tal cual", sin garantías de ningún tipo. No garantizamos que esté libre de errores, que funcione sin interrupciones ni que sirva para un fin en particular.' ], [ "h2", "9. Limitación de responsabilidad" ], [ "p", "En la medida máxima que permita la ley, el desarrollador no es responsable por la pérdida de archivos ni por ningún daño directo, indirecto, incidental, especial o consecuente que surja del uso de Auremakk o de no poder usarla." ], [ "h2", "10. Cambios" ], [ "p", "Estos términos pueden actualizarse. Seguir usando Auremakk después de publicada una actualización implica aceptar los nuevos términos." ], [ "h2", "11. Contacto" ], [ "p", "Dudas sobre estos términos: support@thormakk.dev" ] ],
    "codigo-abierto": [ [ "h1", "Código abierto" ], [ "p", "El código de la web de Auremakk es abierto. Cualquiera puede leerlo y comprobar lo que prometemos: que tus audios se procesan en tu equipo y no se envían a ningún lado." ], [ "p", "Código: https://github.com/Thormakk/Auremakk" ], [ "h2", "Licencia AGPL-3.0" ], [ "p", "Podés usar, modificar y publicar el código, gratis, siempre que tu proyecto también sea de código abierto con la misma licencia. Si lo ofrecés como servicio en internet, también tenés que publicar el código, con todos tus cambios." ], [ "h2", "Licencia comercial" ], [ "p", "Si querés usar el código de Auremakk en un producto cerrado, sin publicar tu código, necesitás una licencia comercial." ], [ "p", "Para pedirla: support@thormakk.dev" ], [ "p", "Las librerías listadas abajo no son nuestras y conservan su propia licencia. Todas permiten usarlas en un producto cerrado. El motor de audio (FFmpeg) tiene licencia LGPL: en un producto cerrado hay que cumplir sus condiciones (publicar el código del motor y permitir reemplazarlo por otra versión)." ], [ "h2", "Componentes de terceros" ], [ "li", "Audio a texto y Subtítulos: los modelos Whisper base y small (Apache-2.0; creados por OpenAI), con Transformers.js (Apache-2.0) y ONNX Runtime Web (MIT)." ], [ "li", "Motor de audio de las herramientas de edición: FFmpeg 5.1.4 (LGPL-2.1 o posterior), compilado por nosotros solo con códecs libres de patentes: LAME para MP3 (LGPL-2.0 o posterior), libvorbis y libogg para OGG, y Opus (BSD-3-Clause), más zlib (licencia zlib). Se carga con ffmpeg.wasm (MIT). El código del motor y cómo lo compilamos están en el repositorio de Auremakk, en la carpeta motor." ], [ "li", "Quitar ruido: RNNoise (BSD-3-Clause), dentro del motor de audio." ], [ "li", "ZIP: fflate (MIT)." ], [ "li", "Banderas del selector de idioma: flag-icons (MIT)." ], [ "li", "Letras: Instrument Serif e Inter (SIL Open Font License)." ] ],
    "sin-anuncios": [ [ "h1", "Auremakk sin anuncios" ], [ "p", "Usá Auremakk sin anuncios durante un año, con un solo pago." ], [ "p", "Todas las herramientas de Auremakk son gratis y sin límites, pagues o no. Lo único que cambia es que no se muestran anuncios." ], [ "h2", "Qué incluye" ], [ "li", "Un año sin anuncios en todas las páginas de Auremakk." ], [ "li", "Una clave que se puede activar en hasta 3 navegadores a la vez, por ejemplo en tu computadora y en la del trabajo." ], [ "li", "Sin suscripción: no se renueva sola. Al cumplirse el año, los anuncios vuelven, salvo que compres otro año." ], [ "p", "Precio: USD 24 por un año." ], [ "h2", "Cómo se usa" ], [ "ol", 'Tocá "Comprar". El pago se hace en Polar, que lo procesa y te manda la factura.' ], [ "ol", "Polar te manda la clave por correo." ], [ "ol", 'Pegala acá abajo y tocá "Activar".' ], [ "widget", "" ], [ "h2", "Preguntas" ], [ "q", "¿Auremakk ve mis datos de pago?", "No. El pago se hace en Polar. Auremakk solo recibe la confirmación de que la clave es válida." ], [ "q", "¿Puedo pasar la clave a otra computadora?", "Sí. Si ya la activaste en 3 navegadores, al pegarla en otro ves la lista de los navegadores donde está activa, y podés liberar uno." ], [ "q", "¿Qué pasa si borro los datos del navegador?", "La clave se borra de ese navegador, pero su lugar sigue ocupado hasta que lo liberes. Para liberarlo, pegá la clave en otro navegador y elegilo en la lista." ], [ "q", "¿Se renueva sola?", "No. Al año, los anuncios vuelven, y si querés, comprás otro año." ], [ "q", "¿Puedo pedir la devolución?", "Sí, dentro de los 14 días de la compra, sin dar motivos, escribiendo a support@thormakk.dev. Se te devuelve lo que recibió Auremakk por tu compra: lo que pagaste menos la comisión que se quedó el medio de pago. El dinero lo envía Polar, por el mismo medio con el que pagaste. Al devolverse, la clave se desactiva." ] ]
  },
  grupos: [ [ "Con inteligencia artificial", [ "audio-a-texto", "subtitulos", "quitar-ruido" ] ], [ "Convertir", [ "convertir-audio", "extraer-audio-de-un-video", "comprimir-audio" ] ], [ "Editar", [ "cortar-audio", "unir-audios", "volumen-y-normalizar", "velocidad-y-tono", "fundido-de-entrada-y-salida", "ecualizador", "invertir-audio" ] ], [ "Crear", [ "grabar-audio", "editar-etiquetas" ] ] ]
};