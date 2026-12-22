import sys, math, random, os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont
G=sys.argv[1]
COB=(0,59,142); SKY=(66,182,255); COR=(255,91,91); WH=(255,255,255)
F=os.path.expanduser('~/.fonts')
def q(p0,p1,p2,n=40): return [((1-t)**2*p0[0]+2*(1-t)*t*p1[0]+t*t*p2[0],(1-t)**2*p0[1]+2*(1-t)*t*p1[1]+t*t*p2[1]) for t in np.linspace(0,1,n)]
def pagepts(w,h,side):
    s=-1 if side=='L' else 1
    return q((0,-h),(s*w*0.5,-h-0.10*h),(s*w,-h+0.10*h))+q((s*w,0.22*h),(s*w*0.5,0.02*h),(0,0))
def shape_png(name,parts,size,ss=3):
    # parts: list of (points_in_unit, color); units in px of final size
    W_,H_=size; im=Image.new('RGBA',(W_*ss,H_*ss),(0,0,0,0)); d=ImageDraw.Draw(im)
    for pts,col in parts: d.polygon([(x*ss,y*ss) for x,y in pts],fill=col)
    im=im.resize(size,Image.LANCZOS); im=im.crop(im.getbbox()); im.save(f'{G}/{name}.png'); return im
def tr(pts,dx,dy,rot=0):
    c,s=math.cos(rot),math.sin(rot); return [(dx+x*c-y*s,dy+x*s+y*c) for x,y in pts]
def starpts(cx,cy,r):
    return [(cx+(r if i%2==0 else r*0.32)*math.cos(-math.pi/2+i*math.pi/4),cy+(r if i%2==0 else r*0.32)*math.sin(-math.pi/2+i*math.pi/4)) for i in range(8)]
# single pages, big
for nm,col in [('cob',COB),('sky',SKY),('cor',COR),('wh',WH)]:
    shape_png(f'pageL_{nm}',[(tr(pagepts(700,1000,'L'),720,1100),col)],(1500,1400))
    shape_png(f'pageR_{nm}',[(tr(pagepts(700,1000,'R'),20,1100),col)],(1500,1400))
# giant open book with star
bk=[(tr(pagepts(800,1100,'L'),900,1300,-0.20),SKY),(tr(pagepts(800,1100,'R'),960,1300,0.20),WH),(starpts(930,170,150),COR)]
shape_png('book_big',bk,(1900,1500))
bk2=[(tr(pagepts(800,1100,'L'),900,1300,-0.20),COB),(tr(pagepts(800,1100,'R'),960,1300,0.20),SKY),(starpts(930,170,150),COR)]
shape_png('book_big2',bk2,(1900,1500))
shape_png('star_cor',[(starpts(200,200,195),COR)],(400,400))
shape_png('star_wh',[(starpts(200,200,195),WH)],(400,400))
# receipt
def receipt(name,w,h,dpi=200,tooth=0.12):
    W_,H_=int(w*dpi),int(h*dpi); pad=40
    im=Image.new('RGBA',(W_+2*pad,H_+2*pad),(0,0,0,0)); m=Image.new('L',im.size,0); d=ImageDraw.Draw(m)
    t=int(tooth*dpi); n=int(W_/t)
    top=[(pad+i*t/2*2/2*1.0+0,0) for i in range(0)]
    pts=[]
    for i in range(n+1): pts.append((pad+i*W_/n, pad+(0 if i%2==0 else t*0.5)))
    for i in range(n,-1,-1): pts.append((pad+i*W_/n, pad+H_-(0 if i%2==0 else t*0.5)))
    d.polygon(pts,fill=255)
    sh=m.filter(ImageFilter.GaussianBlur(14)).point(lambda v:int(v*0.30))
    out=Image.new('RGBA',im.size,(0,0,0,0)); s=Image.new('RGBA',im.size,(0,18,60,0)); s.putalpha(sh); out.alpha_composite(s,(0,0)); out=out.transform(out.size,Image.AFFINE,(1,0,0,0,1,-10))
    rng=np.random.default_rng(1); noise=(rng.normal(0,4,(im.size[1],im.size[0]))).astype(int)
    paper=np.zeros((im.size[1],im.size[0],4),np.uint8); base=np.array([252,252,249])
    for c in range(3): paper[...,c]=np.clip(base[c]+noise,0,255)
    paper[...,3]=np.asarray(m); P=Image.fromarray(paper,'RGBA'); out.alpha_composite(P); out.save(f'{G}/{name}.png')
receipt('receipt_tall',4.7,6.9); receipt('receipt_res',5.6,6.6)
# barcode
rng=random.Random(4); bw=Image.new('RGBA',(900,160),(0,0,0,0)); d=ImageDraw.Draw(bw); x=0
while x<890:
    w=rng.choice([3,3,5,7,9]); d.rectangle((x,0,x+w-1,159),fill=(20,24,34,255)); x+=w+rng.choice([3,5,7])
bw.save(f'{G}/barcode.png')
# giant word for concept A
def word(name,text,size,col,font='Unbounded-Black.ttf'):
    f=ImageFont.truetype(f'{F}/{font}',size); b=f.getbbox(text)
    im=Image.new('RGBA',(b[2]-b[0]+20,b[3]-b[1]+20),(0,0,0,0)); ImageDraw.Draw(im).text((10-b[0],10-b[1]),text,font=f,fill=col); im.save(f'{G}/{name}.png')
word('w_skidki','СКИДКИ',900,COB)
word('w_itogi','ИТОГИ',900,(226,236,250))
print('ok')
