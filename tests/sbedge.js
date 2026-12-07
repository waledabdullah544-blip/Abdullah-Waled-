const L=require('./lib.js');
/* build 309: Shape Builder + Alt over a line: the piece between two crossings turns red; Alt+click deletes just that piece (the line splits); Alt over a region shows it red */
(async()=>{const H=await L.open({page:{viewport:{width:1366,height:768}}}),pg=H.pg;let bad=0;const ok=(n,c,x)=>{console.log((c?'PASS ':'FAIL ')+n+(x!==undefined&&!c?' '+JSON.stringify(x):''));if(!c)bad++};
await pg.evaluate(()=>{['M300 200L300 500','M450 200L450 500','M250 260L520 260','M250 440L520 440'].forEach(d=>add('<path d="'+d+'" fill="none" stroke="#000" stroke-width="2"/>'));commit();sel=new Set(objs);draw()});
await pg.keyboard.press('Shift+m');await pg.waitForTimeout(100);
const W=(x,y)=>pg.evaluate(([x,y])=>({x:x*z+px,y:y*z+py}),[x,y]);
/* Alt over a region: red */
{const q=await W(375,350);await pg.keyboard.down('Alt');await pg.mouse.move(H.R.x+q.x,H.R.y+q.y);await pg.waitForTimeout(150);
ok('Alt over a region shows it in red',await pg.evaluate(()=>[...document.querySelectorAll('#peng path')].some(n=>n.getAttribute('stroke')==='#e8423c'&&!n.hasAttribute('data-sbedge'))));await pg.keyboard.up('Alt')}
/* top line, middle piece between x=300 and x=450 */
let p=await W(375,260);await pg.keyboard.down('Alt');await pg.mouse.move(H.R.x+p.x,H.R.y+p.y+1);await pg.waitForTimeout(150);
const red=await pg.evaluate(()=>{const e=[...document.querySelectorAll('#peng [data-sbedge]')].find(n=>n.getAttribute('stroke')==='#e8423c');if(!e)return null;const b=e.getBBox();return[Math.round(b.x),Math.round(b.width)]});
ok('Alt over a line: only the piece between the two crossings is red',red&&Math.abs(red[0]-300)<2&&Math.abs(red[1]-150)<3,red);
await pg.mouse.down();await pg.mouse.up();await pg.keyboard.up('Alt');await pg.waitForTimeout(200);
const r=await pg.evaluate(()=>{const o=objs.find(o=>{const b=wbox(o);return Math.abs(b.y-260)<2&&b.h<2});return o?{subs:getSP(o.g.querySelector('path')).map(s=>s.pts.map(q=>Math.round(q.x)).join('-')),n:objs.length}:null});
ok('Alt+click deletes that piece: the top line is now two pieces 250-300 and 450-520',r&&r.subs.length===2&&r.subs.includes('250-300')&&r.subs.includes('450-520'),r);
/* the cell above that piece is no longer closed: no region there; the cell under the right part still is */
ok('after the deletion the middle cell is no longer closed (it lost its top edge)',await pg.evaluate(()=>!SBX.at({x:375,y:350})));
await pg.keyboard.press('Control+z');await pg.waitForTimeout(150);
ok('undo brings the piece back',await pg.evaluate(()=>{const o=objs.find(o=>{const b=wbox(o);return Math.abs(b.y-260)<2&&b.h<2});return!!o&&getSP(o.g.querySelector('path')).length===1}));
ok('no page errors',!H.errs.length,H.errs);
await H.b.close();process.exit(bad?1:0)})();
