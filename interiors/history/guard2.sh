#!/bin/zsh
# pause this job's own renderer when the Mac is on battery below 40 %, resume on power
held=0
until grep -q "^everything rendered" fin/log.txt; do
  s=$(pmset -g batt); pct=$(print -r -- "$s" | grep -oE '[0-9]+%' | head -1 | tr -d '%'); ids=($(pgrep -f "^\./pt sc/(main|entry|doll|board) "))
  if [[ "$s" == *"Battery Power"* ]] && (( ${pct:-100} < 40 )); then (( ${#ids} )) && kill -STOP $ids; (( held )) || echo "PAUSED on battery at ${pct}%" >> fin/log.txt; held=1
  elif (( held )); then (( ${#ids} )) && kill -CONT $ids; echo "RESUMED on power" >> fin/log.txt; held=0; fi
  sleep 10
done
