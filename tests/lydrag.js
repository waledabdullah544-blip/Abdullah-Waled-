const L=require('./lib.js');
/* build 297: dragging in the Layers panel - the canvas stacking always follows the panel (it used to keep the old order) */
(async()=>{const H=await L.open({page:{viewport:{width:1366,height:900}}}),pg=H.pg;const M=pg.mouse;let bad=0;const ok=(n,c,x)=>{console.log((c?'PASS ':'FAIL ')+n+(x!==undefined&&!c?' '+JSON.stringify(x):''));if(!c)bad++};
await pg.evaluate(()=>{DK.open('layers')});await pg.waitForTimeout(150);
await pg.evaluate(()=>{const a=add('<rect x="100" y="100" width="80" height="80" fill="#c33"/>');a.nm='A';const b=add('<rect x="140" y="140" width="80" height="80" fill="#3c3"/>');b.nm='B';commit();lyNewLayer();const c=add('<rect x="180" y="180" width="80" height="80" fill="#33c"/>');c.nm='C';const d=add('<rect x="200" y="100" width="80" height="80" fill="#cc3"/>');d.nm='D';commit();draw();lyRefresh()});await pg.waitForTimeout(150);
const rows=()=>pg.evaluate(()=>[...document.querySelectorAll('#lyl .lyr')].map(r=>{const b=r.getBoundingClientRect();return{k:r.dataset.k,id:r.dataset.id,y:Math.round(b.top+b.height/2),h:b.height,x:Math.round(b.left+90)}}));
const state=()=>pg.evaluate(()=>({objs:objs.map(o=>o.nm+':L'+o.ly).join(' '),dom:[...layer.children].map(g=>(g.__o&&g.__o.nm)||'?').join(''),layers:LAYERS.map(l=>l.id).join(',')}));
const drag=async(a,b,dy)=>{await M.move(a.x,a.y);await M.down();await M.move(a.x,a.y+8,{steps:3});await M.move(b.x,b.y+(dy||0),{steps:12});await M.up();await pg.waitForTimeout(200)};
let R=await rows();await drag(R.find(r=>r.k==='L'&&r.id==='1'),R.find(r=>r.k==='L'&&r.id==='2'),-R[0].h*.4);let s=await state();
ok('dragging Layer 1 above Layer 2 puts its artwork on top on the canvas',s.layers==='2,1'&&s.dom==='CDAB',s);
R=await rows();await drag(R.find(r=>r.k==='O'&&r.id==='4'),R.find(r=>r.k==='O'&&r.id==='1'),-R[0].h*.4);s=await state();
ok('dragging object D above A moves it into Layer 1, right above A, and the canvas follows',s.objs==='C:L2 A:L1 D:L1 B:L1'&&s.dom==='CADB',s);
R=await rows();await drag(R.find(r=>r.k==='O'&&r.id==='1'),R.find(r=>r.k==='L'&&r.id==='2'));s=await state();
ok('dropping object A on the Layer 2 row moves it into Layer 2 (on top of that layer)',/A:L2/.test(s.objs)&&s.dom.indexOf('A')<s.dom.indexOf('D'),s);
await pg.keyboard.press('Control+z');await pg.waitForTimeout(150);s=await state();ok('undo restores the previous order on the canvas too',s.objs==='C:L2 A:L1 D:L1 B:L1'&&s.dom==='CADB',s);
console.log('errs',H.errs);console.log(bad?'FAILED '+bad:'ALL OK');await H.b.close()})();
