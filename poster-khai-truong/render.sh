#!/bin/bash
# Xuat poster.html thanh PNG A4 300 dpi
cd "$(dirname "$0")"; P=$(cygpath -m "$PWD"); T=$(cygpath -m "$(mktemp -d)")
"/c/Program Files (x86)/Microsoft/Edge/Application/msedge.exe" --headless=new --disable-gpu --user-data-dir="$T" --allow-file-access-from-files --hide-scrollbars --force-device-scale-factor=2 --window-size=1240,1754 --virtual-time-budget=4000 --screenshot="$P/poster-khai-truong-A4.png" "file:///$P/poster.html" 2>/dev/null
python -c "
from PIL import Image
f='poster-khai-truong-A4.png';i=Image.open(f).convert('RGB');i.save(f,dpi=(300,300));print(i.size)"
