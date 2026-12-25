#!/bin/zsh
# material samples for the page, all developed with one exposure and white balance (called by render.sh)
./pt sc/board oak,limefloor,quartzite,rugivory,door,walnut,walnutreed,oakf,travertine,plaster,boucle,leather,bronze,ceramicclay,washi,drapecloth out/ 480 256 && python3 swatch.py
