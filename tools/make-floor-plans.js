/* Writes floor-plan-existing.svg and floor-plan-remodel.svg from the measured model. Run: node tools/make-floor-plans.js */
const path = require('path'), fs = require('fs'), root = path.join(__dirname, '..'); global.window = global;
const H = require(root + '/app/model.js'), P = require(root + '/app/plan.js');
for (const s of ['existing', 'remodel']) fs.writeFileSync(`${root}/floor-plan-${s}.svg`, P.sheet(H.build(H.defaults(), s), { marks: 1 }));
