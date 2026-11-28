const L=require('./lib.js');
(async()=>{const H=await L.open(),pg=H.pg;let bad=0;const ok=(n,c,x)=>{console.log((c?'PASS ':'FAIL ')+n+(x!==undefined&&!c?' '+JSON.stringify(x):''));if(!c)bad++};
const want=['ls','p','ap','dp','cp','cu','ln','ar','spi','rgr','pgr','m','rr','l','po','sr','fl','br','bb','shp','pc','sm','pe','jn','t','at','tp','vt','vat','vtp','tt','er','sc','kn','ro','rf','sl','sh','ft','sbd','syn','slc','bl'];
const have=await pg.evaluate(()=>Object.keys(NATDEMO));ok('every tool from Lasso to Blend has a natural card',want.every(t=>have.includes(t)),want.filter(t=>!have.includes(t)));
const probs=await pg.evaluate(ids=>{const o=[];for(const t of ids)for(let i=0;i<=40;i++){const f=i/40;try{const s=NATDEMO[t](f);if(/NaN|undefined|Infinity/.test(s))o.push(t+'@'+f)}catch(e){o.push(t+'@'+f+' '+e.message)}}return o},want);ok('every frame renders cleanly',!probs.length,probs.slice(0,5));
// the pointer moves like a hand: slow at the start and end of a move, fast in the middle
const sp=await pg.evaluate(()=>{const pos=f=>{const m=NATDEMO.m(f).match(/translate\(([\d.-]+) ([\d.-]+)\) scale/);return m?[+m[1],+m[2]]:null};const v=(a,b)=>{const p=pos(a),q=pos(b);return Math.hypot(q[0]-p[0],q[1]-p[1])};return[v(.20,.22),v(.44,.46),v(.68,.70)]});
ok('Rectangle card: the drag eases in and out (slow - fast - slow)',sp[1]>sp[0]*2&&sp[1]>sp[2]*2,sp);
// hover shows it playing
const b=await pg.evaluate(()=>{const e=document.querySelector('nav [data-t="ls"]');const r=e.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]});await pg.mouse.move(b[0],b[1]);await pg.waitForTimeout(1600);
const a1=await pg.evaluate(()=>{const g=document.querySelector('#rtip .natg');return g?g.innerHTML:''});await pg.waitForTimeout(300);const a2=await pg.evaluate(()=>{const g=document.querySelector('#rtip .natg');return g?g.innerHTML:''});
ok('hovering Lasso plays its scene',a1.length>50&&a1!==a2);
await pg.mouse.move(700,500);await pg.waitForTimeout(600);ok('the scene stops when the card closes',await pg.evaluate(()=>getComputedStyle(document.getElementById('rtip')).display==='none'));
console.log('errs',H.errs);console.log(bad?'FAILED '+bad:'ALL OK');await H.b.close()})();
