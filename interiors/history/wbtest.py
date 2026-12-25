import sys,re
src=open('post.py').read(); from PIL import Image
sys.argv=['post.py','sc/entry','fin/','entry']
V={'now':src,'b':src.replace("1 + .04 - .11 * m['wb'], 1, .95 + .16","1 + .022 - .11 * m['wb'], 1, 1.0 + .16"),'c':src.replace(".62; wb = auto","  .74; wb = auto".strip()).replace("1 + .04 - .11 * m['wb'], 1, .95 + .16","1 + .03 - .11 * m['wb'], 1, .985 + .16")}
S=Image.new('RGB',(2100,467)); import numpy as np
for k,(n,c) in enumerate(V.items()):
    g={'__name__':'x'}; exec(c,g); g['develop']('fin/','entry','out/_w.png'); S.paste(Image.open('out/_w.png').resize((700,467),Image.LANCZOS),(700*k,0))
S.save('out/wb.jpg',quality=92)
