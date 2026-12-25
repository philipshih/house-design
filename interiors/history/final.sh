#!/bin/zsh
# finals: ten requested views, second angles, then material samples. One GPU job at a time; developing runs alongside the next render.
mkdir -p fin; L=fin/log.txt
dev() { if python3 post.py sc/$1 fin/ $2 png >> $L 2>&1; then echo "READY $2" >> $L; else echo "FAILED develop $2" >> $L; fi }
one() { if ./pt sc/$1 $2 fin/ $3 $4 >> $L 2>&1; then dev $1 $2 & else echo "FAILED render $2" >> $L; fi }
one entry entry 2400 640; for v in kitchen family living dining bedroom bath closet office; do one main $v 2400 640; done; one doll doll 2400 512
for v in kitchen2 family2 living2 dining2 bedroom2 bath2 closet2 office2; do one main $v 2100 448; done; one entry entry2 2100 448; one doll dollrear 2100 400
./rest.sh >> $L 2>&1 || echo "FAILED samples" >> $L
wait; echo done >> $L
