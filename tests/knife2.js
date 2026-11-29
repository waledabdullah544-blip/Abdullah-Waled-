const L=require('./lib.js');
/* build 305: a shaky freehand Knife stroke across a circle gives pieces whose cut edge is a few smooth curves (not dozens of tiny straight lines), and nothing of the shape is lost */
(async()=>{const H=await L.open({page:{viewport:{width:1366,height:768}}}),pg=H.pg,M=pg.mouse,R0=H.R;let bad=0;const ok=(n,c,x)=>{console.log((c?'PASS ':'FAIL ')+n+(x!==undefined&&!c?' '+JSON.stringify(x):''));if(!c)bad++};
const P=await pg.evaluate(()=>{objs.slice().forEach(o=>o.g.remove());objs=[];const o=add('<ellipse cx="400" cy="300" rx="150" ry="110" fill="#e03131"/>');sel=new Set([o]);commit();draw();return{px,py,z}}),W=(x,y)=>[R0.x+x*P.z+P.px,R0.y+y*P.z+P.py];
const area0=await pg.evaluate(()=>Math.PI*150*110);
await pg.evaluate(()=>setTool('kn'));let s=7;const rnd=()=>(s=(s*16807)%2147483647)/2147483647;
await M.move(...W(220,260));await M.down();for(let i=1;i<=80;i++){const x=220+i*4.5,y=260+Math.sin(i/12)*40+(rnd()-.5)*3.5;await M.move(...W(x,y))}await M.up();await pg.waitForTimeout(300);
const r=await pg.evaluate(()=>{const out=objs.map(o=>{const pe=o.g.querySelector('path');const d=pe.getAttribute('d');const segs=(d.match(/[LC]/g)||[]).length,lines=(d.match(/L/g)||[]).length;
  /* area by sampling */let a=0;const Lg=pe.getTotalLength(),n=800,pts=[];for(let i=0;i<n;i++){const q=pe.getPointAtLength(Lg*i/n);pts.push([q.x,q.y])}for(let i=0;i<n;i++){const p=pts[i],q=pts[(i+1)%n];a+=p[0]*q[1]-q[0]*p[1]}
  /* tiny pieces */const P2=[...d.matchAll(/([MLC])([^MLCZ]*)/g)].map(m=>m[2].trim().split(/[ ,]+/).map(Number).slice(-2));let tiny=0;for(let i=1;i<P2.length;i++)if(Math.hypot(P2[i][0]-P2[i-1][0],P2[i][1]-P2[i-1][1])<3)tiny++;
  return{segs,lines,tiny,area:Math.abs(a/2)}});return out});
ok('the knife divides the ellipse into two pieces',r.length===2,r);
const tot=r.reduce((t,q)=>t+q.area,0);ok('nothing lost: the pieces add up to the ellipse',Math.abs(tot-area0)/area0<0.01,{tot,area0});
console.log('pieces',JSON.stringify(r.map(q=>({segs:q.segs,lines:q.lines}))));ok('the cut edge is a few smooth curves (no run of tiny straight pieces)',r.every(q=>q.segs<=16&&q.tiny<=1&&q.lines<=2),r);
ok('no page errors',!H.errs.length,H.errs);await H.b.close();process.exit(bad?1:0)})();
