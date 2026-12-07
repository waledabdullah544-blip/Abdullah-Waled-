const L=require('./lib.js');
/* build 309: right-click menu sections work - the submenu stays while the pointer travels to it (menu aim) and is never clipped by a scrolling menu */
(async()=>{const H=await L.open({page:{viewport:{width:1366,height:768}}}),pg=H.pg;let bad=0;const ok=(n,c,x)=>{console.log((c?'PASS ':'FAIL ')+n+(x!==undefined&&!c?' '+JSON.stringify(x):''));if(!c)bad++};
await pg.keyboard.press('m');await H.drag(300,200,450,320);await H.drag(380,260,520,380);await pg.keyboard.press('v');await pg.waitForTimeout(80);
const ctx=async(x,y)=>{await pg.mouse.click(H.R.x+x,H.R.y+y,{button:'right'});await pg.waitForTimeout(200)};
const subClick=async(parent,item)=>{const b=await pg.evaluate(p=>{const b=[...document.querySelectorAll('.cxm .mi.has>button')].find(b=>b.offsetWidth&&b.textContent.trim().startsWith(p));const r=b.getBoundingClientRect();return{x:r.left+r.width/2,y:r.top+r.height/2}},parent);
  await pg.mouse.move(b.x,b.y,{steps:3});await pg.waitForTimeout(250);
  const it=await pg.evaluate(t=>{const s=[...document.querySelectorAll('.msub')].filter(d=>d.offsetWidth&&getComputedStyle(d).display!=='none').pop();const b=s&&[...s.querySelectorAll('button')].find(b=>b.textContent.trim().startsWith(t));if(!b)return null;const r=b.getBoundingClientRect();return{x:r.left+r.width/2,y:r.top+r.height/2}},item);
  if(!it)return false;await pg.mouse.move(it.x,it.y,{steps:10});await pg.waitForTimeout(120);const under=await pg.evaluate(([x,y])=>{const e=document.elementFromPoint(x,y);return!!(e&&e.closest('.msub'))},[it.x,it.y]);await pg.mouse.click(it.x,it.y);await pg.waitForTimeout(250);return under};
await ctx(450,330);ok('Arrange ▸ Send to Back (diagonal move across other rows)',await subClick('Arrange','Send to Back')&&await pg.evaluate(()=>objs.indexOf([...sel][0])===0));
await ctx(450,330);ok('Lock ▸ Selection - near the bottom of a long menu, not clipped',await subClick('Lock','Selection')&&await pg.evaluate(()=>objs.some(o=>o.g.dataset.lock)));
await pg.keyboard.press('Control+Alt+2');await pg.waitForTimeout(100);
await ctx(330,230);ok('Transform ▸ Move… opens the Move dialog',await subClick('Transform','Move')&&await pg.evaluate(()=>!!document.querySelector('.fxm')||getComputedStyle(document.getElementById('dlg')).display!=='none'));
await pg.keyboard.press('Escape');
await ctx(330,230);ok('Hide ▸ Selection',await subClick('Hide','Selection')&&await pg.evaluate(()=>objs.some(o=>o.g.style.display==='none')));
ok('no page errors',!H.errs.length,H.errs);
await H.b.close();process.exit(bad?1:0)})();
