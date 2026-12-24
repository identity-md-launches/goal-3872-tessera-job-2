#!/bin/bash
# usage: setup.sh <scratch-dir>; needs <scratch>/t = built candidate clone. Creates r4 (R4 build) and probe copies r4i, r5i.
set -e
S=$1; HERE=$(cd "$(dirname "$0")"; pwd)
cd "$S"
[ -d r4 ] || { git clone -q t r4; git -C r4 checkout -q --detach 727cfa9f8dcdfe867a2a42dcb6cf98b2f423d98f; ln -s ../t/node_modules r4/node_modules; (cd r4 && node node_modules/typescript/bin/tsc -p tsconfig.json); }
for v in r4 r5; do
  src=$([ $v = r4 ] && echo r4 || echo t); rm -rf ${v}i; mkdir ${v}i
  cp -r $src/dist $src/package.json $src/test ${v}i/; for d in schemas fixtures docs; do [ -e $src/$d ] && cp -r $src/$d ${v}i/; done
  ln -s ../t/node_modules ${v}i/node_modules
  node "$HERE/instrument.mjs" "$S/${v}i"
done
