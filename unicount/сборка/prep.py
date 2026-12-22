import sys, math, random
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage
U=sys.argv[1]; W=sys.argv[2]; BOARD=sys.argv[3]
G=f'{U}/g'
COB=(0,59,142); SKY=(66,182,255); COR=(255,91,91); WH=(255,255,255); MID=(24,94,196)

# ---- logo from brand board (white-bg version)
b=Image.open(BOARD).convert('RGB'); a=np.asarray(b).astype(float)
crop=a[500:660,170:1015]
bg=np.array([247,248,250.])
d=np.sqrt(((crop-bg)**2).sum(2)); al=np.clip((d-12)/60,0,1)
rgb=crop.copy()
# un-premultiply against bg
alc=np.maximum(al,1e-3)[...,None]; rgb=np.clip((crop-bg*(1-alc))/alc,0,255)
lab,n=ndimage.label(al>0.3); sizes=ndimage.sum(np.ones_like(al),lab,range(1,n+1))
keep=np.isin(lab,[i+1 for i,s in enumerate(sizes) if s>40]); keep=ndimage.binary_dilation(keep,iterations=3)
al=al*keep
logo=np.dstack([rgb,al*255]).astype(np.uint8); L=Image.fromarray(logo,'RGBA')
bb=L.getbbox(); L=L.crop(bb); L=L.resize((L.width*3,L.height*3),Image.LANCZOS); L.save(f'{G}/logo_color.png')
# white version: dark cobalt-ish pixels -> white
x=np.asarray(L).astype(float); r,g_,bl=x[...,0],x[...,1],x[...,2]
dark=(r<90)&(g_<120)&(bl>60)
y=x.copy(); y[dark,0:3]=255
Image.fromarray(y.astype(np.uint8),'RGBA').save(f'{G}/logo_white.png')
# mark only (left part): find gap column
colsum=(np.asarray(L)[...,3]>60).sum(0); gap=None
for c in range(int(L.width*0.15),int(L.width*0.4)):
    if colsum[c]==0: gap=c; break
print('logo',L.size,'gap',gap)
mk=L.crop((0,0,gap,L.height)); mk=mk.crop(mk.getbbox()); mk.save(f'{G}/mark_color.png')
Image.fromarray(y.astype(np.uint8),'RGBA').crop((0,0,gap,L.height)).crop(mk.getbbox() if False else Image.fromarray(y.astype(np.uint8),'RGBA').crop((0,0,gap,L.height)).getbbox()).save(f'{G}/mark_white.png')

# ---- pattern
S=4
def page(cx,cy,w,h,side,tilt):
    pts=[]
    sgn=-1 if side=='L' else 1
    # inner edge at x=0 from (0,0) up to (0,-h); top curve to outer (sgn*w,-h+0.18h); outer down to (sgn*w,0.18h... ) bottom curve back
    def q(p0,p1,p2,n=24):
        return [((1-t)**2*p0[0]+2*(1-t)*t*p1[0]+t*t*p2[0],(1-t)**2*p0[1]+2*(1-t)*t*p1[1]+t*t*p2[1]) for t in np.linspace(0,1,n)]
    top=q((0,-h),(sgn*w*0.5,-h-0.10*h),(sgn*w,-h+0.10*h))
    bot=q((sgn*w,0.22*h),(sgn*w*0.5,0.02*h),(0,0))
    pts=top+bot
    ca,sa=math.cos(tilt),math.sin(tilt)
    return [(cx+(px*ca-py*sa),cy+(px*sa+py*ca)) for px,py in pts]
def star(d,cx,cy,r,col):
    pts=[]
    for i in range(8):
        ang=-math.pi/2+i*math.pi/4; rr=r if i%2==0 else r*0.32
        pts.append((cx+rr*math.cos(ang),cy+rr*math.sin(ang)))
    d.polygon(pts,fill=col)
def pattern(wpx,hpx,cols,dotcols,starcol,seed,cell=150,fname=None,density=1.0,fade=None):
    rnd=random.Random(seed)
    im=Image.new('RGBA',(wpx*S,hpx*S),(0,0,0,0)); d=ImageDraw.Draw(im)
    c=cell*S; rows=int(hpx*S/c)+2; ncol=int(wpx*S/c)+2
    for r in range(-1,rows):
        for k in range(-1,ncol):
            cx=k*c+(c/2 if r%2 else 0); cy=r*c+c*0.75
            if rnd.random()>density: continue
            w=c*0.36; h=c*0.52
            for side,t in (('L',-0.18),('R',0.18)):
                col=rnd.choice(cols)
                d.polygon(page(cx,cy,w,h,side,t),fill=col)
            # accent above
            u=rnd.random()
            ax,ay=cx+c*0.5*(1 if r%2==0 else -1)*0.0+c*0.5, cy-c*0.62
            if u<0.28: star(d,cx+c*0.5,cy-c*0.55,c*0.13,starcol)
            elif u<0.75: rr=c*0.075; col=rnd.choice(dotcols); d.ellipse((cx+c*0.5-rr,cy-c*0.55-rr,cx+c*0.5+rr,cy-c*0.55+rr),fill=col)
    im=im.resize((wpx,hpx),Image.LANCZOS)
    if fade:
        A=np.asarray(im).astype(float); h_,w_=A.shape[:2]
        if fade=='left':
            m=np.clip((np.arange(w_)/w_-0.0)/0.45,0,1)[None,:]
        elif fade=='bottom':
            m=np.clip(1-(np.arange(h_)/h_-0.0)/1.0,0,1)[:,None]
        A[...,3]*=m; im=Image.fromarray(A.astype(np.uint8),'RGBA')
    im.save(f'{G}/{fname}'); return im
# dark-bg pattern (title, thanks)
pattern(1800,2250,[SKY,MID,SKY,MID,WH,COR,MID],[SKY,WH,COR],COR,3,cell=330,fname='pat_dark.png',fade='left')
# light strip
pattern(4000,300,[COB,SKY,COB,SKY,COR],[SKY,COB,COR],COR,7,cell=150,fname='pat_strip.png')
# small light block (corners)
pattern(1200,900,[COB,SKY,COB,SKY,COR],[SKY,COB,COR],COR,11,cell=200,fname='pat_light.png')
# dark-on-dark subtle
pattern(4000,2250,[(16,78,170),(10,70,160)],[(16,78,170)],(20,86,180),5,cell=260,fname='pat_subtle.png')

# ---- brand-tinted assets with sticker border
def duo(src,dark=COB,light=WH,out=None,border=14,shadow=True,keep_light=True):
    im=Image.open(src).convert('RGBA'); A=np.asarray(im).astype(float)
    lum=(0.3*A[...,0]+0.59*A[...,1]+0.11*A[...,2])/255
    lum=np.clip((lum-0.08)/0.84,0,1)
    rgb=np.array(dark)*(1-lum[...,None])+np.array(light)*lum[...,None]
    al=A[...,3]
    o=np.dstack([rgb,al]).astype(np.uint8); return Image.fromarray(o,'RGBA')
def sticker(im,border=16,shadow=10,out=None):
    pad=border+shadow*3
    w,h=im.size; base=Image.new('RGBA',(w+2*pad,h+2*pad),(0,0,0,0)); base.paste(im,(pad,pad),im)
    a=np.asarray(base)[...,3]>40
    a=ndimage.binary_fill_holes(a)
    st=ndimage.binary_dilation(a,iterations=border)
    stI=Image.fromarray((st*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.2))
    sh=Image.fromarray((st*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(shadow))
    res=Image.new('RGBA',base.size,(0,0,0,0))
    shl=Image.new('RGBA',base.size,(0,20,60,0)); shl.putalpha(sh.point(lambda v:int(v*0.28)))
    res.alpha_composite(shl,(0,int(shadow*0.6)))
    wl=Image.new('RGBA',base.size,(255,255,255,255)); wl.putalpha(stI); res.alpha_composite(wl)
    res.alpha_composite(base); res=res.crop(res.getbbox())
    if out: res.save(f'{G}/{out}')
    return res
def stroke_color(src,col,out):
    im=Image.open(src).convert('RGBA'); A=np.asarray(im).copy(); A[...,0],A[...,1],A[...,2]=col
    Image.fromarray(A,'RGBA').save(f'{G}/{out}')
C=f'{W}/cut'
stroke_color(f'{C}/oval_marker.png',COR,'oval_coral.png')
stroke_color(f'{C}/oval_pencil.png',SKY,'oval_sky.png')
stroke_color(f'{C}/arrow_curved.png',COR,'arrow_coral.png')
stroke_color(f'{C}/arrow_down.png',COR,'arrow_down_coral.png')
stroke_color(f'{C}/arrow_curved.png',WH,'arrow_white.png')
for name,out in [('phone_hand','st_phone_hand.png'),('phone_arm','st_phone_arm.png'),('clock_halftone','st_clock.png'),('laptop_halftone','st_laptop.png'),('pin_halftone','st_pin.png')]:
    sticker(duo(f'{C}/{name}.png'),border=18,out=out)
for name,out in [('sketch_calendar','sk_calendar.png'),('sketch_calendar_clock','sk_calclock.png')]:
    im=Image.open(f'{C}/{name}.png').convert('RGBA'); A=np.asarray(im).copy(); A[...,0:3]=COB; Image.fromarray(A,'RGBA').save(f'{G}/{out}')

# ---- screenshots & photos with sticker frames
def rounded(im,rad):
    m=Image.new('L',im.size,0); ImageDraw.Draw(m).rounded_rectangle((0,0,im.width-1,im.height-1),rad,fill=255)
    o=im.convert('RGBA'); o.putalpha(m); return o
def phone(src,out,rad_frac=0.11,bez=0.035):
    s=Image.open(src).convert('RGB'); w,h=s.size; bz=int(w*bez)
    fr=Image.new('RGBA',(w+2*bz,h+2*bz),(0,0,0,0)); ImageDraw.Draw(fr).rounded_rectangle((0,0,fr.width-1,fr.height-1),int(w*rad_frac)+bz,fill=(11,24,48,255))
    fr.alpha_composite(rounded(s,int(w*rad_frac)),(bz,bz))
    sticker(fr,border=int(w*0.03),shadow=int(w*0.02),out=out)
phone(f'{U}/shots/m_top.png','ph_home.png')
phone(f'{U}/crop/phone_catalog.png','ph_catalog.png',0.08)
phone(f'{U}/crop/phone_detail.png','ph_detail.png',0.08)
phone(f'{U}/crop/phone_confirm.png','ph_confirm.png',0.08)
for n in ['event1','event2']:
    s=Image.open(f'{U}/crop/{n}.png').convert('RGBA'); sticker(rounded(s,24),border=26,shadow=16,out=f'ph_{n}.png')
s=Image.open(f'{U}/crop/insta.png').convert('RGBA'); sticker(rounded(s,20),border=20,shadow=14,out='ph_insta.png')
s=Image.open(f'{U}/crop/admin.png').convert('RGBA'); sticker(rounded(s,22),border=22,shadow=16,out='ph_admin.png')
s=Image.open(f'{U}/crop/qr.png').convert('RGB'); s.save(f'{G}/qr.png')
print('done')
