const L=require('./lib.js');
/* build 307: Search and Workspace switcher at the top right of the menu bar (Illustrator) */
(async()=>{const H=await L.open({page:{viewport:{width:1366,height:768}}}),pg=H.pg;let bad=0;const ok=(n,c,x)=>{console.log((c?'PASS ':'FAIL ')+n+(x!==undefined&&!c?' '+JSON.stringify(x):''));if(!c)bad++};
ok('icons sit at the right end of the menu bar',await pg.evaluate(()=>{const r=document.getElementById('mbright').getBoundingClientRect();return r.right>innerWidth-20&&r.height>0}));
await pg.click('#mbsearch');await pg.waitForSelector('#mbq');await pg.keyboard.type('pen tool');await pg.waitForFunction(()=>document.querySelectorAll('#mbres button').length>0,null,{timeout:5000}).catch(()=>{});
const hits=await pg.evaluate(()=>[...document.querySelectorAll('#mbres button')].map(b=>b.querySelector('span').textContent));ok('search finds the Pen Tool',hits[0]==='Pen Tool',hits);
await pg.keyboard.press('Enter');await pg.waitForTimeout(100);ok('Enter picks it',await pg.evaluate(()=>tool==='p'));
await pg.evaluate(()=>{add('<rect x="100" y="100" width="80" height="60" fill="#f00"/>');add('<rect x="140" y="120" width="80" height="60" fill="#00f"/>');sel=new Set(objs);draw()});
await pg.click('#mbsearch');await pg.waitForSelector('#mbq');await pg.keyboard.type('group');await pg.waitForFunction(()=>[...document.querySelectorAll('#mbres button span')].some(s=>s.textContent==='Group'),null,{timeout:5000}).catch(()=>{});
const g=await pg.evaluate(()=>[...document.querySelectorAll('#mbres button')].map(b=>b.querySelector('span').textContent+' | '+b.querySelector('small').textContent));
ok('search shows menu commands with their path',g.some(t=>/^Group \| Object/.test(t)),g);
await pg.evaluate(()=>{const b=[...document.querySelectorAll('#mbres button')].find(b=>b.querySelector('span').textContent==='Group');b.click()});await pg.waitForTimeout(150);
ok('clicking a result runs it (Object > Group)',await pg.evaluate(()=>objs.length===1&&isGroup(objs[0])));
await pg.click('#mbws');await pg.waitForTimeout(100);const ws=await pg.evaluate(()=>[...document.querySelectorAll('#mbpop button span')].map(s=>s.textContent));
ok('workspace switcher lists the workspaces',ws.includes('Essentials')&&ws.includes('Typography'),ws);
await pg.evaluate(()=>[...document.querySelectorAll('#mbpop button')].find(b=>b.textContent.includes('Typography')).click());await pg.waitForTimeout(300);
ok('choosing one switches and the button shows its name',await pg.evaluate(()=>document.querySelector('#mbws b').textContent==='Typography'));
ok('no page errors',!H.errs.length,H.errs);
await H.b.close();process.exit(bad?1:0)})();
