#!/bin/bash
# Auremakk — compila las bibliotecas del motor de audio para WebAssembly (emsdk 3.1.40), en $O.
# LAME 3.100 (LGPL, github.com/ffmpegwasm/lame), libogg v1.3.5, libvorbis v1.3.7, Opus v1.5.2 (BSD-3-Clause, github.com/xiph),
# zlib v1.3.1 (licencia zlib, github.com/madler/zlib). Cada una en su carpeta dentro de $S.
set -euo pipefail
source "${EMSDK_DIR:-$HOME/emsdk}/emsdk_env.sh" >/dev/null 2>&1
O=${O:-$HOME/opt}; S=${S:-$HOME/src}
export CFLAGS="-I$O/include -O3 -msimd128" PKG_CONFIG_PATH=$O/lib/pkgconfig EM_PKG_CONFIG_PATH=$O/lib/pkgconfig LDFLAGS="-L$O/lib"
cd $S/lame && emconfigure ./configure --prefix=$O --host=i686-linux --disable-shared --disable-frontend --disable-analyzer-hooks --disable-dependency-tracking --disable-gtktest && emmake make install -j8
cd $S/ogg && emconfigure ./autogen.sh && emconfigure ./configure --prefix=$O --host=i686-linux --disable-shared --disable-dependency-tracking --disable-maintainer-mode && emmake make install -j8
cd $S/vorbis && sed -i 's#-mno-ieee-fp##g' configure.ac && emconfigure ./autogen.sh && emconfigure ./configure --prefix=$O --host=i686-linux --enable-shared=no --enable-docs=no --enable-examples=no --enable-fast-install=no --disable-oggtest --disable-dependency-tracking && emmake make install -j8
cd $S/opus && emconfigure ./autogen.sh && emconfigure ./configure --prefix=$O --host=i686-none --enable-shared=no --disable-asm --disable-rtcd --disable-intrinsics --disable-doc --disable-extra-programs --disable-stack-protector && emmake make install -j8
cd $S/zlib && CFLAGS="-O3 -msimd128" emconfigure ./configure --prefix=$O --static && emmake make install -j8
