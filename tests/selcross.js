const L=require('./lib.js');
/* build 312: overlapping lines (Pencil, Pen, Line Segment, Paintbrush, 11 crossing paths): every click on a line selects the topmost line under the cursor (132 clicks),
   empty click deselects, Shift adds / removes, a small marquee takes only what it touches, dragging a line by its stroke moves it */
(async()=>{const H=await L.open(),pg=H.pg,M=pg.mouse,R0=H.R;
const P=await pg.evaluate(()=>{objs.slice().forEach(o=>o.g.remove());objs=[];sel=new Set();draw();return{px,py,z}}),W=(x,y)=>[R0.x+x*P.z+P.px,R0.y+y*P.z+P.py];
const stroke=async(tool,pts)=>{await pg.evaluate(t=>setTool(t),tool);await M.move(...W(...pts[0]));await M.down();for(const q of pts.slice(1))await M.move(...W(...q),{steps:3});await M.up();await pg.waitForTimeout(80)};
const pen=async pts=>{await pg.evaluate(()=>setTool('p'));for(const q of pts){await M.click(...W(...q));await pg.waitForTimeout(40)}await pg.keyboard.press('Escape');await pg.waitForTimeout(80)};
// 0: pencil zigzag, 1: pen line crossing, 2: line segment tool, 3: brush curve, 4: pen line near 1
const zig=[];for(let i=0;i<=20;i++)zig.push([100+i*15,150+(i%2?40:-40)]);await stroke('pc',zig);
await pen([[100,100],[420,260]]);
await stroke('ln',[[120,260],[420,90]]);
const cv=[];for(let i=0;i<=30;i++)cv.push([100+i*11,200+Math.sin(i/4)*70]);await stroke('br',cv);
await pen([[100,125],[420,285]]);let sd=7;const rn=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};for(let k=0;k<6;k++){await pg.evaluate(()=>{setTool('v');sel=new Set();draw()});const a=[80+rn()*360,80+rn()*260],b=[80+rn()*360,80+rn()*260];if(k%3===0)await pen([a,b]);else if(k%3===1)await stroke('ln',[a,b]);else{const pts=[];for(let i=0;i<=12;i++)pts.push([a[0]+(b[0]-a[0])*i/12+Math.sin(i)*15,a[1]+(b[1]-a[1])*i/12+Math.cos(i*1.3)*15]);await stroke('pc',pts)}}
const info0=await pg.evaluate(()=>objs.map((o,i)=>{const e=o.g.querySelector('path,line,polyline');return i+':'+o.g.firstElementChild.tagName+' fill='+(e&&getComputedStyle(e).fill)+' sw='+(e&&getComputedStyle(e).strokeWidth)}));
await pg.evaluate(()=>{setTool('v');sel=new Set();draw()});
const S=()=>pg.evaluate(()=>[...sel].map(o=>objs.indexOf(o)).sort());
// point on each object (world coords) via path sampling
const onObj=await pg.evaluate(()=>objs.map(o=>{const e=o.g.querySelector('path');const m=world.getCTM().inverse().multiply(e.getCTM());const R=[];for(const f of [.13,.37,.61,.86]){const q=e.getPointAtLength(e.getTotalLength()*f),p=new DOMPoint(q.x,q.y).matrixTransform(m);R.push([+p.x.toFixed(2),+p.y.toFixed(2)])}return R}));
let fails=0;
console.log('objects',onObj.length);for(let rep=0;rep<3;rep++)for(let i=0;i<objs_n(onObj);i++)for(const q of onObj[i]){await pg.evaluate(()=>{sel=new Set();draw()});await M.click(...W(...q));await pg.waitForTimeout(50);const s=await S();
  // which objects pass within 3px of the point?
  const near=await pg.evaluate(([x,y])=>objs.map((o,k)=>{const e=o.g.querySelector('path');const m=world.getCTM().inverse().multiply(e.getCTM());let d=1e9;const L=e.getTotalLength();for(let t=0;t<=L;t+=0.5){const a=e.getPointAtLength(t),p=new DOMPoint(a.x,a.y).matrixTransform(m);d=Math.min(d,Math.hypot(p.x-x,p.y-y))}return d<3/z?k:-1}).filter(k=>k>=0),q);
  if(s.length!==1||!near.includes(s[0])){fails++;console.log('rep',rep,'obj',i,'at',q,'selected',s,'near',near)}}
function objs_n(a){return a.length}
// click empty space
await M.click(...W(600,450));const ec=await S();if(ec.length){fails++;console.log('FAIL empty click',ec)}
// shift-click add, shift-click remove
await pg.evaluate(()=>{sel=new Set();draw()});await M.click(...W(...onObj[0][0]));await pg.keyboard.down('Shift');await M.click(...W(...onObj[2][1]));await pg.keyboard.up('Shift');{const v=await S();if(v.join()!=='0,2'){fails++;console.log('FAIL shift add',v)}}
await pg.keyboard.down('Shift');await M.click(...W(...onObj[0][0]));await pg.keyboard.up('Shift');{const v=await S();if(v.join()!=='2'){fails++;console.log('FAIL shift remove',v)}}
// marquee touching only line 1 and 4 ends
await pg.evaluate(()=>{sel=new Set();draw()});await M.move(...W(80,90));await M.down();await M.move(...W(112,115),{steps:4});await M.up();{const v=await S();if(v.join()!=='0,1'){fails++;console.log('FAIL marquee',v)}}
// drag move a line by its stroke, then reselect it several times
await pg.evaluate(()=>{sel=new Set();draw()});const q=onObj[1][2];const b0=await pg.evaluate(()=>{const b=wbox(objs[1]);return[b.x,b.y]});
await M.move(...W(...q));await M.down();await M.move(...W(q[0]+30,q[1]+40),{steps:5});await M.up();const b1=await pg.evaluate(()=>{const b=wbox(objs[1]);return[b.x,b.y]});if(Math.abs(b1[0]-b0[0]-30)>2||Math.abs(b1[1]-b0[1]-40)>2){fails++;console.log('FAIL drag',b0,b1)}
for(let k=0;k<5;k++){await pg.evaluate(()=>{sel=new Set();draw()});await M.click(...W(q[0]+30,q[1]+40));const s=await S();if(s.length!==1||![1,4].includes(s[0])){fails++;console.log('FAIL reselect',k,s)}}
console.log((fails||H.errs.length?'FAILED ':'ALL PASS ')+fails,H.errs);await H.b.close();process.exit(fails||H.errs.length?1:0)})();
