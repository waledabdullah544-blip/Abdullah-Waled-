const L=require('./lib.js');
/* build 308: collapsed dock icons drag like Illustrator - reorder in the strip, pull out to float, drop back into the strip and it stays collapsed; a click still opens the panel */
(async()=>{const H=await L.open({page:{viewport:{width:1366,height:768}}}),pg=H.pg;let bad=0;const ok=(n,c,x)=>{console.log((c?'PASS ':'FAIL ')+n+(x!==undefined&&!c?' '+JSON.stringify(x):''));if(!c)bad++};
await pg.evaluate(()=>{DK.open('color');DK.open('layers');DK.open('props')});await pg.waitForTimeout(150);
await pg.click('#dkR .dkcb');await pg.waitForTimeout(200);
const order=()=>pg.evaluate(()=>[...document.querySelectorAll('#dkR .dki')].map(i=>i.dataset.p));
const ic=p=>pg.evaluate(p=>{const r=document.querySelector('#dkR .dki[data-p="'+p+'"]').getBoundingClientRect();return{x:r.left+r.width/2,y:r.top+r.height/2,h:r.height}},p);
const drag=async(a,b)=>{await pg.mouse.move(a.x,a.y);await pg.mouse.down();await pg.mouse.move(a.x+2,a.y+6,{steps:2});await pg.mouse.move(b.x,b.y,{steps:14});await pg.waitForTimeout(60);await pg.mouse.up();await pg.waitForTimeout(150)};
const o0=await order();ok('dock collapsed to icons',o0.length>=3&&await pg.evaluate(()=>DK.dc.R),o0);
/* move the last icon to the top */
const last=o0[o0.length-1],first=await ic(o0[0]),lp=await ic(last);await drag(lp,{x:first.x,y:first.y-first.h*.4});
const o1=await order();ok('dragging an icon up reorders the strip',o1[0]===last,{o0,o1});
ok('the dock stays collapsed',await pg.evaluate(()=>DK.dc.R));
/* pull one out to float */
const m=o1[1],mp=await ic(m);await drag(mp,{x:600,y:300});
ok('pulled out of the strip it floats as a panel',await pg.evaluate(m=>DK.f.some(g=>g.t.includes(m)),m)&&!(await order()).includes(m));
/* drag the floating panel back by its tab onto the strip */
const tab=await pg.evaluate(m=>{const g=DK.f.find(g=>g.t.includes(m)),r=g.el.querySelector('.dkt').getBoundingClientRect();return{x:r.left+30,y:r.top+r.height/2}},m);
const tgt=await ic((await order())[0]);await drag(tab,{x:tgt.x,y:tgt.y+tgt.h*.6});
const o3=await order();ok('dropped on the strip it becomes an icon again and the dock stays collapsed',o3.includes(m)&&await pg.evaluate(()=>DK.dc.R),o3);
/* a plain click opens the panel as a flyout */
const c=await ic(o3[0]);await pg.mouse.click(c.x,c.y);await pg.waitForTimeout(200);
ok('a click on an icon still opens its panel',await pg.evaluate(()=>DK.flyId&&!!DK.flyId()));
ok('no page errors',!H.errs.length,H.errs);
await H.b.close();process.exit(bad?1:0)})();
