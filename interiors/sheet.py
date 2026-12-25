import sys
from PIL import Image
n=sys.argv[2].split(',');c=2;w=1000;ims=[Image.open(sys.argv[1]+k+'.jpg') for k in n];h=max(int(i.size[1]*w/i.size[0]) for i in ims);W=Image.new('RGB',(c*w,h*((len(n)+1)//2)))
for i,m in enumerate(ims): m=m.resize((w,int(m.size[1]*w/m.size[0])),Image.LANCZOS); W.paste(m,((i%c)*w,(i//c)*h))
W.save('out/'+(sys.argv[3] if len(sys.argv)>3 else 'sheet')+'.jpg',quality=88)
