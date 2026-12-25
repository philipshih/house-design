#!/bin/zsh
until grep -q "^all finished" fin/log.txt; do sleep 3; done
./pt sc/main office fin/ 2400 640 >> fin/log.txt 2>&1 && python3 post.py sc/main fin/ office png >> fin/log.txt 2>&1 && echo "READY again office" >> fin/log.txt || echo "FAILED again office" >> fin/log.txt; echo "every image complete" >> fin/log.txt
