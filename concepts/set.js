/* The printable drawing set: plan, demolition and construction sheets for every concept, from the live model. Used by the page and by the PDF. */
(function (root) {
'use strict';
const H = root.HOUSE, esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const MODELS = {}, model = k => MODELS[k] || (MODELS[k] = H.build(H.defaults(), k));
const title = k => k === 'existing' ? 'Existing house' : `Concept ${k}, ${NOTES[k].name.replace(/^./, c => c.toLowerCase())}`;
function drawing(k, mode, o) {
  const st = STUDY[k], base = Object.assign({ furn: 1, fixt: 1, doors: 1, dims: 1, labels: 1 }, o);
  if (mode === 'demo') return PLAN.sheet(model('existing'), Object.assign(base, { furn: 0, diff: Object.assign({ mode: 'demo' }, st), title: `${title(k)}. Demolition plan`, legend: [['#9b9b96', 'Existing, stays'], ['#c8201a', 'Removed']] }));
  if (mode === 'build') return PLAN.sheet(model(k), Object.assign(base, { furn: 0, diff: Object.assign({ mode: 'build' }, st), title: `${title(k)}. Construction plan`, legend: [['#9b9b96', 'Existing, stays'], ['#1f5f94', 'New']] }));
  return PLAN.sheet(model(k), Object.assign(base, { title: `${title(k)}${k === 'existing' ? '' : '. Proposed plan'}` }));
}
const li = a => '<ul>' + a.map(q => `<li>${esc(q)}</li>`).join('') + '</ul>', ft = v => Math.round(v), cm = v => Math.round(v).toLocaleString('en-US');
function facts(k) { const s = STUDY[k], e = STUDY.existing, R = [['Living area', q => q.gross.toLocaleString('en-US') + ' sq ft'], ['Largest open space', q => q.open.area.toLocaleString('en-US') + ' sq ft'], ['Shared floor with good daylight', q => q.light.shared + '%'], ['Garage to refrigerator', q => q.routes.grocery.len + ' ft'], ['Front door to kitchen sink', q => q.routes.arrive.len + ' ft'], ['Longest sightline', q => ft(q.axis.len) + ' ft'], ['Enclosed hallway', q => q.hall + ' sq ft'], ['Cabinets, shelves and rods', q => q.storage + ' ft']]; return `<table><tr><th></th><th>${k === 'existing' ? 'Today' : k}</th>${k === 'existing' ? '' : '<th>Today</th>'}</tr>${R.map(([n, f]) => `<tr><td>${n}</td><td>${f(s)}</td>${k === 'existing' ? '' : `<td>${f(e)}</td>`}</tr>`).join('')}</table>`; }
function rooms(k) { return `<table><tr><th>Room</th><th>Size</th><th>Area</th></tr>${model(k).rooms.filter(r => r.cat !== 'void').map(r => `<tr><td>${esc(r.n)}</td><td>${H.fmt(r.w)} × ${H.fmt(r.d)}</td><td>${Math.round(r.area)} sq ft</td></tr>`).join('')}</table>`; }
/* four small plans: what is seen from the door and from the sink, walking routes, daylight */
function studies(k) {
  const st = STUDY[k], M = model(k), B = M.bounds, vb = `${B.x0 - 30} ${B.y0 - 14} ${B.x1 - B.x0 + 60} ${B.y1 - B.y0 + 28}`, e = STUDY.existing, was = v => k === 'existing' ? '' : ` Today ${v}.`;
  const one = (o, h1, p) => `<figure><svg viewBox="${vb}" font-family="Hanken Grotesk, Helvetica, Arial, sans-serif">${PLAN.plan(PLAN.str, M, Object.assign({ furn: 1, fixt: 1, doors: 1, dims: 0, labels: 0, noPark: 1, k: .62, labelSize: 21 }, o)).join('')}</svg><figcaption><b>${h1}</b> ${p}</figcaption></figure>`;
  return `<section class="four"><header><h1>${k === 'existing' ? 'Existing house' : k}: sightlines, circulation and daylight</h1></header><div>`
    + one({ iso: st.arrive }, `${cm(st.arrive.area)} sq ft in view from the front door.`, `Longest line ${ft(st.arrive.len)} ft.${was(ft(e.arrive.area) + ' sq ft')}`)
    + one({ iso: st.cook }, `${cm(st.cook.area)} sq ft in view from the kitchen sink.`, `Longest line ${ft(st.cook.len)} ft.${was(ft(e.cook.area) + ' sq ft')}`)
    + one({ routes: ROUTES.map(([id, n, , f]) => st.routes[id] && Object.assign({}, st.routes[id], { n, f, dash: id === 'laundry' || id === 'garden' })).filter(Boolean) }, `Groceries walk ${st.routes.grocery.len} ft.`, `Narrowest point ${st.routes.grocery.min} in.${was(e.routes.grocery.len + ' ft')}`)
    + one({ lum: st.lum }, `${st.light.shared}% of shared floor is well lit.`, `Stronger yellow is brighter.${was(e.light.shared + '%')}`) + '</div></section>';
}
function book(font) {
  const page = (k, mode, side) => `<section><div class="d">${drawing(k, mode, mode === 'build' ? { tags: NOTES[k].struct } : {})}</div><aside>${side}</aside></section>`, out = [];
  root.CONCEPTS.forEach(k => { const n = NOTES[k], s = STUDY[k];
    out.push(page(k, 'plan', `<h1>${esc(title(k))}</h1><p class="l">${esc(n.line)}</p><p>${esc(n.idea)}</p>${rooms(k)}<p class="s">Finish to finish. Areas are between stud faces.</p>`));
    if (k !== 'existing') { out.push(page(k, 'demo', `<h1>${k}: what comes out</h1><p class="l">${s.demoFt} ft of wall removed.</p><h2>What changes</h2>${li(n.moves)}<h2>Advantages</h2>${li(n.pros)}<h2>Disadvantages</h2>${li(n.cons)}${facts(k)}`));
      out.push(page(k, 'build', `<h1>${k}: what goes in</h1><p class="l">${s.addFt} ft of new wall. Numbered tags need structural investigation.</p><ol>${n.struct.map(q => `<li><b>${esc(q.h)}.</b> ${esc(q.d)}</li>`).join('')}</ol><h2>Plumbing and gas</h2>${li(n.plumb)}<h2>Not settled by the drawings</h2>${li(COMMON)}`)); }
    out.push(studies(k)); });
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Renovation concepts, drawing set</title><style>${font || ''}@page{size:18in 12in;margin:0}*{box-sizing:border-box}body{margin:0;font:400 13.5px/1.45 "Hanken Grotesk",Helvetica,Arial,sans-serif;color:#111;-webkit-print-color-adjust:exact;print-color-adjust:exact}section{width:18in;height:12in;display:flex;page-break-after:always;overflow:hidden}section:last-child{page-break-after:auto}.d{flex:none;width:10.9in;display:grid;place-items:center}.d svg{display:block;max-height:12in;height:auto}aside{flex:1;padding:.7in .6in .4in .35in}h1{font-size:28px;line-height:1.1;letter-spacing:-.02em;margin:0 0 8px}h2{font-size:15.5px;margin:16px 0 4px}.l{font-size:16px;margin:0 0 12px}.s{color:#5a5a56;margin-top:8px}p{margin:0 0 10px}ul,ol{margin:0;padding-left:18px}li{margin:4px 0}table{border-collapse:collapse;width:100%;margin-top:14px}th{text-align:left;color:#5a5a56;font-weight:600;border-bottom:1.5px solid #111}td,th{padding:3.4px 12px 3.4px 0}td{border-bottom:1px solid #d3d3ce;font-variant-numeric:tabular-nums}td+td,th+th{text-align:right;padding-right:0}.four{display:block;padding:.6in .7in 0}.four>div{display:grid;grid-template-columns:1fr 1fr;gap:.2in .4in;margin-top:.2in}.four figure{margin:0;display:flex;gap:.25in}.four svg{display:block;height:5.05in;width:4.86in;flex:none}figcaption{padding-top:.35in;font-size:15px}figcaption b{display:block;font-size:19px;line-height:1.2;margin-bottom:6px}</style></head><body>${out.join('')}</body></html>`;
}
root.SET = { model, title, drawing, book };
})(window);
