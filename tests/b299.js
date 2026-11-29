const L=require('./lib.js');
/* build 299: blend morphs without twisting, symbol sprayer sprays at once, knife cuts any stroke, eraser preview is cheap, menus fit, toolbar fits and is in Illustrator order, Window menu brings hidden panels to front, off-screen vanishing points have handles */
(async()=>{const H=await L.open({page:{viewport:{width:1366,height:657}}}),pg=H.pg;const M=pg.mouse,R=H.R;let bad=0;const ok=(n,c,x)=>{console.log((c?'PASS ':'FAIL ')+n+(x!==undefined&&!c?' '+JSON.stringify(x):''));if(!c)bad++};
// blend square -> circle: every step keeps a real area (a twisted step collapses)
const bl=await pg.evaluate(async()=>{const a=add('<rect x="80" y="60" width="90" height="90" fill="#e03131"/>'),b=add('<ellipse cx="420" cy="110" rx="50" ry="50" fill="#1971c2"/>');sel=new Set([a,b]);commit();draw();return 1});
await pg.keyboard.press('Control+Alt+b');await pg.waitForTimeout(250);
const ar=await pg.evaluate(()=>{const o=objs[objs.length-1],P=[...o.g.querySelectorAll('g[data-bgen] path')];const area=p=>{const L=p.getTotalLength(),n=80;let s=0,prev=null,first=null;for(let i=0;i<=n;i++){const q=p.getPointAtLength(L*i/n);if(prev)s+=prev.x*q.y-q.x*prev.y;else first=q;prev=q}return Math.abs(s/2)};
  const A=P.map(area),mn=Math.min(...A);return{n:P.length,min:Math.round(mn),mid:Math.round(A[Math.floor(A.length/2)])}});
ok('blend square → circle: every step keeps its area (no twist, no pinch)',ar.n>3&&ar.min>7000,ar);
// symbol sprayer
await pg.evaluate(()=>{objs.slice().forEach(o=>o.g.remove());objs=[];sel=new Set();commit();draw();setTool('syn')});
await M.move(R.x+400,R.y+300);await M.down();await M.move(R.x+500,R.y+330,{steps:12});await M.up();await pg.waitForTimeout(200);
ok('Symbol Sprayer sprays with the ready-made symbols of a new document',await pg.evaluate(()=>objs.length>=1&&!!objs[0].g.querySelector('[data-sym]')));
// knife with a smooth wave and with tremor
for(const trem of [0,1.2]){await pg.evaluate(()=>{objs.slice().forEach(o=>o.g.remove());objs=[];sel=new Set();z=1;view();add('<rect x="0" y="0" width="410" height="260" fill="#4dabf7"/>');commit();draw()});
  const k=await pg.evaluate(t=>{const pts=[];for(let i=0;i<=70;i++){const u=i/70;pts.push([-30+u*470,130+Math.sin(u*Math.PI*2)*90+Math.sin(i*2.3)*t])}sel=new Set();finishKnife(pts,false,false);return objs.length},trem);
  ok('Knife divides the rectangle along a wave (tremor '+trem+')',k===2,k)}
// eraser preview cost
const ms=await pg.evaluate(()=>{setTool('er');const pts=[];for(let i=0;i<600;i++)pts.push([100+i*1.2,200+Math.sin(i/15)*80]);st={mode:'erase',pts,p:{x:100,y:200},ea:false,es:false};const t0=performance.now();for(let k=0;k<5;k++)erPrev0();const t=(performance.now()-t0)/5;st=null;peng.replaceChildren();return t});
ok('the eraser preview of a long stroke costs under 2 ms per frame',ms<2,ms);
// Window menu fits a 657 px window, no scrolling
await pg.evaluate(()=>setTool('v'));await pg.click('#mbWindow');await pg.waitForTimeout(200);
const mn=await pg.evaluate(()=>{const d=document.querySelector('.mdd'),r=d.getBoundingClientRect();return{bottom:Math.round(r.bottom),top:Math.round(r.top),scroll:d.scrollHeight>d.clientHeight+1,vh:innerHeight}});
ok('the Window menu fits the window under the menu bar, nothing to scroll',!mn.scroll&&mn.bottom<=mn.vh&&mn.top>=20,mn);await pg.keyboard.press('Escape');
// toolbar: everything visible on a 657 px window; Illustrator order
const tb=await pg.evaluate(()=>{const n=document.querySelector('nav').getBoundingClientRect(),d=document.getElementById('dmBtn').getBoundingClientRect(),ids=[...document.querySelectorAll('#tbscroll button[data-t]')].map(b=>b.dataset.t);return{navBottom:Math.round(n.bottom),dm:Math.round(d.bottom),wt:ids.indexOf('wt')-ids.indexOf('sl'),gr:ids.indexOf('gr_col')-ids.indexOf('syn')}});
ok('toolbar fits: fill / stroke, colour, drawing modes all visible',tb.dm<=tb.navBottom,tb);ok('Width tool after Scale, Graph after Symbol Sprayer',tb.wt===1&&tb.gr===1,tb);
// Window menu brings a hidden tab to the front
const wm=await pg.evaluate(()=>{const r={};DK.open('layers');DK.open('props');r.layersOpen=DK.isOpen('layers');r.layersSeen=DK.seen('layers');DK.toggle('layers');r.after=DK.seen('layers');DK.toggle('layers');r.closed=!DK.seen('layers');return r});
ok('Window › Layers: a tab hidden behind Properties comes to the front; a second time closes it',wm.layersOpen&&!wm.layersSeen&&wm.after&&wm.closed,wm);
// perspective grid: an off-screen vanishing point has a handle at the edge
await pg.evaluate(()=>{z=1;px=200;py=30;view()});await pg.keyboard.press('Shift+p');await pg.waitForTimeout(150);
const pp=await pg.evaluate(()=>{const r=cv.getBoundingClientRect();return[...document.querySelectorAll('[data-pgh]')].map(c=>{const b=c.getBoundingClientRect();return b.left>=r.left-1&&b.right<=r.right+1})});
ok('every perspective grid handle is inside the view',pp.length===4&&pp.every(Boolean),pp);
console.log('errs',H.errs);console.log(bad?'FAILED '+bad:'ALL OK');await H.b.close()})();
