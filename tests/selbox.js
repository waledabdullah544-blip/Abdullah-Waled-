const L=require('./lib.js');
/* build 304: the selection box hugs the real artwork of any object in any state (rotated element inside a group, imported transform="rotate", rotated text, sheared, reflected, after Direct Selection edits), the polygon sides widget sits beside the box */
(async()=>{const H=await L.open({page:{viewport:{width:1366,height:768}}}),pg=H.pg,M=pg.mouse,R0=H.R;
const res=await pg.evaluate(()=>{
 const truth=(L,a)=>{/* true extents of the drawn geometry (fill shapes + text), in the frame rotated by a */const wm=world.getCTM().inverse(),c=Math.cos(a),s=Math.sin(a);let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;
   const P=(q)=>{const u=c*q[0]+s*q[1],v=-s*q[0]+c*q[1];x0=Math.min(x0,u);y0=Math.min(y0,v);x1=Math.max(x1,u);y1=Math.max(y1,v)};
   L.forEach(o=>o.g.querySelectorAll('path,rect,ellipse,circle,polygon,polyline,line,text,image').forEach(e=>{if(e.closest('defs,clipPath,mask'))return;const M2=wm.multiply(e.getCTM());
     if(e.tagName==='text'||e.tagName==='image'){const b=e.getBBox();[[b.x,b.y],[b.x+b.width,b.y],[b.x,b.y+b.height],[b.x+b.width,b.y+b.height]].forEach(q=>{const p=new DOMPoint(q[0],q[1]).matrixTransform(M2);P([p.x,p.y])});return}
     const Lg=e.getTotalLength();for(let i=0;i<=600;i++){const q=e.getPointAtLength(Lg*i/600),p=new DOMPoint(q.x,q.y).matrixTransform(M2);P([p.x,p.y])}}));return{x0,y0,x1,y1}};
 const drawn=()=>{const b=[...selg.children].find(e=>e.getAttribute('stroke')==='#4F80FF'&&e.getAttribute('fill')==='none'&&(e.tagName==='rect'||e.tagName==='path'));if(!b)return null;
   if(b.tagName==='rect'){const x=+b.getAttribute('x'),y=+b.getAttribute('y');return{a:0,C:[[x,y],[x+ +b.getAttribute('width'),y],[x+ +b.getAttribute('width'),y+ +b.getAttribute('height')],[x,y+ +b.getAttribute('height')]]}}
   const C=[...b.getAttribute('d').matchAll(/(-?[\d.e-]+) (-?[\d.e-]+)/g)].map(m=>[+m[1],+m[2]]).slice(0,4);return{a:Math.atan2(C[1][1]-C[0][1],C[1][0]-C[0][0]),C}};
 const check=(name)=>{draw();const L=[...sel],d=drawn();if(!d)return{name,err:'no box'};const a=d.a,c=Math.cos(a),s=Math.sin(a),T=truth(L,a);
   const U=d.C.map(q=>[c*q[0]+s*q[1],-s*q[0]+c*q[1]]),bx=[Math.min(...U.map(q=>q[0])),Math.min(...U.map(q=>q[1])),Math.max(...U.map(q=>q[0])),Math.max(...U.map(q=>q[1]))];
   const rectness=Math.abs((d.C[1][0]-d.C[0][0])*(d.C[3][0]-d.C[0][0])+(d.C[1][1]-d.C[0][1])*(d.C[3][1]-d.C[0][1]));
   const err=Math.max(Math.abs(bx[0]-T.x0),Math.abs(bx[1]-T.y0),Math.abs(bx[2]-T.x1),Math.abs(bx[3]-T.y1));return{name,deg:+(a*180/Math.PI).toFixed(1),err:+err.toFixed(2),notRect:+rectness.toFixed(2)}};
 const out=[];const reset=()=>{objs.slice().forEach(o=>o.g.remove());objs=[];sel=new Set()};const one=m=>{reset();const o=add(m);sel=new Set([o]);commit();return o};
 const xf=(L,A,rot)=>{L.forEach(o=>bakeAffine(o,A));if(rot)addRot(L,A);L.forEach(o=>{o.bb=null});commit()};
 const ctr=o=>{const u=uni([o]);return[u.x+u.w/2,u.y+u.h/2]};
 let o=one('<rect x="100" y="100" width="200" height="120" fill="#c33"/>');out.push(check('rect'));
 o=one('<rect x="100" y="100" width="200" height="120" rx="30" fill="#c33"/>');out.push(check('rounded rect'));
 o=one('<ellipse cx="200" cy="160" rx="100" ry="60" fill="#c33"/>');out.push(check('ellipse'));
 o=one('<ellipse cx="200" cy="160" rx="100" ry="40" transform="rotate(35 200 160)" fill="#c33"/>');out.push(check('imported rotated ellipse (transform attr)'));
 o=one('<path d="M200 80L290 130L290 230L200 280L110 230L110 130Z" fill="#c33"/>');out.push(check('hexagon path'));
 {const c=ctr(o);xf([o],rotAff(.5,...c),true)}out.push(check('hexagon rotated 28.6 deg'));
 {const c=ctr(o);xf([o],sclAff(-1,1,...c),false)}out.push(check('hexagon rotated then reflected'));
 o=one('<path d="M200 80L290 130L290 230L200 280L110 230L110 130Z" fill="#c33"/>');{const c=ctr(o);xf([o],[1,0,.4,1,-.4*c[1],0],false)}out.push(check('hexagon sheared'));
 o=one('<path d="M200 80L290 130L290 230L200 280L110 230L110 130Z" fill="#c33"/>');{const c=ctr(o);xf([o],rotAff(.4,...c),true);xf([o],[1,0,.3,1,-.3*c[1],0],false)}out.push(check('hexagon rotated then sheared'));
 o=one('<path d="M100 200C150 50 300 50 350 200S500 350 550 200" fill="none" stroke="#000" stroke-width="20"/>');out.push(check('curve with thick stroke'));
 o=one('<path d="M100 100H300V300H100ZM150 150V250H250V150Z" fill-rule="evenodd" fill="#c33"/>');out.push(check('compound path'));
 reset();{const a=add('<ellipse cx="150" cy="150" rx="80" ry="30" transform="rotate(40 150 150)" fill="#c33"/>'),b=add('<rect x="250" y="100" width="80" height="80" fill="#33c"/>');sel=new Set([a,b]);groupSel()}out.push(check('group with a rotated ellipse inside'));
 o=one('<text x="100" y="200" font-size="48" font-family="sans-serif">Masar</text>');out.push(check('text'));{const c=ctr(o);xf([o],rotAff(-.6,...c),true)}out.push(check('text rotated'));
 reset();{const a=add('<rect x="100" y="100" width="100" height="60" fill="#c33"/>'),b=add('<ellipse cx="320" cy="200" rx="60" ry="40" fill="#33c"/>');sel=new Set([a,b]);const c=ctr(a);xf([a],rotAff(.3,...c),true);sel=new Set([a,b])}out.push(check('two objects, one rotated'));
 return out});
let bad=0;const ok=(n,c,x)=>{console.log((c?'PASS ':'FAIL ')+n+(x!==undefined&&!c?' '+JSON.stringify(x):''));if(!c)bad++};
res.forEach(r=>ok('box hugs the artwork: '+r.name,!r.err.toFixed&&false||(typeof r.err==='number'&&r.err<=0.3&&r.notRect<0.01),r));
/* real mouse: draw a polygon with the tool, rotate with the bounding box, then drag one anchor with Direct Selection */
const P=await pg.evaluate(()=>{objs.slice().forEach(o=>o.g.remove());objs=[];sel=new Set();draw();return{px,py,z}}),W=(x,y)=>[R0.x+x*P.z+P.px,R0.y+y*P.z+P.py];
await pg.evaluate(()=>setTool('po'));await M.move(...W(300,250));await M.down();await M.move(...W(380,250),{steps:6});await M.up();await pg.waitForTimeout(150);
await pg.evaluate(()=>setTool('v'));const info=async n=>{const r=await pg.evaluate(()=>{draw();const o=[...sel][0];if(!o)return'none';const u=uni([o]);const r=rotSel();const b=r?rbox(r):null;
  const wm=world.getCTM().inverse();let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9,a=r?r.a:0,c=Math.cos(a),s=Math.sin(a);o.g.querySelectorAll('path').forEach(e=>{const M2=wm.multiply(e.getCTM()),Lg=e.getTotalLength();for(let i=0;i<=400;i++){const q=e.getPointAtLength(Lg*i/400),p=new DOMPoint(q.x,q.y).matrixTransform(M2),uu=c*p.x+s*p.y,vv=-s*p.x+c*p.y;x0=Math.min(x0,uu);y0=Math.min(y0,vv);x1=Math.max(x1,uu);y1=Math.max(y1,vv)}});
  const bx=b?[b.x0,b.y0,b.x1,b.y1]:[u.x,u.y,u.x+u.w,u.y+u.h];const dm=selg.querySelector('[data-sides]');let dmIn=null;if(dm){const dd=dm.getAttribute('d').match(/M(-?[\d.]+) (-?[\d.]+)/);const q=[+dd[1],+dd[2]];dmIn={x:Math.round(q[0]),y:Math.round(q[1])}}
  return{rotDeg:+(a*180/Math.PI).toFixed(1),err:+Math.max(Math.abs(bx[0]-x0),Math.abs(bx[1]-y0),Math.abs(bx[2]-x1),Math.abs(bx[3]-y1)).toFixed(2),box:bx,diamond:dmIn,a}});ok('box hugs the artwork: '+n,r.err<=0.3,r);return r};
{const r=await info('polygon drawn');ok('polygon sides widget beside the right edge',r.diamond&&r.diamond.x>r.box[2]&&r.diamond.y>r.box[1]&&r.diamond.y<r.box[3],r)}
/* reflect the live polygon: the widget stays on the right */
await pg.evaluate(()=>{const L=[...sel],u=uni(L);L.forEach(o=>bakeAffine(o,sclAff(-1,1,u.x+u.w/2,u.y+u.h/2)));L.forEach(o=>o.bb=null);commit();draw()});{const r=await info('polygon reflected');ok('after Reflect the sides widget is still beside the right edge',!r.diamond||r.diamond.x>r.box[2],r)}
await pg.evaluate(()=>{const L=[...sel],u=uni(L);L.forEach(o=>bakeAffine(o,sclAff(-1,1,u.x+u.w/2,u.y+u.h/2)));L.forEach(o=>o.bb=null);commit();draw()});
/* rotate by dragging just outside the top-right corner */
const c0=await pg.evaluate(()=>{const u=uni([...sel]);return[u.x+u.w,u.y]});await M.move(...W(c0[0]+12,c0[1]-12));await M.down();await M.move(...W(c0[0]+60,c0[1]+30),{steps:8});await M.up();await pg.waitForTimeout(150);await info('polygon rotated with the box');
/* direct-select one anchor far out */
await pg.evaluate(()=>setTool('a'));const an=await pg.evaluate(()=>{const o=[...sel][0],pe=o.g.querySelector('path'),M2=world.getCTM().inverse().multiply(pe.getCTM());const m=pe.getAttribute('d').match(/M(-?[\d.]+)[ ,](-?[\d.]+)/);const p=new DOMPoint(+m[1],+m[2]).matrixTransform(M2);return[p.x,p.y]});
await M.click(...W(an[0],an[1]));await pg.waitForTimeout(80);await M.move(...W(an[0],an[1]));await M.down();await M.move(...W(an[0]+70,an[1]-60),{steps:8});await M.up();await pg.waitForTimeout(150);
await pg.evaluate(()=>setTool('v'));await info('after dragging one anchor out (Direct Selection)');
/* reflect with the dialog maths (scale -1) */
await pg.evaluate(()=>{const L=[...sel],u=uni(L);L.forEach(o=>bakeAffine(o,sclAff(-1,1,u.x+u.w/2,u.y+u.h/2)));L.forEach(o=>o.bb=null);commit();draw()});await info('after reflect');
ok('no page errors',!H.errs.length,H.errs);await H.b.close();process.exit(bad?1:0)})();
