const L=require('./lib.js');
/* build 304: panels like Illustrator - the dock's top strip pulls the whole column out as a floating stack, the stack moves by its grip, a panel dropped on the
   top / bottom edge of a floating panel stacks with it, a panel dragged out of a stack leaves it (no gap), a stack dropped on the screen edge docks in order, and it all survives a reload */
(async()=>{const H=await L.open({page:{viewport:{width:1366,height:768}}}),pg=H.pg,M=pg.mouse;let bad=0;const ok=(n,c,x)=>{console.log((c?'PASS ':'FAIL ')+n+(x!==undefined&&!c?' '+JSON.stringify(x):''));if(!c)bad++};
await pg.evaluate(()=>{DK.all().slice().forEach(g=>g.t.slice().forEach(i=>DK.close(i)));['props','layers','color'].forEach(id=>DK.open(id))});await pg.waitForTimeout(150);
const st=()=>pg.evaluate(()=>({R:DK.d.R.map(g=>g.t.join('+')),f:DK.f.map(g=>{const r=g.el.getBoundingClientRect();return{t:g.t.join('+'),k:g.stk||0,i:g.si||0,x:Math.round(r.left),y:Math.round(r.top),b:Math.round(r.bottom),w:Math.round(r.width)}}),grips:document.querySelectorAll('.dksg').length}));
let s0=await st();ok('three panels docked on the right',s0.R.length===3,s0);
/* 1. the dock top strip */
const hd=await pg.evaluate(()=>{const r=document.querySelector('#dkR>.dkhd').getBoundingClientRect();return[r.left+r.width/2+30,r.top+r.height/2]});
await M.move(...hd);await M.down();let t0=Date.now();for(let i=1;i<=24;i++)await M.move(hd[0]-i*18,hd[1]+i*6);const per=(Date.now()-t0)/24;await M.up();await pg.waitForTimeout(150);
let s1=await st();const k=s1.f.length?s1.f[0].k:0;
ok('dragging the dock top strip pulls the whole column out as one floating stack',s1.R.length===0&&s1.f.length===3&&k>0&&s1.f.every(f=>f.k===k)&&s1.grips===1,s1);
const sorted=s1.f.slice().sort((a,b)=>a.i-b.i);ok('the stack is one column: same left edge and width, each panel right under the one above',sorted.every((f,i)=>f.x===sorted[0].x&&f.w===sorted[0].w&&(i===0||Math.abs(f.y-sorted[i-1].b)<=1)),sorted);
ok('the drag follows the pointer smoothly (one update per frame)',per<40,per);
/* 2. move the stack by its grip */
const gp=await pg.evaluate(()=>{const r=document.querySelector('.dksg').getBoundingClientRect();return[r.left+r.width/2,r.top+4]});await M.move(...gp);await M.down();for(let i=1;i<=10;i++)await M.move(gp[0]+i*8,gp[1]+i*5);await M.up();await pg.waitForTimeout(120);
let s2=await st();const a1=s1.f.find(f=>f.i===0),a2=s2.f.find(f=>f.i===0);const low=Math.max(...s2.f.map(f=>f.b));ok('the grip moves the whole stack together (kept on screen when it is taller than the space below)',s2.f.length===3&&s2.f.every(f=>f.k===k&&f.x===a2.x)&&Math.abs(a2.x-a1.x-80)<=3&&(Math.abs(a2.y-a1.y-50)<=3||low>=764),{a1,a2,low});
/* 3. pull the middle panel out by its title */
const mid=s2.f.find(f=>f.i===1);const tp=await pg.evaluate(t=>{const g=DK.f.find(x=>x.t.join('+')===t);const r=g.st.querySelector('.sp').getBoundingClientRect();return[r.left+10,r.top+r.height/2]},mid.t);
await M.move(...tp);await M.down();for(let i=1;i<=12;i++)await M.move(tp[0]-i*30,tp[1]+i*4);await M.up();await pg.waitForTimeout(150);
let s3=await st();const out=s3.f.find(f=>f.t===mid.t),rest=s3.f.filter(f=>f.t!==mid.t).sort((a,b)=>a.i-b.i);
ok('a panel dragged out of the stack leaves it and the rest close the gap',out&&!out.k&&rest.length===2&&rest.every(f=>f.k===k)&&Math.abs(rest[1].y-rest[0].b)<=1,s3);
/* 4. drop it on the bottom edge of the stack -> joins at the bottom */
const bt=await pg.evaluate(()=>{const L=DK.f.filter(g=>g.stk).sort((a,b)=>a.si-b.si),r=L[L.length-1].el.getBoundingClientRect();return[r.left+r.width/2,r.bottom+5]});
const tp2=await pg.evaluate(t=>{const g=DK.f.find(x=>x.t.join('+')===t);const r=g.st.querySelector('.sp').getBoundingClientRect();return[r.left+10,r.top+r.height/2]},mid.t);
await M.move(...tp2);await M.down();const steps=14;for(let i=1;i<=steps;i++)await M.move(tp2[0]+(bt[0]-tp2[0])*i/steps,tp2[1]+(bt[1]-tp2[1])*i/steps);
const hintOn=await pg.evaluate(()=>getComputedStyle(document.getElementById('dkInd')).display!=='none');await M.up();await pg.waitForTimeout(150);
let s4=await st();ok('dropping on the bottom edge shows the blue line and stacks it at the bottom',hintOn&&s4.f.length===3&&s4.f.every(f=>f.k&&f.k===s4.f[0].k)&&s4.f.find(f=>f.t===mid.t).i===2,{hintOn,s4});
/* 5. the stack to the right edge -> docks in the same order */
const order=s4.f.slice().sort((a,b)=>a.i-b.i).map(f=>f.t);const gp2=await pg.evaluate(()=>{const r=document.querySelector('.dksg').getBoundingClientRect();return[r.left+r.width/2,r.top+4]});
await M.move(...gp2);await M.down();for(let i=1;i<=16;i++)await M.move(gp2[0]+(1350-gp2[0])*i/16,gp2[1]+(300-gp2[1])*i/16);await M.up();await pg.waitForTimeout(200);
let s5=await st();ok('a stack dropped on the right edge docks there, same order, no grip left',JSON.stringify(s5.R)===JSON.stringify(order)&&s5.f.length===0&&s5.grips===0,{order,s5});
/* 6. a floating stack survives a reload */
await M.move(...hd);await M.down();for(let i=1;i<=20;i++)await M.move(hd[0]-i*20,hd[1]+i*6);await M.up();await pg.waitForTimeout(1200);let s6=await st();
await pg.reload();await pg.waitForTimeout(1500);let s7=await st();
ok('a floating stack comes back after a reload',s7.f.length===3&&s7.f.every(f=>f.k&&f.k===s7.f[0].k)&&s7.grips===1,{s6,s7});
ok('no page errors',!H.errs.length,H.errs);
await H.b.close();process.exit(bad?1:0)})();
