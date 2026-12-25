#!/bin/zsh
# Rebuilds drawing-set.pdf (22 sheets, 18 x 12 in) from the concept models. Needs Node and Google Chrome.
set -e; cd "$(dirname "$0")"; T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
node -e '
const fs = require("fs"), d = process.cwd() + "/"; global.window = global; global.HOUSE = require(d + "concepts.js"); require(d + "study.js"); global.PLAN = require(d + "plan.js"); for (const f of ["notes", "score", "set"]) require(d + f + ".js");
const font = `@font-face{font-family:"Hanken Grotesk";src:url("data:font/woff2;base64,${fs.readFileSync("hanken.woff2").toString("base64")}") format("woff2");font-weight:100 900}`;
fs.writeFileSync(process.argv[1] + "/book.html", SET.book(font));' "$T"
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --user-data-dir="$T/chrome" --no-pdf-header-footer --print-to-pdf="$T/set.pdf" "file://$T/book.html" 2>/dev/null
mv "$T/set.pdf" "${1:-drawing-set.pdf}"; echo "wrote ${1:-drawing-set.pdf}"
