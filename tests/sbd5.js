const L=require('./lib.js');
/* build 296: Shape Builder against GROUND TRUTH - the browser's own isPointInFill on the real drawn elements (rounded corners, transforms, arcs, Q/T curves, self-crossing paths), before and after split / merge / delete */
(async()=>{const H=await L.open({page:{viewport:{width:1366,height:768}}}),pg=H.pg;let bad=0;const ok=(n,c,x)=>{console.log((c?'PASS ':'FAIL ')+n+(x!==undefined&&!c?' '+JSON.stringify(x):''));if(!c)bad++};
const res1=await pg.evaluate(()=>{
 const GT=(o,x,y)=>{const wm=world.getCTM();for(const e of o.g.querySelectorAll('path,rect,ellipse,circle,polygon,polyline')){if(e.closest('defs,[data-clipmask]'))continue;const m=e.getCTM().inverse().multiply(wm),q=new DOMPoint(x,y).matrixTransform(m);if(e.isPointInFill(q))return 1}return 0};
 const cases={
  'rounded rect + circle':['<rect x="100" y="100" width="150" height="120" rx="30" ry="30" fill="#c33"/>','<ellipse cx="250" cy="160" rx="60" ry="60" fill="#33c"/>'],
  'rect rotated by transform attr':['<rect x="100" y="100" width="150" height="80" transform="rotate(25 175 140)" fill="#c33"/>','<ellipse cx="230" cy="160" rx="60" ry="50" fill="#33c"/>'],
  'group transform on o.g (scaled)':null,
  'path with relative + arc commands':['<path d="M100 120 a60 60 0 1 0 120 0 a60 60 0 1 0 -120 0z" fill="#c33"/>','<path d="m150 90 h120 v100 h-120 z" fill="#33c"/>'],
  'quadratic + smooth curves':['<path d="M100 200 Q160 60 220 200 T340 200 Z" fill="#c33"/>','<rect x="150" y="120" width="140" height="60" fill="#33c"/>'],
  'evenodd star (self-crossing)':['<path d="M200 80 L250 240 L110 140 L290 140 L150 240 Z" fill-rule="evenodd" fill="#c33"/>','<ellipse cx="200" cy="170" rx="70" ry="40" fill="#33c"/>'],
  'nonzero star (self-crossing)':['<path d="M200 80 L250 240 L110 140 L290 140 L150 240 Z" fill="#c33"/>','<ellipse cx="200" cy="170" rx="70" ry="40" fill="#33c"/>'],
  'ellipse with transform':['<ellipse cx="180" cy="160" rx="80" ry="40" transform="rotate(40 180 160)" fill="#c33"/>','<rect x="150" y="100" width="120" height="120" fill="#33c"/>'],
 };
 const out={};
 for(const [name,list] of Object.entries(cases)){
  objs.slice().forEach(o=>o.g.remove());objs=[];
  if(!list){const a=add('<rect x="0" y="0" width="100" height="100" fill="#c33"/>');a.m={sx:1.5,sy:.8,tx:120,ty:110};apply(a);const b=add('<ellipse cx="240" cy="160" rx="60" ry="60" fill="#33c"/>');}
  else list.forEach(m=>add(m));
  sel=new Set(objs);
  /* ground truth first (before Shape Builder touches the DOM) */
  const pts=[];for(let x=60.37;x<380;x+=1.7)for(let y=50.41;y<300;y+=1.7)pts.push([x,y,objs.map(o=>GT(o,x,y)).join('')]);
  let faces;try{faces=SBX.faces(SBX.src())}catch(e){out[name]='THROW '+e;continue}
  const fp=faces.map(f=>new Path2D(f.d)),cx=document.createElement('canvas').getContext('2d');
  let miss=0,extra=0,multi=0,tot=0;const sig=new Map();
  pts.forEach(([x,y,g])=>{const inF=[];fp.forEach((p,i)=>{if(cx.isPointInPath(p,x,y,'evenodd'))inF.push(i)});const any=g.includes('1');if(!any){if(inF.length)extra++;return}tot++;if(!inF.length){miss++;return}if(inF.length>1){multi++;return}const m=sig.get(inF[0])||new Map();m.set(g,(m.get(g)||0)+1);sig.set(inF[0],m)});
  let mixed=0;sig.forEach(m=>{const v=[...m.values()].sort((a,b)=>b-a);mixed+=v.slice(1).reduce((a,b)=>a+b,0)});
  out[name]={faces:faces.length,tot,miss,extra,multi,mixed};
 }return out});
for(const [k,v] of Object.entries(res1)){const bad=typeof v==='string'||v.miss>v.tot*.004||v.extra>v.tot*.004||v.multi>v.tot*.004||v.mixed>v.tot*.004;ok('regions match what the browser draws: '+k,!bad,v)}

const res6=await pg.evaluate(()=>{
 const GT=(L,x,y)=>{const wm=world.getCTM();return L.map(o=>{for(const e of o.g.querySelectorAll('path,rect,ellipse,circle,polygon,polyline')){if(e.closest('defs,[data-clipmask]'))continue;const m=e.getCTM().inverse().multiply(wm),q=new DOMPoint(x,y).matrixTransform(m);if(e.isPointInFill(q))return 1}return 0})};
 const sets={
  'rounded rect + circle':['<rect x="100" y="100" width="150" height="120" rx="30" ry="30" fill="#c33"/>','<ellipse cx="250" cy="160" rx="60" ry="60" fill="#33c"/>'],
  'rotated rect + ellipse':['<rect x="100" y="100" width="150" height="80" transform="rotate(25 175 140)" fill="#c33"/>','<ellipse cx="230" cy="160" rx="60" ry="50" fill="#33c"/>'],
  'arc path + rect':['<path d="M100 120 a60 60 0 1 0 120 0 a60 60 0 1 0 -120 0z" fill="#c33"/>','<path d="m150 90 h120 v100 h-120 z" fill="#33c"/>'],
  'venn 3':['<ellipse cx="150" cy="140" rx="70" ry="70" fill="#c33"/>','<ellipse cx="210" cy="140" rx="70" ry="70" fill="#33c"/>','<ellipse cx="180" cy="190" rx="70" ry="70" fill="#3c3"/>'],
  'aligned rects':['<rect x="100" y="100" width="100" height="100" fill="#c33"/>','<rect x="150" y="100" width="100" height="100" fill="#33c"/>','<rect x="125" y="150" width="100" height="100" fill="#3c3"/>']};
 const out=[];
 for(const [name,list] of Object.entries(sets))for(const op of ['split','merge','del','mergeAll']){
  objs.slice().forEach(o=>o.g.remove());objs=[];list.forEach(m=>add(m));sel=new Set(objs);setTool('sbd');
  const F=SBX.cache().faces;const fp=F.map(f=>new Path2D(f.d)),cx=document.createElement('canvas').getContext('2d');
  // choose faces: split = the face with most cover; merge = first two faces that share a cover; del = an overlap face
  let hit;const byCover=F.slice().sort((a,b)=>b.sig.length-a.sig.length);
  if(op==='split')hit=[byCover[0]];else if(op==='del')hit=[byCover[0]];else if(op==='mergeAll')hit=F.slice();else hit=[byCover[0],F.find(f=>f!==byCover[0]&&f.sig.some(i=>byCover[0].sig.includes(i)))].filter(Boolean);
  const hitIx=new Set(hit.map(f=>F.indexOf(f)));
  const pts=[];for(let x=60.37;x<330;x+=2.1)for(let y=60.41;y<300;y+=2.1){const g=GT(objs,x,y);if(!g.includes(1))continue;let fi=-1;fp.forEach((p,i)=>{if(cx.isPointInPath(p,x,y,'evenodd'))fi=i});pts.push([x,y,fi])}
  const n0=objs.length;SBX.apply(op==='mergeAll'?'merge':op,hit);
  const made=op==='del'?null:objs.find(o=>!list.some(()=>false))&&null;
  let lost=0,shown=0,dbl=0,notOne=0;
  pts.forEach(([x,y,fi])=>{const g=GT(objs,x,y),c=g.reduce((a,b)=>a+b,0);const inHit=hitIx.has(fi);
    if(op==='del'&&inHit){if(c)shown++;return}if(!c)lost++;/* build 302: overlaps that were not used stay as drawn (Illustrator); a region you used belongs to exactly one shape */if(c>1&&inHit)dbl++});
  out.push({name,op,n0,n1:objs.length,pts:pts.length,lost,deletedStillShown:shown,doubled:dbl})}
 return out});
res6.forEach(r=>{const b=r.lost>r.pts*.004||r.deletedStillShown>r.pts*.004||r.doubled>r.pts*.004;ok('result is exact: '+r.name+' / '+r.op,!b,r)});

console.log('errs',H.errs);console.log(bad?'FAILED '+bad:'ALL OK');await H.b.close()})();
