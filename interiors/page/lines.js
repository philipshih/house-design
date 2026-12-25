const B = require('./build.js'), fs = require('fs'), o = {}; for (const n in B.cams) if (!/^doll/.test(n)) o[n] = B.outline(n); fs.writeFileSync('../out/outline.json', JSON.stringify(o));
