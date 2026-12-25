import fitz,sys
d=fitz.open(sys.argv[1])
for i,p in enumerate(d):
    dr=p.get_drawings(); t=p.get_text('words'); print(i+1,p.rect,p.rotation,'paths',len(dr),'words',len(t),'images',len(p.get_images()),'layers',len(d.get_ocgs() or {}))
