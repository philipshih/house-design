#!/bin/zsh
# after the full set: repeat the two views rendered before the profiles were rounded
until grep -q "^done" fin/log.txt; do sleep 3; done
for v in kitchen family bedroom; do ./pt sc/main $v fin/ 2400 640 >> fin/log.txt 2>&1 && python3 post.py sc/main fin/ $v png >> fin/log.txt 2>&1 && echo "READY again $v" >> fin/log.txt || echo "FAILED again $v" >> fin/log.txt; done; echo "all finished" >> fin/log.txt
