#!/bin/zsh
# last pass: rebuild the scene with the final framings, then repeat the second views named in again.txt
until grep -q "^all finished" fin/log.txt; do sleep 3; done
./guard2.sh &
until grep -q "^every image complete" fin/log.txt; do sleep 3; done
node main.js >> fin/log.txt 2>&1
for v in $(cat again.txt); do ./pt sc/main $v fin/ 2100 448 >> fin/log.txt 2>&1 && python3 post.py sc/main fin/ $v png >> fin/log.txt 2>&1 && echo "READY again $v" >> fin/log.txt || echo "FAILED again $v" >> fin/log.txt; done
echo "everything rendered" >> fin/log.txt
