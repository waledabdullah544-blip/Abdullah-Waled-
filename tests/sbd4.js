const L=require('./lib.js');
/* build 293: Shape Builder accuracy - regions come from ONE planar arrangement (no step-by-step cutting, no rounding between steps):
   aligned / touching / near-aligned edges, tangents, holes, many shapes (fast + no lost area), imported circle/polygon, stroke-only lines are left alone, merge by mouse */
(async()=>{const H=await L.open({page:{viewport:{width:1366,height:768}}}),pg=H.pg;let bad=0;const ok=(n,c,x)=>{console.log((c?'PASS ':'FAIL ')+n+(x!==undefined&&!c?' '+JSON.stringify(x):''));if(!c)bad++};
const R=H.R,M=pg.mouse;
// pixel check of faces against the real coverage of the shapes
const check=(list)=>pg.evaluate(list=>{
  const toD=o=>{const f=boolFlat(o);return f.rings.map(r=>'M'+r.pts.map(p=>p[0].toFixed(5)+' '+p[1].toFixed(5)).join('L')+'Z').join('')};
  objs.slice().forEach(o=>o.g.remove());objs=[];list.forEach(m=>add(m));sel=new Set(objs);
  const t0=performance.now();const faces=SBX.faces(SBX.src()),ms=Math.round(performance.now()-t0);
  const srcs=objs.map(o=>({p:new Path2D(toD(o)),rule:o.g.querySelector('[fill-rule]')?'evenodd':'nonzero'})),fp=faces.filter(f=>f.sig.length).map(f=>new Path2D(f.d))/* build 307: enclosed empty areas (sig []) are regions too - not counted as extra */,cx=document.createElement('canvas').getContext('2d');
  let miss=0,extra=0,multi=0,tot=0;const sigs=new Map(),all=new Set();
  for(let x=60.37;x<420;x+=1.1)for(let y=40.41;y<330;y+=1.1){const sg=srcs.map(s=>cx.isPointInPath(s.p,x,y,s.rule)?1:0).join('');const inF=[];fp.forEach((p,i)=>{if(cx.isPointInPath(p,x,y,'evenodd'))inF.push(i)});
    if(!sg.includes('1')){if(inF.length)extra++;continue}tot++;all.add(sg);if(!inF.length){/* build 302: shapes closer than 0.03 snap together - a point right on an edge (within 0.05) is not a lost region */let nearE=false;for(let a=0;a<8&&!nearE;a++){const xx=x+0.05*Math.cos(a*Math.PI/4),yy=y+0.05*Math.sin(a*Math.PI/4);if(srcs.map(s=>cx.isPointInPath(s.p,xx,yy,s.rule)?1:0).join('')!==sg||fp.some(q=>cx.isPointInPath(q,xx,yy,'evenodd')))nearE=true}if(!nearE)miss++;continue}if(inF.length>1){multi++;continue}const m=sigs.get(inF[0])||new Map();m.set(sg,(m.get(sg)||0)+1);sigs.set(inF[0],m)}
  let mixed=0;sigs.forEach(m=>{const v=[...m.values()].sort((a,b)=>b-a);if(v.slice(1).reduce((a,b)=>a+b,0)>2)mixed++});
  return{faces:faces.length,sigs:all.size,tot,miss,extra,multi,mixed,ms}},list);
const good=r=>r.miss<=r.tot*.003&&r.extra<=8&&r.multi<=r.tot*.003&&!r.mixed&&r.faces>=r.sigs;
const rect=(x,y,w,h,f)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f||'#c33'}"/>`,ell=(cx,cy,rx,ry,f)=>`<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry||rx}" fill="${f||'#33c'}"/>`;
const cases={
 'rects sharing an edge':[rect(100,100,100,100),rect(200,100,100,100,'#33c')],
 'rects aligned on top and bottom':[rect(100,100,100,100),rect(150,100,100,100,'#33c')],
 'three aligned rects':[rect(100,100,100,100),rect(150,100,100,100,'#33c'),rect(125,100,100,100,'#3c3')],
 'identical shapes':[rect(100,100,100,100),rect(100,100,100,100,'#33c')],
 'a shape inside another touching its edge':[rect(100,100,150,150),rect(100,120,60,60,'#33c')],
 'edges 0.0005 apart (3-decimal rounding)':[rect(100,100,100,100),rect(150,100.0005,100,100,'#33c')],
 'edges 0.001 apart':[rect(100,100,100,100),rect(150,100.001,100,100,'#33c')],
 'corners 0.0004 apart':[rect(100,100,100,100),rect(150.0004,150.0004,100,100,'#33c')],
 'tangent circles':[ell(150,150,50),ell(250,150,50)],
 'circle inside a donut hole':[`<path d="M100 100H250V250H100Z M130 130V220H220V130Z" fill-rule="evenodd" fill="#c33"/>`,ell(175,175,25)],
 'venn of 3 circles':[ell(150,140,70,70,'#c33'),ell(210,140,70,70,'#33c'),ell(180,190,70,70,'#3c3')],
 'cross':[rect(100,150,200,40),rect(180,100,40,140,'#33c')],
 'many strips':[...Array(6)].map((_,i)=>rect(100+i*20,100,60,80+i*10,['#c33','#3c3','#33c','#cc3','#c3c','#3cc'][i])),
 'a compound shape over itself':[`<path d="M100 100H200V200H100Z M150 150H250V250H150Z" fill="#c33"/>`,ell(200,170,40,40)]};
for(const [n,l] of Object.entries(cases)){const r=await check(l);ok('regions are exact: '+n,good(r),r)}
// many shapes: exact and fast
const many=await pg.evaluate(()=>{let seed=99;const rnd=()=>{seed=(seed*1664525+1013904223)%4294967296;return seed/4294967296},Rr=(a,b)=>a+rnd()*(b-a),out=[];
  for(let i=0;i<24;i++){const cx=Rr(120,320),cy=Rr(100,240);if(i%3===0)out.push(`<ellipse cx="${cx}" cy="${cy}" rx="${Rr(30,70)}" ry="${Rr(30,70)}" fill="#c33"/>`);else if(i%3===1)out.push(`<rect x="${cx-40}" y="${cy-30}" width="${Rr(50,110)}" height="${Rr(40,90)}" fill="#33c"/>`);
   else{const k=6;let P=[];for(let j=0;j<k;j++){const a=j*2*Math.PI/k,rr=Rr(35,75);P.push([cx+rr*Math.cos(a),cy+rr*Math.sin(a)])}let d='M'+P[0].join(' ');for(let j=0;j<k;j++){const a=P[j],b=P[(j+1)%k],c=P[(j+2)%k],pr=P[(j+k-1)%k];d+=`C${a[0]+(b[0]-pr[0])*.25} ${a[1]+(b[1]-pr[1])*.25} ${b[0]-(c[0]-a[0])*.25} ${b[1]-(c[1]-a[1])*.25} ${b[0]} ${b[1]}`}out.push(`<path d="${d}Z" fill="#3c3"/>`)}}return out});
const r24=await check(many);ok('24 overlapping shapes: no region lost, none doubled',good(r24)&&r24.miss===0,r24);ok('24 overlapping shapes: regions in under 1.5 s (it took 12 s)',r24.ms<1500,r24.ms);
// shapes that came from SVG
const imp=await pg.evaluate(()=>{objs.slice().forEach(o=>o.g.remove());objs=[];add('<rect x="130" y="120" width="100" height="80" fill="#999"/>');add('<circle cx="150" cy="150" r="60" fill="#c33"/>');add('<polygon points="100,100 220,110 200,220 110,200" fill="#33c"/>');add('<polyline points="140,90 260,120 200,230" fill="#3c3" stroke="#000"/>');sel=new Set(objs);return{src:SBX.src().length,faces:SBX.faces(SBX.src()).length}});
ok('circle / polygon / polyline from SVG count as shapes',imp.src===4&&imp.faces>=8,imp);
// a stroke-only line is not a region and is NOT deleted by an operation
const ln=await pg.evaluate(()=>{objs.slice().forEach(o=>o.g.remove());objs=[];add('<rect x="100" y="100" width="100" height="100" fill="#c33"/>');add('<rect x="150" y="100" width="100" height="100" fill="#33c"/>');const l=add('<path d="M90 90L260 240" fill="none" stroke="#000" stroke-width="3"/>');sel=new Set(objs);setTool('sbd');
  const fs=SBX.cache().faces;SBX.apply('merge',[fs[0],fs[1]]);return{n:objs.length,line:objs.some(o=>o.g.querySelector('path[fill=none]'))}});
ok('merging regions leaves a selected stroke-only line alone',ln.line,ln);
// shapes that nothing happened to are left exactly as they were
const un=await pg.evaluate(()=>{objs.slice().forEach(o=>o.g.remove());objs=[];
  const A=add('<rect x="100" y="100" width="100" height="100" fill="#c33"/>'),B=add('<rect x="150" y="120" width="100" height="100" fill="#33c"/>'),F=add('<rect x="300" y="100" width="40" height="40" fill="#3c3"/>'),T=add('<rect x="170" y="140" width="30" height="30" fill="#fc0"/>');
  const fe=F.g.firstElementChild,te=T.g.firstElementChild,h0=fe.outerHTML;sel=new Set(objs);setTool('sbd');const fs=SBX.cache().faces;
  const lens=fs.find(f=>f.src===B&&f.sig.length===2&&f.sig.includes(0)&&f.sig.includes(1));SBX.apply('del',[lens]);
  return{n:objs.length,farSame:F.g.firstElementChild===fe&&fe.outerHTML===h0&&fe.tagName==='rect',topSame:T.g.firstElementChild===te}});
ok('deleting a region leaves unrelated shapes untouched (same element, still a live rectangle, not even converted while hovering)',un.farSame&&un.topSame&&un.n===4,un);
// by mouse: merge left+overlap, undo, redo, click-separate, alt-delete
await pg.evaluate(()=>{z=1;view();objs.slice().forEach(o=>o.g.remove());objs=[];add('<rect x="100" y="100" width="100" height="100" fill="#cc3333" stroke="#000" stroke-width="2"/>');add('<rect x="150" y="100" width="100" height="100" fill="#3333cc" stroke="#000" stroke-width="2"/>');sel=new Set(objs);commit();draw();setTool('sbd')});
const P=await pg.evaluate(()=>({px,py})),W=(x,y)=>[R.x+x+P.px,R.y+y+P.py];
const info=()=>pg.evaluate(()=>objs.map(o=>{const e=o.g.firstElementChild,b=wbox(o);return (e.getAttribute('fill')||'-')+':'+[b.x,b.y,b.w,b.h].map(v=>Math.round(v)).join(',')}));
await M.move(...W(120,150));await M.down();await M.move(...W(160,150),{steps:6});await M.move(...W(185,150),{steps:4});await M.up();await pg.waitForTimeout(250);
let a=await info();ok('dragging the left region and the overlap merges them with the first region\'s colour',a.length===2&&a.includes('#cc3333:100,100,100,100')&&a.includes('#3333cc:200,100,50,100'),a);
await pg.keyboard.press('Control+z');await pg.waitForTimeout(150);a=await info();ok('undo gives the two original shapes',a.length===2&&a[0].startsWith('#cc3333:100,100,100,100')&&a[1].startsWith('#3333cc:150,100,100,100'),a);
await pg.keyboard.press('Control+Shift+z');await pg.waitForTimeout(150);ok('redo repeats it',(await info()).length===2);await pg.keyboard.press('Control+z');await pg.waitForTimeout(150);
await M.click(...W(175,150));await pg.waitForTimeout(250);a=await info();ok('clicking the overlap separates it: 3 shapes, the overlap takes the top shape\'s colour',a.length===3&&a.filter(x=>x.startsWith('#3333cc')).length===2,a);await pg.keyboard.press('Control+z');await pg.waitForTimeout(150);
await pg.keyboard.down('Alt');await M.click(...W(175,150));await pg.keyboard.up('Alt');await pg.waitForTimeout(250);a=await info();ok('Alt+click deletes the overlap from both shapes',a.length===2&&a.includes('#cc3333:100,100,50,100')&&a.includes('#3333cc:200,100,50,100'),a);
// cutting lines (open stroke-only paths divide the shapes they cross) and Gap Detection
await pg.evaluate(()=>{z=1;view()});const P2=await pg.evaluate(()=>({px,py})),W2=(x,y)=>[R.x+x+P2.px,R.y+y+P2.py];
const setup=m=>pg.evaluate(m=>{objs.slice().forEach(o=>o.g.remove());objs=[];m.forEach(x=>add(x));sel=new Set(objs);commit();draw();setTool('sbd')},m);
const CC='<ellipse cx="200" cy="150" rx="60" ry="60" fill="#c33" stroke="#000" stroke-width="2"/>',H1='<path d="M100 150L300 150" fill="none" stroke="#000"/>',V1='<path d="M200 70L200 230" fill="none" stroke="#000"/>';
const cnt=async(m,gap)=>pg.evaluate(([m,gap])=>{objs.slice().forEach(o=>o.g.remove());objs=[];m.forEach(x=>add(x));sel=new Set(objs);setTool('sbd');SBX.opt('gap',!!gap);SBX.opt('gapLen','custom');SBX.opt('gapCustom',gap||0);const c=SBX.cache();SBX.opt('gap',false);return{faces:c.faces.length,cuts:c.cuts.length}},[m,gap]);
let c=await cnt([CC,H1]);ok('a line across a circle makes 2 regions',c.faces===2&&c.cuts===1,c);
c=await cnt([CC,H1,V1]);ok('two lines make 4 regions',c.faces===4,c);
c=await cnt([CC,'<path d="M180 150L230 150" fill="none" stroke="#000"/>']);ok('a line that ends inside the shape does not divide it',c.faces===1,c);
c=await cnt([CC,'<line x1="100" y1="150" x2="300" y2="150" stroke="#000"/>']);ok('an SVG <line> cuts too',c.faces===2,c);
const SH='<path d="M200 90L200 207" fill="none" stroke="#000"/>';
c=await cnt([CC,SH],0);ok('a line stopping 3 pt short of the edge does not divide (Gap Detection off)',c.faces===1,c);
c=await cnt([CC,SH],4);ok('Gap Detection 4 pt joins it to the edge: 2 regions',c.faces===2,c);
c=await cnt([CC,SH],2);ok('Gap Detection 2 pt is too small for a 3 pt gap',c.faces===1,c);
await setup([CC,H1]);await M.click(...W2(200,110));await pg.waitForTimeout(300);a=await info();
ok('clicking one half separates it: 2 halves + the line, the line is untouched',a.length===3&&a.filter(x=>x.startsWith('#c33')).length===2&&a.some(x=>x.startsWith('none:100,150,200,0')),a);await pg.keyboard.press('Control+z');await pg.waitForTimeout(150);
await setup([CC,H1,V1]);await M.click(...W2(170,120));await pg.waitForTimeout(300);a=await info();
ok('clicking one quarter: the other three stay separate shapes (they only met across the lines)',a.filter(x=>x.startsWith('#c33')).length===4&&a.filter(x=>x.startsWith('none')).length===2,a);await pg.keyboard.press('Control+z');await pg.waitForTimeout(150);
await pg.keyboard.down('Alt');await M.click(...W2(170,120));await pg.keyboard.up('Alt');await pg.waitForTimeout(300);a=await info();ok('Alt+click deletes one quarter',a.filter(x=>x.startsWith('#c33')).length===3,a);await pg.keyboard.press('Control+z');await pg.waitForTimeout(150);
await M.move(...W2(170,120));await M.down();await M.move(...W2(230,120),{steps:8});await M.up();await pg.waitForTimeout(300);a=await info();ok('dragging across two quarters merges them (the lines stay)',a.some(x=>x.startsWith('#c33:140,90,120,60'))&&a.filter(x=>x.startsWith('#c33')).length===3&&a.filter(x=>x.startsWith('none')).length===2,a);
console.log('errs',H.errs);console.log(bad?'FAILED '+bad:'ALL OK');await H.b.close()})();
