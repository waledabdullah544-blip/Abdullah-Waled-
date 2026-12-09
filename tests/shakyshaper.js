const L=require('./lib.js');
/* build 312: the Shaper with a shaky hand (jitter ±3/±6/±9 px, overshoot or gap at the close): every shape still comes out as the shape that was drawn */
(async()=>{const H=await L.open(),pg=H.pg;const R=H.R;await pg.evaluate(()=>{z=1;view()});
let seed=+(process.argv[2]||3);const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647-.5};
const poly=C=>t=>{const n=C.length-1,p=t*n,s=Math.min(n-1,Math.floor(p)),f=p-s;return[C[s][0]+(C[s+1][0]-C[s][0])*f,C[s][1]+(C[s+1][1]-C[s][1])*f]};
const rot=(f,a,cx,cy)=>t=>{const q=f(t),c=Math.cos(a),s=Math.sin(a);return[cx+(q[0]-cx)*c-(q[1]-cy)*s,cy+(q[0]-cx)*s+(q[1]-cy)*c]};
const shapes={rect:poly([[150,120],[400,120],[400,300],[150,300],[150,120]]),square:poly([[200,120],[380,120],[380,300],[200,300],[200,120]]),
  rectTilt:rot(poly([[150,120],[400,120],[400,300],[150,300],[150,120]]),6*Math.PI/180,275,210),
  ellipse:t=>[275+130*Math.cos(t*2*Math.PI),210+90*Math.sin(t*2*Math.PI)],circle:t=>[275+110*Math.cos(t*2*Math.PI),210+110*Math.sin(t*2*Math.PI)],
  triangle:poly([[275,100],[420,320],[130,320],[275,100]]),hexagon:poly([...Array(7)].map((_,i)=>[275+120*Math.cos(i*Math.PI/3),210+120*Math.sin(i*Math.PI/3)])),
  line:t=>[120+t*320,140+t*160],hline:t=>[120+t*360,200]};
const want={rect:'rect',square:'rect',rectTilt:'rect|rr|path4c',ellipse:'ellipse',circle:'ellipse',triangle:'po',hexagon:'po',line:'path2o',hline:'path2o'};
let bad=0;
for(const amp of [3,6,9])for(const k of Object.keys(shapes)){const got=[];for(let trial=0;trial<4;trial++){
  await pg.evaluate(()=>{objs.slice().forEach(o=>o.g.remove());objs=[];sel=new Set();setTool('shp');commit();draw()});
  const open=k.includes('line')?0:(rnd()+.5)*0.08-0.03;/* -3%..+5%: overshoot or gap */const N=k.includes('line')?40:110;
  const f1=3+rnd()*4,f2=7+rnd()*6,ph1=rnd()*6,ph2=rnd()*6,P=[];
  for(let i=0;i<=N;i++){const t=i/N*(1+open);const tt=k.includes('line')?t:t%1;const q=shapes[k](Math.min(1,tt));const tr=Math.sin(t*f1*6.28+ph1)*amp*.6+Math.sin(t*f2*6.28+ph2)*amp*.4,nz=rnd()*amp*.5;
    const a=Math.sin(t*5.1+ph2);P.push(await pg.evaluate(([x,y])=>w2s(x,y),[q[0]+tr*a+nz,q[1]+tr*Math.cos(t*4.3+ph1)+rnd()*amp*.5]))}
  await pg.mouse.move(R.x+P[0][0],R.y+P[0][1]);await pg.mouse.down();for(const q of P.slice(1))await pg.mouse.move(R.x+q[0],R.y+q[1]);await pg.mouse.up();await pg.waitForTimeout(120);
  got.push(await pg.evaluate(()=>{const o=objs[objs.length-1];if(!o)return'nothing';const e=o.g.firstElementChild;const sh=e.getAttribute('data-shape');if(e.tagName==='rect')return'rect';if(e.tagName==='ellipse')return'ellipse';if(sh)return sh;const sp=getSP(o.g.querySelector('path'));return sp?'path'+sp[0].pts.length+(sp[0].closed?'c':'o'):'?'}))}
  const ok=got.every(x=>new RegExp('^('+want[k]+')$').test(x));if(!ok)bad++;console.log((ok?'PASS ':'FAIL ')+k+' ±'+amp+': '+got.join(', '))}
console.log(bad?'FAILED '+bad:'ALL OK',H.errs.slice(0,2));await H.b.close();process.exit(bad||H.errs.length?1:0)})();
