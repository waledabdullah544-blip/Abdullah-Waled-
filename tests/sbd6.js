const L=require('./lib.js');
/* build 302: Shape Builder on a real logo (overlapping circles, ring with a hole, letter with a hole, star, rotated rounded rect, pen curve with a stroke, scaled object):
   a chain of merge / delete / split steps, each checked against the browser's own drawing of the shapes before the step (isPointInFill):
   - every point shows the right colour after the step (used regions merged / deleted, everything else unchanged)
   - Alt+click on an overlap deletes ONLY the overlap (it used to delete the whole shape on top)
   - no slivers (regions under 2 square units) appear, and the anchors stay low (shared edges used to turn into hundreds of tiny pieces: 3195 anchors at the end) */
(async()=>{const H=await L.open({page:{viewport:{width:1366,height:768}}}),pg=H.pg,M=pg.mouse,R0=H.R;let bad=0;const ok=(n,c,x)=>{console.log((c?'PASS ':'FAIL ')+n+(x!==undefined&&!c?' '+JSON.stringify(x):''));if(!c)bad++};
const OPS=null;
const log=await pg.evaluate((OPS)=>{
 const X0=40,Y0=40,X1=520,Y1=400,ST=1.25;
 const els=o=>[...o.g.querySelectorAll('path,rect,ellipse,circle,polygon,polyline')].filter(e=>!e.closest('defs,[data-clipmask]')&&getComputedStyle(e).fill!=='none');
 const col=o=>{const e=els(o)[0];return e?getComputedStyle(e).fill:''};
 const mats=o=>{const wm=world.getCTM();return els(o).map(e=>[e,e.getCTM().inverse().multiply(wm)])};
 const grid=()=>{const M=objs.map(mats),pts=[];for(let y=Y0;y<Y1;y+=ST)for(let x=X0;x<X1;x+=ST){let s='',top=-1;M.forEach((m,i)=>{let inn=0;for(const[e,mm] of m){const q=new DOMPoint(x,y).matrixTransform(mm);if(e.isPointInFill(q)){inn=1;break}}s+=inn;if(inn)top=i});pts.push({x,y,s,top})}return pts};
 const NX=Math.ceil((X1-X0)/ST);
 const comps=G=>{const c=new Int32Array(G.length).fill(-1);let n=0;for(let i=0;i<G.length;i++){if(c[i]>=0||!G[i].s.includes('1'))continue;const st=[i];c[i]=n;while(st.length){const p=st.pop(),x=p%NX;for(const q of[x>0?p-1:-1,x<NX-1?p+1:-1,p-NX,p+NX]){if(q<0||q>=G.length||c[q]>=0||G[q].s!==G[p].s)continue;c[q]=n;st.push(q)}}n++}return c};
 const edge=G=>{const e=new Uint8Array(G.length);for(let i=0;i<G.length;i++){const x=i%NX;for(const q of[x>0?i-1:-1,x<NX-1?i+1:-1,i-NX,i+NX,i-NX-1,i-NX+1,i+NX-1,i+NX+1]){if(q>=0&&q<G.length&&G[q].s!==G[i].s){e[i]=1;break}}}return e};
 const idx=(x,y)=>Math.round((y-Y0)/ST)*NX+Math.round((x-X0)/ST);
 /* ---- logo ---- */
 objs.slice().forEach(o=>o.g.remove());objs=[];
 add('<ellipse cx="200" cy="210" rx="80" ry="80" fill="#e8590c"/>');                 //0 big circle L
 add('<ellipse cx="290" cy="210" rx="80" ry="80" fill="#1971c2"/>');                 //1 big circle R
 add('<ellipse cx="245" cy="135" rx="50" ry="50" fill="#2f9e44"/>');                 //2 top circle
 add('<path d="M330 120a45 45 0 1 0 90 0a45 45 0 1 0 -90 0zM350 120a25 25 0 1 0 50 0a25 25 0 1 0 -50 0z" fill-rule="evenodd" fill="#7048e8"/>'); //3 ring
 add('<path d="M90 330L140 230L190 330ZM125 310L155 310L140 280Z" fill-rule="evenodd" fill="#f08c00"/>'); //4 letter A with hole
 add('<path d="M380 230L395 275L442 275L404 302L418 347L380 320L342 347L356 302L318 275L365 275Z" fill="#e64980"/>'); //5 star
 add('<rect x="150" y="260" width="200" height="60" rx="18" transform="rotate(-12 250 290)" fill="#495057"/>'); //6 rotated rounded rect
 add('<path d="M100 120C140 60 230 80 210 160S120 200 100 120Z" fill="#fab005" stroke="#000" stroke-width="6"/>'); //7 pen blob with stroke
 {const o=add('<rect x="0" y="0" width="60" height="60" fill="#0ca678"/>');o.m={sx:1.4,sy:.9,tx:400,ty:150};apply(o)} //8 transformed object rect
 const names=['circL','circR','circTop','ring','A','star','rrect','blob','xrect'];objs.forEach((o,i)=>o.nm=names[i]);
 const log=[];
 const ops=OPS||[
  {k:'merge',pts:[[245,210],[245,170]],why:'lens + lens/top overlap'},
  {k:'del',pts:[[170,140]],why:'alt-click blob/circL overlap',dbg:[[170,140],[120,110],[180,100]]},
  {k:'split',pts:[[400,200]],why:'click ring/xrect overlap'},
  {k:'merge',pts:[[140,300],[200,290],[260,290],[320,280]],why:'drag across A, rrect, circles'},
  {k:'del',pts:[[375,120]],why:'click in ring hole (empty: nothing)'},
  {k:'merge',pts:[[245,200],[300,210],[350,210]],why:'merge again on merged result',dump:'circR'},
  {k:'del',pts:[[380,290],[400,330]],why:'alt-drag star pieces'},
  {k:'merge',pts:[[120,120],[200,150],[245,110]],why:'merge blob, circL, top'},
 ];
 for(const op of ops){sel=new Set(objs);SBC=null;
  const G=grid(),C=comps(G),E=edge(G),before=objs.map(col),n0=objs.length;
  {const CC=SBX.cache();log.push({step:op.why,faces:CC.faces.length,tiny:CC.faces.filter(f=>{const b=f.box;return (b[2]-b[0])*(b[3]-b[1])<4}).map(f=>f.sig.map(i=>CC.own[i].nm).join('+')+'@'+f.box.map(v=>v.toFixed(1)).join(','))})}
  const faces=[];op.pts.forEach(([x,y])=>{const f=SBX.at({x,y});if(f&&!faces.includes(f))faces.push(f)});
  const hitC=new Set(op.pts.map(([x,y])=>C[idx(x,y)]).filter(c=>c>=0));
  const styleTop=op.pts.map(([x,y])=>G[idx(x,y)]).find(g=>g&&g.top>=0);const mcol=styleTop?before[styleTop.top]:null;
  if(op.dbg){op.dbg.forEach(([x,y])=>{const g=G[idx(x,y)];const f=SBX.at({x,y});log.push({dbg:[x,y],sig:g&&g.s,top:g&&objs[g.top]&&objs[g.top].nm,face:f&&{src:f.src.nm,sig:f.sig.map(i=>SBX.cache().own[i].nm),box:f.box.map(Math.round)}})})}
  /* build 307: an enclosed empty area the drag passes through is a region too (Illustrator) - it joins the merge */
  const gapP=faces.filter(f=>!f.sig.length).map(f=>new Path2D(f.d)),gcx=document.createElement('canvas').getContext('2d');
  let err=null;try{if(faces.length)SBX.apply(op.k,faces)}catch(e){err=String(e&&e.stack||e).slice(0,300)}
  sel=new Set(objs);
  const A=grid(),after=objs.map(col);let wrong=0,ov=0,ex=[];
  for(let i=0;i<G.length;i++){if(E[i])continue;const g=G[i],a=A[i];let exp=null;
    if(g.top>=0){if(hitC.has(C[i]))exp=op.k==='del'?null:(op.k==='merge'?mcol:before[g.top]);else exp=before[g.top]}
    else if(op.k==='merge'&&gapP.some(q=>gcx.isPointInPath(q,g.x,g.y,'evenodd')))exp=mcol;
    const got=a.top>=0?after[a.top]:null;if(exp!==got){wrong++;if(ex.length<6)ex.push([g.x,g.y,exp,got])}
    if((a.s.match(/1/g)||[]).length>1)ov++}
  const anchors=objs.reduce((t,o)=>t+[...o.g.querySelectorAll('path')].reduce((u,p)=>u+((p.getAttribute('d')||'').match(/[MLCQAHVSZ]/gi)||[]).length,0),0);
  const per=objs.map(o=>(o.nm||'?')+'['+col(o).replace(/rgb\((\d+), (\d+), (\d+)\)/,(m,a,b,c)=>'#'+[a,b,c].map(v=>(+v).toString(16).padStart(2,'0')).join(''))+']:'+[...o.g.querySelectorAll('path')].reduce((u,p)=>u+((p.getAttribute('d')||'').match(/[MLCQAHVSZ]/gi)||[]).length,0)).join(' ');if(op.dump){objs.filter(o=>o.nm===op.dump).forEach(o=>{const d=o.g.querySelector('path').getAttribute('d');const segs=d.split(/(?=[LC])/).slice(1).map(x=>{const n=x.slice(1).trim().split(/[ ,]+/).map(Number);return [x[0],n[n.length-2],n[n.length-1]]});let p=null;const lens=[];const m=d.match(/^M([-\d.]+) ([-\d.]+)/);p=[+m[1],+m[2]];segs.forEach(s=>{lens.push(+Math.hypot(s[1]-p[0],s[2]-p[1]).toFixed(3));p=[s[1],s[2]]});const sm=[];{let q=[+m[1],+m[2]];segs.forEach(s=>{const l=Math.hypot(s[1]-q[0],s[2]-q[1]);if(l<3&&isFinite(l))sm.push(q.map(v=>Math.round(v)).join(','));q=[s[1],s[2]]})}log.push({where:sm.join(' '),d:d.slice(0,1800)});log.push({dump:op.dump,n:segs.length,tiny:lens.filter(l=>l<0.5).length,lens:lens.slice(0,60).join(' ')})})}
  log.push({per,op:op.k,why:op.why,faces:faces.length,hitComps:hitC.size,objs:n0+'->'+objs.length,wrongPx:wrong,overlapPx:ov,anchors,err,ex})}
 return log},OPS);
const steps=log.filter(r=>r.op),tiny=log.filter(r=>r.step&&r.tiny.length);
steps.forEach(r=>ok('logo step "'+r.why+'": every point right, no error',r.wrongPx===0&&!r.err,r));
ok('no slivers at any step',!tiny.length,tiny);
ok('anchors stay low after 8 steps (was 3195)',steps[steps.length-1].anchors<260,steps.map(r=>r.anchors));
const d2=log.find(r=>r.dbg&&r.dbg[0]===170);ok('the overlap is its own region after a merge (not the whole blob)',d2&&d2.face&&d2.face.sig.length===2,d2);
/* real mouse */
await pg.evaluate(()=>{objs.slice().forEach(o=>o.g.remove());objs=[];add('<ellipse cx="200" cy="210" rx="80" ry="80" fill="#e8590c"/>');add('<ellipse cx="290" cy="210" rx="80" ry="80" fill="#1971c2"/>');add('<ellipse cx="245" cy="135" rx="50" ry="50" fill="#2f9e44"/>');add('<path d="M100 120C140 60 230 80 210 160S120 200 100 120Z" fill="#fab005"/>');sel=new Set(objs);commit();draw();setTool('sbd')});
const P=await pg.evaluate(()=>({px,py,z})),W=(x,y)=>[R0.x+x*P.z+P.px,R0.y+y*P.z+P.py];
const at=(x,y)=>pg.evaluate(([x,y])=>{const wm=world.getCTM();let top=null;objs.forEach(o=>{for(const e of o.g.querySelectorAll('path,ellipse,rect')){const q=new DOMPoint(x,y).matrixTransform(e.getCTM().inverse().multiply(wm));if(e.isPointInFill(q)){top=e.getAttribute('fill');break}}});return top},[x,y]);
await M.move(...W(300,250));await pg.waitForTimeout(120);ok('hover highlights the region under the pointer',await pg.evaluate(()=>peng.querySelectorAll('path').length===1));
await M.move(...W(245,215));await M.down();await M.move(...W(245,190),{steps:5});await M.move(...W(245,168),{steps:5});await M.up();await pg.waitForTimeout(250);
ok('drag across lens + lens/top merges them (colour of the first region)',(await at(245,215))===(await at(245,168))&&(await at(245,168))!=='#2f9e44'&&(await at(300,250))==='#1971c2'&&(await at(150,250))==='#e8590c');
await pg.evaluate(()=>{sel=new Set(objs);draw()});
await pg.keyboard.down('Alt');await M.click(...W(170,140));await pg.keyboard.up('Alt');await pg.waitForTimeout(250);
ok('Alt+click on the blob/circle overlap deletes only the overlap: blob and circle stay',(await at(170,140))===null&&(await at(120,110))==='#fab005'&&(await at(150,250))==='#e8590c');
await pg.keyboard.press('Control+z');await pg.waitForTimeout(200);ok('undo brings the overlap back',(await at(170,140))!==null);
ok('no page errors',!H.errs.length,H.errs);
await H.b.close();process.exit(bad?1:0)})();
