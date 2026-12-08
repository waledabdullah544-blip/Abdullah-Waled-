const L=require('./lib.js');(async()=>{const H=await L.open(),pg=H.pg;const errs=[];pg.on('pageerror',e=>errs.push(e.message));
const r=await pg.evaluate((SEED)=>{let seed=SEED;const R=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};const out=[];
 const shape=()=>{const k=Math.floor(R()*6),cx=150+R()*200,cy=150+R()*200,s=50+R()*90;
  if(k===0)return'<ellipse cx="'+cx+'" cy="'+cy+'" rx="'+s+'" ry="'+(s*(.5+R()))+'" transform="rotate('+Math.round(R()*90)+' '+cx+' '+cy+')" fill="#2cc"/>';
  if(k===1){let d='';const n=5;for(let i=0;i<2*n;i++){const a=i*Math.PI/n,rr=i%2?s*.45:s;d+=(i?'L':'M')+(cx+rr*Math.cos(a)).toFixed(2)+' '+(cy+rr*Math.sin(a)).toFixed(2)}return'<path d="'+d+'Z" fill="#c2c"/>'}
  if(k===2)return'<circle cx="'+cx+'" cy="'+cy+'" r="'+s+'" fill="#cc2"/>';
  if(k===3)return'<rect x="'+(cx-s)+'" y="'+(cy-s/2)+'" width="'+2*s+'" height="'+s+'" fill="#2c2"/>';
  if(k===4){const x0=cx-s*1.5,y0=cy+(R()-.5)*s,x1=cx+s*1.5,y1=cy+(R()-.5)*s;return'<path d="M'+x0+' '+y0+'C'+(x0+s)+' '+(y0-s)+' '+(x1-s)+' '+(y1+s)+' '+x1+' '+y1+'" fill="none" stroke="#000"/>'}
  let d='M'+(cx-s)+' '+cy;for(let i=1;i<=6;i++)d+='Q'+(cx-s+i*s/3-s/6).toFixed(1)+' '+(cy+(i%2?-1:1)*s*.8).toFixed(1)+' '+(cx-s+i*s/3).toFixed(1)+' '+cy;return'<path d="'+d+'L'+(cx+s)+' '+(cy+s)+'L'+(cx-s)+' '+(cy+s)+'Z" fill="#c22"/>'};
 const tp=document.createElementNS('http://www.w3.org/2000/svg','path');tp.setAttribute('fill-rule','evenodd');world.appendChild(tp);
 const inD=(d,x,y)=>{tp.setAttribute('d',d);return tp.isPointInFill(new DOMPoint(x,y))};
 const inObjs=(x,y)=>{const W=world.getCTM();return objs.filter(o=>[...o.g.querySelectorAll('path,ellipse,circle,rect,polygon')].some(el=>{if((el.getAttribute('fill')||'')==='none'||!el.isPointInFill)return false;const m=W.inverse().multiply(el.getCTM()).inverse();const q=new DOMPoint(x,y).matrixTransform(m);return el.isPointInFill(q)}))};
 for(let t=0;t<+(window.NT||80);t++){objs.slice().forEach(o=>o.g.remove());objs.length=0;const n=2+Math.floor(R()*3),hs=[];for(let i=0;i<n;i++){hs.push(shape());add(hs[i])}sel=new Set(objs);commit();draw();
  let C;try{C=SBX.cache()}catch(e){out.push({t,err:'faces '+e.message});continue}
  if(!C.faces.length)continue;const kind=R()<.5?'merge':'del';const pick=C.faces.filter(()=>R()<.5);if(!pick.length)pick.push(C.faces[0]);
  const fd=C.faces.map(f=>f.d),pk=new Set(pick.map(f=>C.faces.indexOf(f)));
  const pts=[];for(let x=0;x<500;x+=7)for(let y=0;y<500;y+=7){const fi=fd.findIndex(d=>inD(d,x+.37,y+.53));if(fi>=0)pts.push([x+.37,y+.53,fi])}
  const before=new Map(pts.map(p=>[p,inObjs(p[0],p[1]).length]));
  try{SBX.apply(kind,pick)}catch(e){out.push({t,err:e.message});continue}
  let bad=0,badS=[];const made=kind==='merge'?objs[objs.length-1]:null;
  for(const p of pts){const I=inObjs(p[0],p[1]);const picked=pk.has(p[2]);
   const was=before.get(p)>0;
   if(kind==='del'){if(picked&&I.length){bad++;badS.push(['delLeft',p])}if(!picked&&was&&!I.length){bad++;badS.push(['lost',p])}if(!picked&&!was&&I.length){bad++;badS.push(['new',p])}}
   else{if(picked&&I.length!==1){bad++;badS.push([I.length?'multi':'hole',p])}if(!picked&&was&&!I.length){bad++;badS.push(['lost',p])}}}
  if(bad>Math.max(1,pts.length*.004))out.push({t,kind,bad,n:pts.length,ex:badS.slice(0,3),pk:[...pk],nf:fd.length,lostF:[...new Set(badS.map(b=>b[1][2]))].map(i=>fd[i]),res:objs.map(o=>[...o.g.querySelectorAll('path')].map(p=>p.getAttribute('d')).join('|')),hs})}
 tp.remove();return out},+(process.argv[3]||11));
console.log((r.length||errs.length?'FAIL':'PASS')+' shape builder merge/delete keeps every area (fuzz) fails='+r.length,errs.slice(0,3));require('fs').writeFileSync(process.argv[2]||'/dev/null',JSON.stringify(r,null,1));r.forEach(x=>console.log(x.t,x.kind,x.bad,x.pk.length,x.nf));await H.b.close()})();
