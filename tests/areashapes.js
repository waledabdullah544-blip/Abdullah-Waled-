const L=require('./lib.js');
/* build 305: area type in every kind of shape - drawn with the tools (ellipse, star, rectangle, rounded rectangle, pen) and imported (arcs, S / Q / T curves):
   the Type tool on the outline makes area type and every line stays inside; the path reader understands every SVG command exactly */
(async()=>{const H=await L.open({page:{viewport:{width:1366,height:768}}}),pg=H.pg,M=pg.mouse,R0=H.R;
const P=await pg.evaluate(()=>{objs.slice().forEach(o=>o.g.remove());objs=[];sel=new Set();draw();return{px,py,z}}),W=(x,y)=>[R0.x+x*P.z+P.px,R0.y+y*P.z+P.py];
const res=[];
for(const [name,tool,a,b] of [['ellipse','l',[220,160],[400,340]],['star','sr',[300,250],[300,150]],['rect','m',[220,180],[400,320]],['rounded rect','rr',[220,180],[400,320]],['pen shape','p',null,null],['arc circle (imported)',null,null,null],['imported S/Q/T blob',null,null,'q']]){
  await pg.evaluate(()=>{objs.slice().forEach(o=>o.g.remove());objs=[];sel=new Set();draw()});
  if(tool==='p'){await pg.evaluate(()=>setTool('p'));for(const q of [[220,180],[400,170],[420,330],[260,340]])await M.click(...W(...q));await M.click(...W(220,180));await pg.waitForTimeout(100)}
  else if(!tool){await pg.evaluate(q=>{add(q?'<path d="M200 250Q200 150 300 150T400 250S350 350 300 350S200 300 200 250Z" fill="none" stroke="#000"/>':'<path d="M400 250A100 100 0 1 0 200 250A100 100 0 1 0 400 250Z" fill="none" stroke="#000"/>');draw()},b)}
  else{await pg.evaluate(t=>setTool(t),tool);await M.move(...W(...a));await M.down();await M.move(...W(...b),{steps:6});await M.up();await pg.waitForTimeout(100)}
  await pg.evaluate(()=>{sel=new Set();setTool('v');draw()});
  const e=await pg.evaluate(()=>{const o=objs[objs.length-1];if(!o)return{err:'nothing drawn'};const pe=o.g.querySelector('path,rect,ellipse,polygon');if(!pe)return{err:'no shape element: '+o.g.innerHTML.slice(0,120)};const M2=world.getCTM().inverse().multiply(pe.getCTM()),q=pe.getPointAtLength(pe.getTotalLength()*.3),p=new DOMPoint(q.x,q.y).matrixTransform(M2);return{p:[p.x,p.y],tag:pe.tagName,d:(pe.getAttribute('d')||'').slice(0,60)}});
  if(e.err){res.push({name,err:e.err});continue}await pg.evaluate(()=>setTool('t'));await M.click(...W(...e.p));await pg.waitForTimeout(200);await pg.keyboard.type('Text flowing inside the shape, line after line, exactly inside its outline. '.repeat(3));await pg.keyboard.press('Escape');await pg.waitForTimeout(200);
  res.push(await pg.evaluate(([name,e])=>{const o=objs[objs.length-1],tx=o.g.querySelector('text');if(!tx)return{name,tag:e.tag,d:e.d,err:'NO TEXT CREATED',objs:objs.length};const fr=o.g.querySelector('path[data-tpath]')||o.g.querySelector('path,rect,ellipse');if(!fr)return{name,tag:e.tag,kind:tx.getAttribute('data-kind'),err:'text made, but as '+tx.getAttribute('data-kind')+' (not inside the shape)',objs:objs.length,objHtml:objs.map(q=>q.g.innerHTML.slice(0,90))};
    const tm=tx.getCTM(),fm=fr.getCTM().inverse();let n=0,out=0;const ys=new Set();for(let i=0;i<tx.getNumberOfChars();i++){let b;try{b=tx.getExtentOfChar(i)}catch(_){continue}if(!(b.width>0))continue;n++;ys.add(Math.round(b.y));for(const q of[[b.x+.5,b.y+b.height*.5],[b.x+b.width-.5,b.y+b.height*.5]]){const s=new DOMPoint(q[0],q[1]).matrixTransform(tm).matrixTransform(fm);if(!fr.isPointInFill(new DOMPoint(s.x,s.y))){out++;break}}}
    return{name,tag:e.tag,kind:tx.getAttribute('data-kind'),glyphs:n,outside:out,lines:ys.size}},[name,e]))}
let bad=0;const ok=(n,c,x)=>{console.log((c?'PASS ':'FAIL ')+n+(x!==undefined&&!c?' '+JSON.stringify(x):''));if(!c)bad++};
res.forEach(r=>ok('area type inside: '+r.name,!r.err&&r.kind==='area'&&r.glyphs>60&&r.outside===0&&r.lines>=3,r));
const dev=await pg.evaluate(()=>{const D=['M10 80 C40 10 65 10 95 80 S150 150 180 80','M10 80 q42.5 -70 85 0 t85 0 t50 30','M230 80 a45 45 0 1 1 90 0 a45 45 0 1 1 -90 0z','M300 200 A60 30 30 1 0 400 250','M20 20 s20 40 40 0 s20 -40 40 0'];
  const ns='http://www.w3.org/2000/svg',sv=document.createElementNS(ns,'svg');document.body.appendChild(sv);let mx=0,nul=0;D.forEach(d=>{const S=parseD(d);if(!S){nul++;return}const a=document.createElementNS(ns,'path'),b=document.createElementNS(ns,'path');a.setAttribute('d',d);b.setAttribute('d',spD(S));sv.append(a,b);
   const La=a.getTotalLength(),Lb=b.getTotalLength(),B=[];for(let j=0;j<=300;j++){const q=b.getPointAtLength(Lb*j/300);B.push([q.x,q.y])}for(let i=0;i<=60;i++){const p=a.getPointAtLength(La*i/60);let best=1e9;for(const q of B)best=Math.min(best,Math.hypot(p.x-q[0],p.y-q[1]));mx=Math.max(mx,best)}});sv.remove();return{mx,nul}});
ok('the path reader understands S / Q / T / A (relative too) exactly',dev.nul===0&&dev.mx<0.75,dev);
ok('no page errors',!H.errs.length,H.errs);await H.b.close();process.exit(bad?1:0)})();
