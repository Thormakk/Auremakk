#!/bin/bash
# Auremakk — compila el motor de audio (FFmpeg 5.1.4 a WebAssembly) solo con lo que la web usa y sin nada con
# patentes vigentes ni licencia GPL: sale LGPL 2.1 o posterior.
#   Bibliotecas (ya compiladas en $O): LAME 3.100 (LGPL), libogg 1.3.5, libvorbis 1.3.7, Opus 1.5.2 (BSD), zlib 1.3.1.
#   Pegamento JS y fftools: ffmpeg.wasm (MIT), carpeta src/ (core 0.12.10, compatible con @ffmpeg/ffmpeg 0.12.15).
# Uso: bash motor.sh   (desde la carpeta del código de FFmpeg n5.1.4, con src/fftools y src/bind de ffmpeg.wasm)
set -euo pipefail
source "${EMSDK_DIR:-$HOME/emsdk}/emsdk_env.sh" >/dev/null 2>&1   # emsdk 3.1.40, como ffmpeg.wasm
O=${O:-$HOME/opt}
SALIDA=${SALIDA:-$HOME/dist}
export CFLAGS="-I$O/include -O3 -msimd128" PKG_CONFIG_PATH=$O/lib/pkgconfig EM_PKG_CONFIG_PATH=$O/lib/pkgconfig LDFLAGS="-L$O/lib"

# Filtros: todos los de audio de FFmpeg menos los que usan bibliotecas externas y hdcd (decodificador HDCD: ante la duda, no).
FILTROS=$(grep -ho "const AVFilter ff_af_[a-z0-9_]*\|const AVFilter ff_asrc_[a-z0-9_]*\|const AVFilter ff_asink_[a-z0-9_]*" libavfilter/*.c \
  | sed 's/const AVFilter ff_a[a-z]*_//' | sort -u | grep -vxE 'hdcd|azmq|bs2b|flite|ladspa|lv2|rubberband|sofalizer|asr' | tr '\n' ',')concat

emconfigure ./configure --pkg-config-flags=--static --target-os=none --arch=x86_32 --enable-cross-compile --disable-asm \
 --disable-stripping --disable-programs --disable-doc --disable-debug --disable-runtime-cpudetect --disable-autodetect \
 --disable-iconv --nm=emnm --ar=emar --ranlib=emranlib --cc=emcc --cxx=em++ --objcc=emcc --dep-cc=emcc \
 --extra-cflags="$CFLAGS" --extra-cxxflags="$CFLAGS" --disable-pthreads --disable-w32threads --disable-os2threads \
 --disable-network --disable-everything --disable-postproc \
 --enable-libmp3lame --enable-libvorbis --enable-libopus --enable-zlib \
 --enable-protocol=file \
 --enable-demuxer=mp3,wav,w64,ogg,flac,matroska,mov,avi,aiff,caf,image2,image_jpeg_pipe,image_png_pipe,ffmetadata,pcm_f32le,pcm_s16le \
 --enable-muxer=mp3,wav,ogg,oga,flac,ipod,ffmetadata,pcm_f32le \
 --enable-decoder=mp3,mp3float,mp2,mp2float,vorbis,opus,libopus,flac,alac,pcm_s16le,pcm_s16be,pcm_s24le,pcm_s24be,pcm_s32le,pcm_s32be,pcm_f32le,pcm_f32be,pcm_f64le,pcm_f64be,pcm_u8,pcm_s8,pcm_alaw,pcm_mulaw,mjpeg,png \
 --enable-encoder=libmp3lame,libvorbis,flac,pcm_s16le,pcm_f32le \
 --enable-parser=mpegaudio,vorbis,opus,flac,mjpeg,png \
 --enable-filter="$FILTROS"
grep -q 'CONFIG_GPL 0' config.h && grep -q 'CONFIG_NONFREE 0' config.h   # tiene que salir LGPL
emmake make -j16

mkdir -p "$SALIDA"
emcc -I. -I./src/fftools -I$O/include -L$O/lib -Llibavcodec -Llibavdevice -Llibavfilter -Llibavformat -Llibavutil \
 -Llibswresample -Llibswscale -lavcodec -lavdevice -lavfilter -lavformat -lavutil -lswresample -lswscale \
 -Wno-deprecated-declarations -O3 -msimd128 \
 -sENVIRONMENT=worker -sWASM_BIGINT -sSTACK_SIZE=5MB -sMODULARIZE -sINITIAL_MEMORY=32MB -sALLOW_MEMORY_GROWTH \
 -sEXPORT_NAME=createFFmpegCore -sEXPORTED_FUNCTIONS=$(node src/bind/ffmpeg/export.js) \
 -sEXPORTED_RUNTIME_METHODS=$(node src/bind/ffmpeg/export-runtime.js) -lworkerfs.js --pre-js src/bind/ffmpeg/bind.js \
 src/fftools/cmdutils.c src/fftools/ffmpeg.c src/fftools/ffmpeg_filter.c src/fftools/ffmpeg_hw.c src/fftools/ffmpeg_mux.c \
 src/fftools/ffmpeg_opt.c src/fftools/opt_common.c src/fftools/ffprobe.c \
 -lmp3lame -logg -lvorbis -lvorbisenc -lvorbisfile -lopus -lz -sEXPORT_ES6 -o "$SALIDA/ffmpeg-core.js"
ls -la "$SALIDA"
