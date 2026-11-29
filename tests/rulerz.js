const L=require('./lib.js');
/* build 305: with the rulers on, every tool group menu (press and hold a tool) opens above the vertical ruler - it used to open under it */
(async()=>{const H=await L.open({page:{viewport:{width:1366,height:768}}}),pg=H.pg,M=pg.mouse;let bad=0;const ok=(n,c,x)=>{console.log((c?'PASS ':'FAIL ')+n+(x!==undefined&&!c?' '+JSON.stringify(x):''));if(!c)bad++};
await pg.keyboard.press('Control+r');await pg.waitForTimeout(250);ok('rulers are on',await pg.evaluate(()=>getComputedStyle(document.getElementById('rlL')).display!=='none'));
const ids=await pg.evaluate(()=>[...document.querySelectorAll('nav button[data-t]')].filter(b=>b.querySelector('.tri,i,svg+span')||b.classList.contains('grp')||document.getElementById('fg-'+b.dataset.t+'Btn')).map(b=>b.dataset.t));
const res=[];
for(const t of ['er','br','shp','ro','sl','ey','sb']){const b=await pg.$('nav button[data-t="'+t+'"]');if(!b)continue;const bb=await b.boundingBox();await M.move(bb.x+bb.width/2,bb.y+bb.height/2);await M.down();await pg.waitForTimeout(650);
  const r=await pg.evaluate(()=>{const f=[...document.querySelectorAll('[id^="fg-"],.fgly')].find(e=>e.offsetWidth>0&&getComputedStyle(e).display!=='none'&&getComputedStyle(e).visibility!=='hidden');if(!f)return{none:true};const q=f.getBoundingClientRect(),rl=document.getElementById('rlL').getBoundingClientRect();
    const x=Math.max(q.left+2,Math.min(q.right-2,rl.left+rl.width/2)),y=q.top+q.height/2;const top=document.elementFromPoint(x,y);return{id:f.id,overRuler:q.right>rl.left&&q.left<rl.right,onTop:!!top&&f.contains(top)}});
  await M.up();await pg.keyboard.press('Escape');await pg.waitForTimeout(120);res.push([t,r])}
const tested=res.filter(([t,r])=>!r.none);ok('tool group menus were opened',tested.length>=3,res);
tested.forEach(([t,r])=>ok('the '+t+' tool menu is on top (where it crosses the ruler too)',r.onTop,r));
ok('no page errors',!H.errs.length,H.errs);await H.b.close();process.exit(bad?1:0)})();
