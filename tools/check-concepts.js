/* Audits concepts A to E: walls, rooms, fixtures and furniture */
const H=require(require('path').join(__dirname,'..')+'/concepts/concepts.js');const P=H.defaults();
for(const k of (process.argv[2]||'A,B,C,D,E').split(',')){const M=H.build(P,k);const a=H.audit(M),x=H.areas(M);console.log('\n'+k,M.walls.length,'walls',M.openings.length,'openings',M.rooms.length,'rooms  floor',x.floor.toFixed(0),'gross living',x.living.toFixed(0));a.filter(q=>!q.ok).forEach(q=>console.log('  FAIL',q.n,q.d));
 // fixtures inside rooms and not in walls
 M.fixtures.forEach(f=>{const r=M.rooms.find(r=>r.id===f.room);if(!r){console.log('  no room',f.id,f.room);return;}M.solids.forEach(s=>{const w=Math.min(s.x1,f.x1)-Math.max(s.x0,f.x0),h=Math.min(s.y1,f.y1)-Math.max(s.y0,f.y0);if(w>.6&&h>.6&&f.k!=='sky')console.log('  wall hit',f.id,f.n,s.w.id,w.toFixed(1),h.toFixed(1));});});
 M.furn.forEach(f=>{if(!M.rooms.some(r=>r.id===f.room))console.log('  furn no room',f.k,f.room);});}
