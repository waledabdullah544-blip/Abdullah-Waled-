const L=require('./lib.js');
/* build 308: Appearance menu like Illustrator - New Art Has Basic Appearance, Hide Thumbnail, Show All Hidden Attributes, Redefine Graphic Style */
(async()=>{const H=await L.open({page:{viewport:{width:1366,height:900}}}),pg=H.pg;let bad=0;const ok=(n,c,x)=>{console.log((c?'PASS ':'FAIL ')+n+(x!==undefined&&!c?' '+JSON.stringify(x):''));if(!c)bad++};
const menu=()=>pg.evaluate(()=>DK.P.appearance.menu?DK.P.appearance.menu():(DK.P.appearance.o&&DK.P.appearance.o.menu())).catch(()=>null);
const run=t=>pg.evaluate(t=>{const P=DK.P.appearance;const M=(P.menu||P.o.menu)();const it=M.find(i=>i&&i.t===t);it.f()},t);
await pg.evaluate(()=>DK.open('appearance'));await pg.waitForTimeout(150);
const has=await pg.evaluate(()=>{const P=DK.P.appearance;const M=(P.menu||(P.o&&P.o.menu)||(()=>[]))();return M.map(i=>i&&i.t).filter(Boolean)});
ok('menu has the Illustrator items',['New Art Has Basic Appearance','Hide Thumbnail','Redefine Graphic Style','Show All Hidden Attributes'].every(t=>has.includes(t)),has);
/* object with an extra fill */
await pg.keyboard.press('m');await H.drag(200,200,320,300);await pg.keyboard.press('v');await pg.click('#app button[title="Add New Fill"]');await pg.waitForTimeout(150);
/* basic appearance on (default): a new rectangle has no extra fill */
await pg.keyboard.press('m');await H.drag(400,200,500,300);await pg.waitForTimeout(150);
ok('New Art Has Basic Appearance (on): new art is plain',await pg.evaluate(()=>!(APX.base(objs[1])&&APX.base(objs[1]).getAttribute('data-aps'))));
await pg.keyboard.press('v');await H.click(260,250);await pg.waitForTimeout(100);await run('New Art Has Basic Appearance');
await pg.keyboard.press('m');await H.drag(550,200,650,300);await pg.waitForTimeout(150);
ok('off: new art takes the appearance of the last selected object',await pg.evaluate(()=>{const b2=APX.base(objs[2]),a=b2&&b2.getAttribute('data-aps');return!!a&&APX.get(objs[2]).some(x=>x&&typeof x==='object'&&x.k==='f')}));
await run('New Art Has Basic Appearance');
/* hide thumbnail */
await run('Hide Thumbnail');ok('Hide Thumbnail hides the top row',await pg.evaluate(()=>getComputedStyle(document.querySelector('#app .aph')).display==='none'));await run('Hide Thumbnail');
/* show all hidden attributes */
await pg.keyboard.press('v');await H.click(260,250);await pg.waitForTimeout(100);
await pg.evaluate(()=>{const o=objs[0],L=APX.get(o);L.find(x=>x&&typeof x==='object').vis=false;APX.set(o,L);APX.render(o);draw()});
await run('Show All Hidden Attributes');await pg.waitForTimeout(100);
ok('Show All Hidden Attributes shows the hidden fill again',await pg.evaluate(()=>APX.get(objs[0]).find(x=>x&&typeof x==='object').vis!==false));
/* redefine graphic style */
await pg.evaluate(()=>{sel=new Set([objs[0],objs[1]]);GSTY.apply(4);});await pg.waitForTimeout(100);
await pg.evaluate(()=>{sel=new Set([objs[0]]);fillables(objs[0])[0].setAttribute('fill','#e03131');draw()});
await run('Redefine Graphic Style');await pg.waitForTimeout(150);
ok('Redefine Graphic Style: the style and every object using it take the new look',await pg.evaluate(()=>GSTY.list()[4].a.fill==='#e03131'&&fillables(objs[1])[0].getAttribute('fill')==='#e03131'));
ok('no page errors',!H.errs.length,H.errs);
await H.b.close();process.exit(bad?1:0)})();
