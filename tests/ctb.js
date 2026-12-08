const L=require('./lib.js');
/* build 308: Contextual Task Bar - the right buttons for each selection (none / shape / multi / group / text / image), the main actions work, and every action in every context runs without an error */
(async()=>{const H=await L.open({page:{viewport:{width:1366,height:768}}}),pg=H.pg;let bad=0;const ok=(n,c,x)=>{console.log((c?'PASS ':'FAIL ')+n+(x!==undefined&&!c?' '+JSON.stringify(x):''));if(!c)bad++};
const IMG=await pg.evaluate(()=>{const c=document.createElement('canvas');c.width=60;c.height=40;const x=c.getContext('2d');x.fillStyle='#e03131';x.fillRect(0,0,30,40);x.fillStyle='#1971c2';x.fillRect(30,0,30,40);return c.toDataURL()});
const mk={none:()=>{},
  shape:()=>{add('<path d="M100 100L220 100L220 200L100 200Z" fill="#e03131"/>');sel=new Set(objs)},
  multi:()=>{add('<path d="M100 100L220 100L220 200L100 200Z" fill="#e03131"/>');add('<path d="M160 150L280 150L280 250L160 250Z" fill="#1971c2"/>');sel=new Set(objs)},
  group:()=>{add('<path d="M100 100L220 100L220 200L100 200Z" fill="#e03131"/>');add('<path d="M160 150L280 150L280 250L160 250Z" fill="#1971c2"/>');sel=new Set(objs);groupSel()},
  text:()=>{add('<text x="120" y="160" font-family="Cairo" font-size="40" fill="#000">Masar</text>');sel=new Set(objs)},
  image:img=>{add('<image href="'+img+'" x="100" y="100" width="180" height="120" preserveAspectRatio="none"/>');sel=new Set(objs)}};
const setup=async k=>{await pg.evaluate(([k,img,src])=>{objs.slice().forEach(o=>o.g.remove());objs=[];sel=new Set();(new Function('img','return ('+src+')(img)'))(img);commit();draw();CTB.update()},[k,IMG,mk[k].toString()]);await pg.waitForTimeout(120)};
for(const k of Object.keys(mk)){await setup(k);
  const r=await pg.evaluate(()=>({ctx:CTB.ctx(),vis:getComputedStyle(document.getElementById('ctb')).display!=='none',btn:[...document.querySelectorAll('#ctb button[data-a]')].map(b=>b.dataset.a)}));
  const want=await pg.evaluate(k=>CTB.SETS[k].main,k);
  ok(k+': the bar shows its own buttons',r.ctx===k&&r.vis&&want.every(a=>r.btn.includes(a)),{r,want})}
/* main actions really work */
await setup('shape');await pg.click('#ctb button[data-a="dup"]');await pg.waitForTimeout(150);ok('shape: Duplicate makes a copy',await pg.evaluate(()=>objs.length===2));
await setup('multi');await pg.click('#ctb button[data-a="group"]');await pg.waitForTimeout(150);ok('multi: Group groups them',await pg.evaluate(()=>objs.length===1&&isGroup(objs[0])));
await setup('group');await pg.click('#ctb button[data-a="ungroup"]');await pg.waitForTimeout(150);ok('group: Ungroup',await pg.evaluate(()=>objs.length===2));
await setup('multi');await pg.click('#ctb button[data-a="unite"]');await pg.waitForTimeout(250);ok('multi: Unite makes one shape',await pg.evaluate(()=>objs.length===1));
await setup('text');await pg.click('#ctb button[data-a="outl"]');await pg.waitForFunction(()=>!objs[0].g.querySelector('text'),null,{timeout:5000}).catch(()=>{});ok('text: Create Outlines',await pg.evaluate(()=>objs.length===1&&!objs[0].g.querySelector('text')));
/* every action in every context: no error */
const errs=[];
for(const k of Object.keys(mk)){const S=await pg.evaluate(k=>CTB.SETS[k].main.concat(CTB.SETS[k].more),k);
  for(const a of S){await setup(k);const subs=await pg.evaluate(a=>CTB.A[a][2]?1:(CTB.A[a][3]||[]).length,a);
    for(let si=0;si<subs;si++){if(si)await setup(k);const e=await pg.evaluate(([a,si])=>{try{const A=CTB.A[a];if(A[2])A[2]();else if(A[3][si]!=='-')A[3][si][1]();return null}catch(x){return String(x).slice(0,140)}},[a,si]);await pg.waitForTimeout(80);
    await pg.evaluate(()=>{document.querySelectorAll('.fxm').forEach(m=>{const c=[...m.querySelectorAll('button')].find(b=>/Cancel|Close|No/.test(b.textContent));if(c)c.click();else m.remove()});document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}))});
    if(e)errs.push(k+'/'+a+'#'+si+': '+e)}}}
ok('every action in every context runs without an error',!errs.length&&!H.errs.length,{errs,page:H.errs.slice(0,5)});
await H.b.close();process.exit(bad?1:0)})();
