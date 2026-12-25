/* Resizes every room many ways and checks the model still closes */
global.window=global;const H=require(require('path').join(__dirname,'..')+'/app/model.js'),P=require(require('path').join(__dirname,'..')+'/app/plan.js');let n=0,bad=0,out=0;
for(const s of ['existing','remodel'])for(const r of H.SCHEMES[s].ROOMS){if(r.cat==='void')continue;for(const ax of ['x','y'])for(const k of [.5,.8,.93,1.08,1.25,2]){const M0=H.build(H.defaults(),s),q=M0.rooms.find(v=>v.id===r.id),P2=H.resizeRoom(H.defaults(),s,r.id,ax,(ax==='x'?q.w:q.d)*k);for(const t of ['existing','remodel']){const M=H.build(P2,t);n++;const f=H.audit(M).filter(a=>!a.ok);if(f.length){bad++;if(bad<12)console.log(s,r.id,ax,k,t,f.map(a=>a.n+' | '+a.d).join('; '))}
 if(k>=.8&&k<=1.25)for(const x of M.fixtures){if(x.k==='over')continue;const R=M.rooms.find(v=>v.id===x.room);const cx=(x.x0+x.x1)/2,cy=(x.y0+x.y1)/2;const g=M.roomAt(cx,cy);if(!g||g.id!==x.room){out++;if(out<10)console.log('  fixture out',s,r.id,ax,k,t,x.id,x.room,g&&g.id)}}
 const svg=P.plan(P.str,M,{sel:r.id}).join('');if(/NaN|undefined/.test(svg)){console.log('NaN',s,r.id)}}}}
console.log('builds',n,'failed',bad,'fixtures out',out);
// round trip
const D=H.defaults(),M=H.build(H.resizeRoom(D,'existing','living','x',192),'existing').rooms.find(r=>r.id==='living');console.log('living to 16ft ->',H.fmt(M.w));
