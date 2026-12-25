#!/bin/zsh
# Room images from the model, start to finish. Needs a Mac with a Metal GPU; keep it plugged in.
#   ./render.sh                    all 20 views, the material samples and the page
#   ./render.sh kitchen closet2    only those views, then the page
#   ./render.sh samples            only the material samples
#   ./render.sh page               only the page, from the images already in page/img
#   QUICK=1 ./render.sh kitchen    small rough look in out/, nothing else touched
set -e; cd "$(dirname "$0")"; mkdir -p out fin
ALL=(entry kitchen family living dining bedroom bath closet office doll entry2 kitchen2 family2 living2 dining2 bedroom2 bath2 closet2 office2 dollrear)
want=($@); (( $# )) || want=($ALL samples)
[[ pt -nt pt.mm ]] || clang++ -std=c++17 -O2 -fobjc-arc -framework Metal -framework Foundation pt.mm -o pt
[[ "$(pmset -g batt)" == *"Battery Power"* ]] && echo "On battery: a full run can drain it. Plug in if you can."
scene() { case $1 in entry|entry2) echo entry;; doll*) echo doll;; *) echo main;; esac }
built=(); need() { (( ${built[(Ie)$1]} )) && return; case $1 in doll) node doll.js;; board) node board.js;; *) node main.js $1;; esac; built+=($1) }
views=()
for v in $want; do
  [[ $v == page ]] && continue
  if [[ $v == samples ]]; then [[ -n $QUICK ]] && continue; need board; caffeinate -i ./rest.sh; continue; fi
  (( ${ALL[(Ie)$v]} )) || { echo "No view called $v. Views: $ALL"; exit 1 }
  s=$(scene $v); need $s
  if [[ -n $QUICK ]]; then caffeinate -i ./pt sc/$s $v out/ 900 64; python3 post.py sc/$s out/ $v; echo "out/$v.jpg"; continue; fi
  case $v in doll) q=(2400 512);; dollrear) q=(2100 400);; *2) q=(2100 448);; *) q=(2400 640);; esac
  caffeinate -i ./pt sc/$s $v fin/ $q; python3 post.py sc/$s fin/ $v png; views+=($v)
done
[[ -n $QUICK ]] && exit 0
# the page takes its cameras from these two scenes
need main; need doll
(( ${#views} )) && { python3 deliver.py $views; (cd page && python3 img.py ../fin ${(j:,:)views}) }
(cd page && node lines.js && node build.js)
