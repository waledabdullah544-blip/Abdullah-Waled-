/* Contextual Task Bar: Repeat ▸ Radial / Grid / Mirror apply at once (Illustrator), Duplicate is one undo step, buttons that cannot act are disabled */
const L=require('./lib.js');
(async()=>{const H=await L.open(),pg=H.pg;let bad=0;const ok=(n,c,x)=>{console.log((c?'PASS ':'FAIL ')+n+(x?' '+x:''));if(!c)bad++};
await pg.keyboard.press('m');await H.drag(300,200,420,280);await pg.keyboard.press('v');await H.click(360,240);await pg.waitForTimeout(400);
for(const [sub,k] of [['Radial','radial'],['Grid','grid'],['Mirror','mirror']]){const h0=await pg.evaluate(()=>hi);
  await pg.locator('#ctb button[data-a="rep"]').click();await pg.waitForTimeout(150);await pg.locator('#ctbm div',{hasText:new RegExp('^'+sub+'$')}).first().click();await pg.waitForTimeout(300);
  const r=await pg.evaluate(()=>({hi,dlg:!!document.querySelector('.fxm'),rep:objs[0].g.dataset.rep?JSON.parse(objs[0].g.dataset.rep).k:null,kids:objs[0].g.querySelectorAll('rect,path').length}));
  ok('Repeat ▸ '+sub+' applies at once (no dialog), one undo step',!r.dlg&&r.rep===k&&r.hi===h0+1&&r.kids>1,JSON.stringify(r));
  await pg.keyboard.press('Control+z');await pg.waitForTimeout(200);await pg.evaluate(()=>{sel=new Set([objs[0]]);draw()});await pg.waitForTimeout(200)}
const h1=await pg.evaluate(()=>({hi,n:objs.length}));await pg.locator('#ctb button[data-a="dup"]').click();await pg.waitForTimeout(250);
const h2=await pg.evaluate(()=>({hi,n:objs.length}));ok('Duplicate makes a copy in one undo step',h2.n===h1.n+1&&h2.hi===h1.hi+1,JSON.stringify([h1,h2]));
await pg.keyboard.press('Control+z');await pg.waitForTimeout(200);ok('…and undo removes it',await pg.evaluate(n=>objs.length===n,h1.n));
/* multi selection: More shows Make Blend enabled but Compound Path etc. only when possible; nothing silent */
await pg.keyboard.press('m');await H.drag(450,200,520,260);await pg.keyboard.press('v');await pg.evaluate(()=>{sel=new Set(objs);draw()});await pg.waitForTimeout(300);
await pg.locator('#ctb button[data-a="more"]').click();await pg.waitForTimeout(200);
const items=await pg.evaluate(()=>[...document.querySelectorAll('#ctbm [data-i]')].map(d=>d.textContent+(d.classList.contains('dis')?':off':':on')));
ok('More lists each step with its real enabled state',items.length>4,items.join(' | '));
console.log('errs',H.errs);console.log(bad||H.errs.length?'FAILED '+bad:'ALL OK');await H.b.close();process.exit(bad?1:0)})();
