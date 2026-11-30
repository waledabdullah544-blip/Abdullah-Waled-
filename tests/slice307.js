const L=require('./lib.js');
/* build 307: Slice like Illustrator - auto slices fill the rest of the artboard, all slices numbered, a slice is called Slice and does not change the Fill/Stroke swatches */
(async()=>{const H=await L.open({page:{viewport:{width:1366,height:768}}}),pg=H.pg;let bad=0;const ok=(n,c,x)=>{console.log((c?'PASS ':'FAIL ')+n+(x!==undefined&&!c?' '+JSON.stringify(x):''));if(!c)bad++};
const sw0=await pg.evaluate(()=>[DEF.fill,DEF.stroke]);
await pg.evaluate(()=>setTool('slc'));await H.drag(350,250,600,450);await pg.waitForTimeout(200);
const r=await pg.evaluate(()=>({n:objs.length,ctl:document.getElementById('ctl').textContent,lbl:[...document.querySelectorAll('.slbl text')].map(t=>t.textContent),red:document.querySelectorAll('.slbl rect[fill="#e8423c"]').length,grey:document.querySelectorAll('.slbl rect[stroke="#9a9a9a"]').length,sw:[DEF.fill,DEF.stroke],fq:getComputedStyle(document.getElementById('fqs')).borderColor}));
ok('one slice object',r.n===1,r);ok('control bar says Slice',r.ctl==='Slice',r.ctl);
ok('auto slices divide the rest of the artboard (4 around one slice)',r.grey===4,r);
ok('all slices numbered 01..05, the user slice is red',r.lbl.join()==='01,02,03,04,05'&&r.red===1,r);
ok('the Fill / Stroke swatches are not changed by the slice',r.sw[0]===sw0[0]&&r.sw[1]===sw0[1],{r:r.sw,sw0});
/* Slice Selection moves it, auto slices follow */
await pg.evaluate(()=>setTool('slcs'));const b=await pg.evaluate(()=>{const q=wbox(objs[0]);return{x:(q.x+q.w/2)*z+px,y:(q.y+q.h/2)*z+py,x0:q.x}});
await H.drag(b.x,b.y,b.x+60,b.y+30);await pg.waitForTimeout(150);
ok('Slice Selection moves the slice',await pg.evaluate(x0=>Math.abs(wbox(objs[0]).x-x0-60/z)<2,b.x0));
ok('a second slice: auto slices are rebuilt around both',await pg.evaluate(()=>{setTool('slc');return true})&&(await(async()=>{await H.drag(150,120,250,200);await pg.waitForTimeout(150);return pg.evaluate(()=>objs.length===2&&document.querySelectorAll('.slbl rect[stroke="#9a9a9a"]').length>4)})()));
ok('export SVG has no slice',await pg.evaluate(()=>!/data-slice/.test(fileSVGString())));
ok('no page errors',!H.errs.length,H.errs);
await H.b.close();process.exit(bad?1:0)})();
