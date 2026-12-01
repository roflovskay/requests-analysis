#!/bin/sh
# Build v3 deck, validate, export PDF (ru_RU locale for decimal commas) and slide images.
set -e
export PPTX_SKILL=${PPTX_SKILL:-/root/.claude/skills/synced/1b5d2222-8f2a-49c8-9a6b-f347ec741acb_0cff351f-9bf8-47bb-810a-1cc3257cbf7d/pptx}
node src/build_game.js
python3 $PPTX_SKILL/scripts/office/validate.py SecureBala_strategy_game.pptx
LC_ALL=ru_RU.UTF-8 LANG=ru_RU.UTF-8 python3 $PPTX_SKILL/scripts/office/soffice.py --headless --convert-to pdf SecureBala_strategy_game.pptx >/dev/null 2>&1
rm -rf render && mkdir -p render
pdftoppm -jpeg -r 80 SecureBala_strategy_game.pdf render/slide
python3 -I - <<'P'
from PIL import Image; import glob
fs=sorted(glob.glob('render/slide-*.jpg'))
for k in range(0,len(fs),4):
    ims=[Image.open(f) for f in fs[k:k+4]]; w,h=ims[0].size
    s=Image.new('RGB',(w*2+10,h*2+10),'white')
    for i,im in enumerate(ims): s.paste(im,((i%2)*(w+10),(i//2)*(h+10)))
    s.save(f'render/sheet{k//4+1}.jpg',quality=88)
print(len(fs),'slides')
P
