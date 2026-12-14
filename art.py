import random,math
from PIL import Image,ImageDraw,ImageColor
import numpy as np
def draw(W,H,m):
 random.seed(497)
 R=random.randint
 r=random.random
 top=int(.728*H)
 sky=[(0,'211c51'),(.21,'473b90'),(.39,'8b58b2'),(.52,'e881b9'),(.63,'ffae93'),(.728,'ffeaa4'),(.729,'ff9dbb'),(.84,'8d5caf'),(1,'30236e')]
 y,x=np.mgrid[:H,:W]
 rgb=lambda c:np.array(ImageColor.getrgb('#'+c))
 pal=np.array([rgb(c) for h,c in sky])
 a=np.stack([np.interp(y/H,[h for h,c in sky],pal[:,i]) for i in range(3)],2)
 mx,my=int(.19*W),int((.155 if m else .214)*H)
 def glow(cx,cy,w,h,c,k):
  l=k*np.exp(-((x-cx)/w)**2-((y-cy)/h)**2)[:,:,None]
  a[:]=a*(1-l)+rgb(c)*l
 glow(mx,my,33,33,'de9ced',.25)
 glow(.91*W,.2*H,.29*W,.22*H,'617cd3',.48)
 glow(.49*W,.42*H,.29*W,.26*H,'5a358a',.62)
 im=Image.fromarray(a.astype('uint8'))
 d=ImageDraw.Draw(im)
 def b(x,y,w,h,c):
  if w*h>0:d.rectangle((x,y,x+w-1,y+h-1),'#'+c)
 def l(points,c):d.line(points,'#'+c)
 def p(points,c):d.polygon(points,'#'+c)
 def star(x,y,n,c):
  b(x-n,y,n*2+1,1,c);b(x,y-n,1,n*2+1,c)
  if n:b(x,y,1,1,'fffed4')
 for i in range(W//2):
  star(R(0,W),R(0,int(.478*H)),random.choice([0]*18+[1,1,2]),random.choice(['e7b7f6','a68adc','8d7ac6','f5d6fd','eab0e2']))
 for i in range(28):b(int(.77*W)+i,int(.21*H)-i//3,1,1,['fffadf','f7ccff','c592e0','8a71c9','7364bf','645db7'][i//5])
 h=9 if m else 13
 for j in range(-h,h+1):
  for i in range(-h,h+1):
   if i*i+j*j<h*h and (i-h*.4)**2+(j+h*.37)**2>(h*.87)**2:b(mx+i,my+j,1,1,'fff8d9')
 def cloud(cx,cy,w,h,palette):
  deep,base,rim,light=palette.split()
  bulbs=[(u,max(1,int(h*(1-abs(u)/w)**.7*(.3+r()*.7)))) for u in [R(-w,w) for _ in range(32)]]
  for i in range(-w,w):
   ht=int(max([0]+[math.sqrt(k*k-((u-i)*.89)**2) for u,k in bulbs if abs(u-i)<k]))
   z=cy+int(math.sin(i*.25)+math.cos(i*.11));xx=cx+i
   b(xx,z-ht,1,ht,base)
   if ht>6:b(xx,z-ht,1,int(ht*.62),deep)
   b(xx,z-min(ht,3),1,min(2,ht),rim);b(xx,z,1,1,light)
  for _ in range(w//2):
   t=R(-w,w);b(cx+t,cy-R(0,int(h*.37*(1-abs(t)/w))),R(1,9),1,random.choice([base,rim]))
  for _ in range(5):b(cx+R(-w,0),cy+R(1,5),R(4,w),1,rim)
 pals=['693f97 8c53ae b561b8 dd7cbb','ac5cb2 c568ad e881b4 ff9eba','df72ac f58aaf ffa79d ffc789']
 for cx,cy,w,h,n in [(0,.36,.21,28,0),(.97,.33,.24,34,0),(.83,.37,.112,9,0),(.11,.46,.21,20,1),(.9,.48,.24,26,1),(.71,.53,.12,6,1),(.17,.52,.16,9,1),(.04,.576,.15,15,2),(.8,.6,.26,14,2),(.32,.6,.13,4,2)]:
  cloud(int(W*cx),int(H*cy),int(W*w),int(h*(.62 if m else 1)),pals[n])
 for _ in range(55):b(R(0,W),R(int(H*.55),int(H*.68)),R(3,30),1,random.choice(['ffa3a1','f998b1','ffc297']))
 sun=int(.235*W);ys=int(.612*H)
 h=10 if m else 16
 d.ellipse((sun-h,ys-h,sun+h,ys+h),'#ffe9ad')
 for t in range(3):b(sun-R(7,25),ys+3+t*4,31,1,'ffb39a')
 def pine(x,y,h,c):
  b(x-h//70,y-h,1+h//45,h,c)
  for j in range(2,int(.9*h)):
   if r()<.17:continue
   w=int((j*.22+1)*(.5+.5*(j%max(3,h//10))/max(3,h//10)))
   for side in [-1,1]:
    for a in range(R(max(0,w-3),w+1)+1):
     b(x+a*side,y-h+j+int(a*.48)+R(0,h//50),1,R(1,2+h//39),c)
 def ridge(pts,c,noise,tree=0):
  J=np.arange(W)
  heights=np.interp(J,[a*W for a,z in pts],[z*H for a,z in pts])
  for k in [3,9,23]:
   grid=np.arange(0,W+k,k)
   heights+=np.interp(J,grid,[R(-noise,noise)*k**.32*.37 for _ in grid])
  for i,z in enumerate(heights.astype(int)):
   b(i,z,1,top-z,c)
   if tree and r()<.48:pine(i,z+3,R(3,tree),c)
 ridge([(0,.6),(.14,.63),(.25,.659),(.31,.632),(.37,.592),(.5,.65),(.59,.61),(.726,.535),(.8,.603),(.95,.51),(1,.56)],'bd67a1',5)
 ridge([(0,.48),(.095,.558),(.128,.575),(.223,.65),(.31,.69),(.525,.635),(.59,.65),(.74,.595),(.84,.534),(1,.56)],'8a549e',4)
 ridge([(0,.54),(.17,.63),(.33,.709),(.45,.68),(.58,.696),(.83,.60),(1,.53)],'60428f',4)
 ridge([(0,.64),(.25,.721),(.5,.70),(.72,.68),(.95,.59),(1,.59)],'493879',2,7)
 for i in range(top,H):
  sy=top-1-(i-top)//2
  im.paste(Image.blend(im.crop((0,i,W,i+1)),im.crop((0,sy,W,sy+1)),max(0,.46-.008*(i-top))),(R(-6,6),i))
 for _ in range(W*2):
  i=R(0,W-1);j=R(top,H-1)
  b(i,j,R(1,14),1,'%02x%02x%02x'%tuple(np.clip(np.array(im.getpixel((i,j)))+R(-24,24),0,255)))
 for _ in range(180):
  j=R(top,H-1);q=(j-top)/(H-top)
  b(int(random.gauss(sun,6+q*30)),j,R(1,10),1,random.choice(['ffdd8f','ffac94','ffeaaf'] if q<.4 else ['e68dbf','dc87aa','cd78bd']))
 for side in [0,1]:
  for i in range(int(.346*W)):
   v=i/(W*.346);x=W-1-i if side else i
   base=top+int((1-v)*9)
   h=int((1-v)**1.6*H*(.15 if side else .087))+R(1,4)
   b(x,base-h,1,h+1,'2b255f')
   if r()<.55:pine(x,base-h+2,R(4,6+int(h*.75)),'2b255f')
   b(x,base+3,R(1,6),1,'623f84')
 for x in [int(.178*W),int(.22*W),int(.268*W),int(.78*W)]:
  y=top+2;w=R(6,10);b(x,y-5,w,6,'382356')
  p([(x-2,y-5),(x+2,y-9),(x+w-2,y-9),(x+w+1,y-5)],'1d1a48')
  for i in range(0,w-1,3):
   b(x+i,y-4,2,2,'ffc07a')
   for k in range(4):b(x+i+R(-2,2),y+4+R(0,15),R(1,5),1,'ee87a5')
 for i in range(W):
  if r()<.09:b(i,top-1-R(0,4),R(1,2),1,'ffb574')
 for i in range(5):
  x=int(W*.307)+R(-20,20);y=int(.565*H)+R(-6,5)
  l([(x-3,y-1),(x-1,y),(x,y+1),(x+2,y-1),(x+4,y-2)],'68346b')
 for side in [0,1]:
  for a,h in [(0,69),(.028,56),(.06,40),(.09,33),(.127,22),(.145,18)]:
   x=int(a*W)
   pine(W-1-x if side else x,int(H*.87),int(H*h*.008*(.55 if m else 1)*(.91 if side else 1)),'21194a')
  for i in range(int(W*.19)):
   x=W-1-i if side else i;y=int(H*(.78+i/W*.57));b(x,y,1,H-y,'181336')
   if r()<.26:pine(x,y+6,R(6,14+int(57*(1-i/(.19*W)))),'1a163d')
 ledge=int(H*(.867 if not m else .855))
 left=int(.576*W)
 for x in range(W):
  h=int(H*(.929+.025*math.sin(x/31)+.05*math.sin(x/W*math.pi)-.11*abs(x/W-.5)))
  if x>left:h=min(h,ledge+max(0,(left+27-x)//2)+int(math.sin(x/13)))
  h+=R(-1,1);b(x,h,1,H-h,'110e2a');b(x,h,1,R(1,6),'4d2a60')
  if r()<.75:b(x,h,R(1,6),1,random.choice(['99518a','743b79','5b2d69']))
  if r()<.48:
   z=h-R(3,10);l([(x,h),(x+R(-4,4),z)],'241739')
   if r()<.26:b(x,z,2,2,'c36ba5')
  for _ in range(3):b(x,h+R(5,32),R(1,9),R(1,3),random.choice(['251743','1a1435','21153e']))
 ax=int(.786*W);ay=ledge
 def B(x,y,w,h,c):b(ax+x,ay+y,w,h,c)
 def P(pts,c):p([(ax+x,ay+y) for x,y in pts],c)
 dark='100e29'
 for i in range(38):
  j=-4+int(math.sin(i*.14)*3)+int(i*.13);B(6+i,j,5,6,dark);B(6+i,j,3,1,'653567')
 P([(-12,0),(-14,-4),(-13,-12),(-8,-24),(8,-24),(11,-15),(14,-10),(14,-3),(12,0)],dark)
 P([(-12,-3),(-11,-12),(-6,-24),(0,-22),(-6,-17),(-9,-4)],'2f1f50')
 P([(-13,-9),(-9,-19),(-7,-21),(-12,-7)],'f48b9a')
 P([(-11,-26),(-13,-31),(-12,-44),(-5,-38),(4,-38),(11,-44),(12,-29),(8,-23),(0,-21),(-7,-22)],dark)
 P([(-10,-40),(-6,-36),(-10,-34)],'da7197');P([(9,-40),(9,-35),(6,-36)],'ac568d')
 B(-9,-32,2,2,'ffda8d');B(-11,-28,2,1,'cf729a')
 for i in range(-13,14):
  j=-30-int(math.sqrt(max(0,169-i*i)));B(i,j,1,3,'392559');B(i,j,1,1,'ffa9b1')
 for x in [-14,8]:
  B(x,-34,7,10,dark);B(x+1,-35,5,12,'af609c');B(x+1,-33,5,8,'6b508f');B(x+1,-34,4,2,'ffb5ae');B(x+2,-32,3,5,'f397a8');B(x+2,-31,2,3,'ffddd0')
 B(-8,-21,16,2,'c95c83');B(-9,-21,7,1,'ffae92')
 for x,y,w,c in [(-40,-4,20,'b45885'),(-38,-8,18,'615395'),(-41,-12,20,'e68283')]:
  B(x,y,w,4,c);B(x+2,y+1,w-3,2,'ffc495');B(x+w-5,y+1,4,2,'ac6d91')
 B(-36,-20,9,8,'d87a99');B(-35,-19,5,7,'ffd1b1');B(-36,-20,9,1,'ffedce');B(-39,-19,3,5,'ffd2ab');B(-38,-18,2,3,'6a4079')
 for _ in range(55):
  x=R(0,W);y=R(int(.8*H),H)
  if abs(x-ax)>45:star(x,y,1 if r()<.16 else 0,'ffbf79')
 im.save(('phone' if m else 'lake')+'.png')
draw(640,400,False)
draw(250,480,True)
