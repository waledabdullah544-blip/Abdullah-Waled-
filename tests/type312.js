const L=require('./lib.js');
/* build 312: area type lines keep their measured width even when the browser draws the font wider (zoomed out / hinted / minimum font size): every glyph stays inside the shape;
   the text selection band covers the glyphs; Vertical Type on a Path stacks upright characters along the path */
(async()=>{const H=await L.open({page:{viewport:{width:1366,height:768}}}),pg=H.pg,M=pg.mouse,R0=H.R;let bad=0;const ok=(n,c,x)=>{console.log((c?'PASS ':'FAIL ')+n+(c?'':' '+JSON.stringify(x)));if(!c)bad++};
const P=await pg.evaluate(()=>{objs.slice().forEach(o=>o.g.remove());objs=[];sel=new Set();draw();return{px,py,z}}),W=(x,y)=>[R0.x+x*P.z+P.px,R0.y+y*P.z+P.py];
await pg.addStyleTag({content:'#layer text{letter-spacing:1.2px!important}'});
for(const [name,tool,a,b] of [['ellipse','l',[220,160],[400,340]],['star','sr',[300,250],[300,130]],['rect','m',[200,150],[420,330]]]){
  await pg.evaluate(()=>{objs.slice().forEach(o=>o.g.remove());objs=[];sel=new Set();draw()});
  await pg.evaluate(t=>setTool(t),tool);await M.move(...W(...a));await M.down();await M.move(...W(...b),{steps:6});await M.up();await pg.waitForTimeout(100);
  await pg.evaluate(()=>{sel=new Set();setTool('v');draw()});
  const e=await pg.evaluate(()=>{const o=objs[objs.length-1];const pe=o.g.querySelector('path,rect,ellipse,polygon');const M2=world.getCTM().inverse().multiply(pe.getCTM()),q=pe.getPointAtLength(pe.getTotalLength()*.3),p=new DOMPoint(q.x,q.y).matrixTransform(M2);return[p.x,p.y]});
  await pg.evaluate(()=>setTool('t'));await M.click(...W(...e));await pg.waitForTimeout(200);await pg.keyboard.insertText('Lorem ipsum dolor sit amet, consectetuer adipiscing elit, sed diam nonummy nibh euismod tincidunt ut laoreet dolore magna aliquam erat volutpat. نص عربي داخل الشكل. '.repeat(2));
  await pg.keyboard.press('Escape');await pg.waitForTimeout(200);
  const r=await pg.evaluate(()=>{const o=objs[objs.length-1],tx=o.g.querySelector('text'),fr=o.g.querySelector('path[data-tpath="frame"]');const tm=tx.getCTM(),fm=fr.getCTM().inverse();let n=0,out=0;
    for(let i=0;i<tx.getNumberOfChars();i++){if(/\s/.test(tx.textContent[i]||''))continue;let A,B;try{A=tx.getStartPositionOfChar(i);B=tx.getEndPositionOfChar(i)}catch(_){continue}n++;
      for(const q of [[Math.min(A.x,B.x)+.4,A.y-1],[Math.max(A.x,B.x)-.4,A.y-1]]){const s=new DOMPoint(q[0],q[1]).matrixTransform(tm).matrixTransform(fm);if(!fr.isPointInFill(new DOMPoint(s.x,s.y))){out++;break}}}return{n,out}});
  ok('area type stays inside the '+name+' when the browser draws the font wider',r.n>40&&r.out===0,r)}
/* selection band */
await pg.evaluate(()=>{objs.slice().forEach(o=>o.g.remove());objs=[];sel=new Set();setTool('t');draw()});await M.click(...W(150,200));await pg.waitForTimeout(150);await pg.keyboard.insertText('Select this text please');
const hl=await pg.evaluate(()=>{ted.selectionStart=7;ted.selectionEnd=16;tedCaret();const hp=[...tcar().querySelectorAll('path')].filter(p=>(p.getAttribute('fill')||'')!=='none');const hb=hp[hp.length-1].getBoundingClientRect();const t=ted_s.o.g.querySelector('text'),m=t.getScreenCTM();
  const a=new DOMPoint(t.getStartPositionOfChar(7).x,t.getStartPositionOfChar(7).y).matrixTransform(m),b=new DOMPoint(t.getEndPositionOfChar(15).x,t.getEndPositionOfChar(15).y).matrixTransform(m),fs=12*z;
  return{l:hb.left-a.x,r:hb.right-b.x,top:a.y-hb.top,bot:hb.bottom-a.y,fs}});
await pg.keyboard.press('Escape');
ok('the selection band starts and ends at the selected glyphs',Math.abs(hl.l)<1&&Math.abs(hl.r)<1,hl);
ok('the selection band covers the letters (above the caps, below the descenders)',hl.top>=hl.fs*.72&&hl.top<=hl.fs*1.1&&hl.bot>=hl.fs*.2&&hl.bot<=hl.fs*.45,hl);
/* vertical type on a path */
await pg.addStyleTag({content:'#layer text{letter-spacing:0!important}'});
await pg.evaluate(()=>{objs.slice().forEach(o=>o.g.remove());objs=[];sel=new Set();add('<path d="M100 300L600 300" fill="none" stroke="#000"/>');setTool('vtp');draw()});
await M.click(...W(100.5,300));await pg.waitForTimeout(150);await pg.keyboard.insertText('ABCDEF');await pg.keyboard.press('Escape');await pg.waitForTimeout(150);
const v=await pg.evaluate(()=>{const t=objs[0].g.querySelector('text');const r=[];for(let i=0;i<t.getNumberOfChars();i++){const e=t.getExtentOfChar(i);r.push({rot:t.getRotationOfChar(i),cx:e.x+e.width/2,cy:e.y+e.height/2})}return{kind:t.getAttribute('data-kind'),vert:t.hasAttribute('data-vert'),r}});
const steps=v.r.slice(1).map((q,i)=>q.cx-v.r[i].cx);
ok('Vertical Type on a Path: every character is turned upright to the path (-90°)',v.vert&&v.r.length===6&&v.r.every(q=>Math.abs(q.rot+90)<1),v);
ok('Vertical Type on a Path: the characters are stacked one em apart along the path',steps.every(s=>Math.abs(s-12)<1.5),steps);
ok('no page errors',!H.errs.length,H.errs);await H.b.close();process.exit(bad?1:0)})();
