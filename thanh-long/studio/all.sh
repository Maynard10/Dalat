#!/bin/bash
# Render toàn bộ ảnh minh hoạ. Có thể chạy lại, ảnh đã có sẽ được bỏ qua.
F=${1:-$TEMP/tl/f}; mkdir -p $F/sp $F/cut $F/alt $F/canh
go(){ for i in 1 2 3; do OUT=$1 SIZE=$2 SAMPLES=$3 node run.mjs $4 $5 $6 $7 skip; done; }
OUT=$F/canh SAMPLES=260 node run.mjs scene hero-chinh,hero-chinh-m,hero-den,hero-tho,bn-mua-kho,bn-mua-kho-m,bn-son,bn-son-m,bn-phong-tam,bn-phong-tam-m,bn-dung-cu,bn-dung-cu-m skip
OUT=$F/sp SIZE=820 SAMPLES=170 node run.mjs product all skip
OUT=$F/cut SIZE=640 SAMPLES=130 node run.mjs product all cut skip
OUT=$F/canh SAMPLES=240 node run.mjs scene phong-khach,nha-bep,phong-tam,phong-ngu,san-vuon,cong-trinh skip
OUT=$F/canh SAMPLES=300 node run.mjs scene all skip
OUT=$F/alt SIZE=640 SAMPLES=100 node run.mjs product all alt skip
echo XONG
