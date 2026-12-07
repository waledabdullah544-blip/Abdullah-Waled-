const L=require('./lib.js');
/* build 307: toolbar like Illustrator 2025 - headings, "…" All Tools drawer, drag to add / reorder / remove; menus one column */
(async()=>{const H=await L.open({page:{viewport:{width:1366,height:768}}}),pg=H.pg;let bad=0;const ok=(n,c,x)=>{console.log((c?'PASS ':'FAIL ')+n+(x!==undefined&&!c?' '+JSON.stringify(x):''));if(!c)bad++};
const heads=await pg.evaluate(()=>[...document.querySelectorAll('nav .sec.tb7')].filter(s=>s.style.display!=='none').map(s=>s.querySelector('.tbh').textContent));
ok('headings Select / Shapes / Draw / Type / Modify / Navigation / Color',heads.join()==='Select,Shapes,Draw,Type,Modify,Navigation,Color',heads);
const vis=await pg.evaluate(()=>['v','a','m','p','cu','br','t','ro','sbd','bl','h','z','abt','gr','ey'].filter(t=>{const b=document.querySelector('nav [data-t="'+t+'"]');return b&&b.offsetWidth>0}));
ok('the default toolbar is Illustrator\'s short set',vis.length===15,vis);
ok('the other tools are not in the bar but in All Tools (…)',await pg.evaluate(()=>['syn','mesh','wt','gr_col'].every(t=>{const b=document.querySelector('nav [data-t="'+t+'"]');return!b||b.offsetWidth===0})));
await pg.click('#tbmore');ok('All Tools lists them (not dimmed)',await pg.evaluate(()=>['syn','mesh','wt'].every(t=>{const r=document.querySelector('#tbdrawer .tdi[data-t="'+t+'"]');return r&&!r.classList.contains('in')})));
await pg.evaluate(()=>{const b=document.querySelector('#tbdrawer .tdm');b.click()});await pg.evaluate(()=>document.querySelector('#tbdrawer .tdmenu [data-a="adv"]').click());await pg.waitForTimeout(100);
ok('Advanced shows every tool',await pg.evaluate(()=>['syn','mesh','wt','bl'].every(t=>{const b=document.querySelector('nav [data-t="'+t+'"]');return b&&b.offsetWidth>0})));
await pg.evaluate(()=>{document.querySelector('#tbdrawer .tdm').click();document.querySelector('#tbdrawer .tdmenu [data-a="reset"]').click()});await pg.waitForTimeout(100);await pg.click('#tbmore');await pg.waitForTimeout(80);
/* a tool still works with one click */
await pg.click('nav [data-t="h"]');ok('click picks a tool',await pg.evaluate(()=>tool==='h'));
/* open All Tools */
await pg.click('#tbmore');ok('All Tools shows tool names and shortcuts',await (async()=>{await pg.click('#tbmore');const t=await pg.evaluate(()=>document.querySelector('#tbdrawer .tdi[data-t="p"]').textContent);await pg.click('#tbmore');console.log('drawer row:',JSON.stringify(t));return /Pen Tool/.test(t)&&/P$/.test(t)})());
ok('… opens All Tools',await pg.evaluate(()=>getComputedStyle(document.getElementById('tbdrawer')).display==='flex'));
const pcIn=await pg.evaluate(()=>document.querySelector('#tbdrawer .tdi[data-t="pc"]').classList.contains('in'));
ok('Pencil (inside a flyout) shows as already in the toolbar',pcIn);
/* drag Blob Brush? it is in a flyout too. Hide the Pen group first by dragging it out */
const bx=async s=>pg.evaluate(s=>{const q=document.querySelector(s);q.scrollIntoView({block:'center'});const r=q.getBoundingClientRect();return{x:r.left+r.width/2,y:r.top+r.height/2}},s);
const drag=async(a,b)=>{await pg.mouse.move(a.x,a.y);await pg.mouse.down();await pg.mouse.move(a.x+8,a.y+3,{steps:3});await pg.mouse.move(b.x,b.y,{steps:12});await pg.mouse.up();await pg.waitForTimeout(80)};
let a=await bx('nav [data-tk="cuBtn"]');await drag(a,{x:700,y:400});
ok('dragging a tool out removes it from the toolbar',await pg.evaluate(()=>document.querySelector('nav [data-tk="cuBtn"]').style.display==='none'));
ok('…and it is no longer dimmed in All Tools',await pg.evaluate(()=>!document.querySelector('#tbdrawer .tdi[data-t="cu"]').classList.contains('in')));
/* drag Curvature back from the drawer, before the Pen */
a=await bx('#tbdrawer .tdi[data-t="cu"]');let b=await bx('nav [data-tk="penBtn"]');await drag(a,{x:b.x-10,y:b.y});
const ord=await pg.evaluate(()=>[...document.querySelector('nav .sec.tb7[data-cat="Draw"]').querySelectorAll('[data-tk]')].filter(e=>e.style.display!=='none').map(e=>e.dataset.tk));
ok('drag from All Tools puts the tool where it was dropped',ord[0]==='cuBtn'&&ord[1]==='penBtn',ord);
/* a tool inside a group that is in the toolbar is dimmed (Illustrator); remove the Line group, then drag only the Spiral in */
ok('Star is dimmed (its group is in the toolbar)',await pg.evaluate(()=>document.querySelector('#tbdrawer .tdi[data-t="sr"]').classList.contains('in')));
a=await bx('nav [data-tk="ln"]');await drag(a,{x:700,y:400});
a=await bx('#tbdrawer .tdi[data-t="spi"]');b=await bx('nav [data-tk="shapeBtn"]');await drag(a,{x:b.x+20,y:b.y});
ok('a tool from a flyout becomes its own button',await pg.evaluate(()=>{const s=document.querySelector('nav .tbsolo[data-t="spi"]');return!!s&&s.closest('.sec').dataset.cat==='Shapes'&&document.querySelector('#fly5 button[data-t="spi"]').style.display==='none'}));
await pg.click('#tbmore');await pg.waitForTimeout(50);
await pg.click('nav .tbsolo[data-t="spi"]');ok('the new button picks its tool',await pg.evaluate(()=>tool==='spi'));
/* reorder inside the toolbar (only while editing) */
await pg.click('#tbmore');a=await bx('nav [data-tk="z"]');b=await bx('nav [data-tk="h"]');await drag(a,{x:b.x-12,y:b.y});
const nv=await pg.evaluate(()=>[...document.querySelector('nav .sec.tb7[data-cat="Navigation"]').querySelectorAll('[data-tk]')].filter(e=>e.style.display!=='none').map(e=>e.dataset.tk));
ok('drag inside the toolbar reorders',nv[0]==='z'&&nv[1]==='h',nv);
ok('a drag does not pick the tool by mistake',await pg.evaluate(()=>tool==='spi'));
await pg.keyboard.press('Escape');
/* persists after reload */
await pg.reload();await pg.waitForTimeout(800);
ok('layout is kept after reload',await pg.evaluate(()=>!!document.querySelector('nav .tbsolo[data-t="spi"]')&&document.querySelector('nav .sec.tb7[data-cat="Navigation"] [data-tk]').dataset.tk==='z'));
/* reset */
await pg.click('#tbmore');await pg.click('#tbdrawer .tdm');await pg.click('#tbdrawer .tdmenu [data-a="reset"]');
ok('Reset brings the default toolbar back',await pg.evaluate(()=>!document.querySelector('nav .tbsolo')&&document.querySelector('nav [data-tk="cuBtn"]').style.display===''&&document.querySelector('#fly5 button[data-t="spi"]').style.display===''&&document.querySelector('nav [data-tk="ln"]').style.display===''));
await pg.click('#tbdrawer .tdx');
/* long-press flyout still works */
b=await bx('#shapeBtn');await pg.mouse.move(b.x,b.y);await pg.mouse.down();await pg.waitForTimeout(600);await pg.mouse.up();
ok('long-press still opens a flyout',await pg.evaluate(()=>getComputedStyle(document.getElementById('fly')).display!=='none'));await pg.keyboard.press('Escape');await pg.mouse.click(700,400);
/* menus are one column, like Illustrator */
await pg.setViewportSize({width:1366,height:560});
for(const m of ['Object','Window','Effect']){await pg.click('#mb'+m);await pg.waitForTimeout(120);
  const r=await pg.evaluate(()=>{const d=[...document.querySelectorAll('.mdd:not(.msub)')].find(x=>getComputedStyle(x).display!=='none'&&x.offsetHeight);if(!d)return null;const R=d.getBoundingClientRect();return{two:d.classList.contains('mcol2'),cc:getComputedStyle(d).columnCount,bottom:R.bottom,h:innerHeight}});
  ok(m+' menu: one column and inside the window',r&&!r.two&&(r.cc==='auto'||r.cc==='1')&&r.bottom<=r.h,r);await pg.keyboard.press('Escape');await pg.waitForTimeout(60)}
ok('no page errors',!H.errs.length,H.errs);
await H.b.close();process.exit(bad?1:0)})();
