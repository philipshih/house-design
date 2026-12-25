#!/bin/zsh
# quick looks: draft.sh scene cam,cam width samples
./pt sc/$1 $2 out/ ${3:-900} ${4:-64} > out/draft-$1.txt 2>&1 || { tail -5 out/draft-$1.txt; exit 1 }
print -l ${(s:,:)2} | xargs -P 5 -I{} python3 post.py sc/$1 out/ {} >> out/draft-$1.txt 2>&1; tail -1 out/draft-$1.txt
