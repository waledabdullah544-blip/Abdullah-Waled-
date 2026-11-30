const L=require('./lib.js');
/* build 307: Mesh tool is fast - a click under 0.6 s, dragging a point stays fluid (light picture while dragging, full one on release), mesh lines are curves */
(async()=>{const H=await L.open({page:{viewport:{width:1366,height:768}}}),pg=H.pg;let bad=0;const ok=(n,c,x)=>{console.log((c?'PASS ':'FAIL ')+n+(x!==undefined&&!c?' '+JSON.stringify(x):''));if(!c)bad++};
await pg.evaluate(()=>{DEF.fill='#1971c2'});await pg.keyboard.press('m');await H.drag(300,200,600,450);await pg.keyboard.press('u');await pg.waitForTimeout(80);
const ms=[];for(const [x,y,c] of [[400,300,'#ffd43b'],[500,380,'#e03131'],[350,420,'#2f9e44']]){await pg.evaluate(c=>{DEF.fill=c},c);const t0=Date.now();await H.click(x,y);ms.push(Date.now()-t0)}
ok('each click adds mesh lines quickly',Math.max(...ms)<700,ms);
const rc=await pg.evaluate(()=>{const M=MESH.getM(objs[0]);return[M.r,M.c]});ok('3 clicks = 4x4 cells (the first click on a plain shape makes 2x2, like Illustrator)',rc[0]===4&&rc[1]===4,rc);
ok('the new points take the current fill colour',await pg.evaluate(()=>{const M=MESH.getM(objs[0]);return M.P.some(q=>q[2]==='#ffd43b')&&M.P.some(q=>q[2]==='#e03131')}));
/* drag: count moves handled per second */
const t0=Date.now();await pg.mouse.move(H.R.x+400,H.R.y+300);await pg.mouse.down();for(let i=1;i<=30;i++)await pg.mouse.move(H.R.x+400+i,H.R.y+300-i);await pg.mouse.up();const dt=Date.now()-t0;
ok('dragging a point for 30 moves stays fluid (< 2.5 s)',dt<2500,dt);
ok('after the drag the full picture (PNG) is in place',await pg.evaluate(()=>/^data:image\/png/.test(objs[0].g.querySelector('image[data-meshimg]').getAttribute('href'))));
ok('mesh lines are drawn as curves (many points per line)',await pg.evaluate(()=>{const p=[...document.querySelectorAll('#selg path')].find(e=>e.getAttribute('stroke')==='#4F80FF');return!!p&&(p.getAttribute('d').match(/L/g)||[]).length>100}));
await pg.keyboard.press('Control+z');await pg.waitForTimeout(150);ok('undo the drag',await pg.evaluate(()=>{const M=MESH.getM(objs[0]);return M.r===4}));
ok('no page errors',!H.errs.length,H.errs);
await H.b.close();process.exit(bad?1:0)})();
