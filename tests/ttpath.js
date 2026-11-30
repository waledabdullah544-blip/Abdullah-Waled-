const L=require('./lib.js');
/* build 307: Touch Type on type on a path (Illustrator): click one character -> its own box; drag moves only that character along / off the path; the rest stays on the path */
(async()=>{const H=await L.open({page:{viewport:{width:1366,height:768}}}),pg=H.pg;let bad=0;const ok=(n,c,x)=>{console.log((c?'PASS ':'FAIL ')+n+(x!==undefined&&!c?' '+JSON.stringify(x):''));if(!c)bad++};
await pg.keyboard.press('l');await H.drag(250,150,550,450,['Shift']);await pg.keyboard.press('v');
await pg.evaluate(()=>setTool('tp'));await pg.waitForTimeout(150);
const b=await pg.evaluate(()=>{const b=wbox(objs[0]);return{x:b.x*z+px,y:b.y*z+py,w:b.w*z,h:b.h*z}});
await H.click(b.x+b.w/2,b.y+1);await pg.waitForTimeout(300);await pg.keyboard.type('lately plain matte dark',{delay:15});await pg.waitForTimeout(200);await pg.keyboard.press('Escape');await pg.waitForTimeout(200);
ok('type on a path made',await pg.evaluate(()=>objs.length===1&&!!objs[0].g.querySelector('textPath')));
await pg.evaluate(()=>{z=3;view();draw();const t=objs[0].g.querySelector('text'),e=t.getExtentOfChar(7),q=new DOMPoint(e.x+e.width/2,e.y+e.height/2).matrixTransform(t.getScreenCTM()),r=cv.getBoundingClientRect();px+=r.left+400-q.x;py+=r.top+300-q.y;view();draw()});await pg.evaluate(()=>setTool('tt'));await pg.waitForTimeout(100);
const pos=()=>pg.evaluate(()=>{const t=objs[0].g.querySelector('text'),n=t.getNumberOfChars(),o=[];for(let i=0;i<n;i++){const p=t.getStartPositionOfChar(i);o.push([+p.x.toFixed(1),+p.y.toFixed(1)])}return o});
const P0=await pos();
/* screen point of the middle of character 7 ('p') */
const c=await pg.evaluate(()=>{const t=objs[0].g.querySelector('text'),e=t.getExtentOfChar(7),m=t.getScreenCTM(),q=new DOMPoint(e.x+e.width/2,e.y+e.height/2).matrixTransform(m),r=cv.getBoundingClientRect();return{x:q.x-r.left,y:q.y-r.top}});
console.log(JSON.stringify(c),await pg.evaluate(([x,y])=>{const r=cv.getBoundingClientRect();const e=document.elementFromPoint(x+r.left,y+r.top);return e&&(e.tagName+'#'+e.id+'.'+e.getAttribute('class'))},[c.x,c.y]));await H.click(c.x,c.y);await pg.waitForTimeout(150);
ok('a click selects ONE character (Touch Type box)',await pg.evaluate(()=>!!TTSEL&&TTSEL.idx===7&&!!document.querySelector('#selg [data-ttw="rot"]')),await pg.evaluate(()=>TTSEL&&TTSEL.idx));
await H.drag(c.x,c.y,c.x+25,c.y-30);await pg.waitForTimeout(200);
const P1=await pos();const moved=P1.map((p,i)=>Math.hypot(p[0]-P0[i][0],p[1]-P0[i][1])>0.5?i:-1).filter(i=>i>=0);
ok('only that character moved, the rest stays on the path',moved.length===1&&moved[0]===7,{moved});
ok('it moved by the drag (about 39 px)',Math.abs(Math.hypot(P1[7][0]-P0[7][0],P1[7][1]-P0[7][1])-Math.hypot(25,30)/await pg.evaluate(()=>z))<4,[P0[7],P1[7]]);
ok('the text is still editable path type (no outlines)',await pg.evaluate(()=>!!objs[0].g.querySelector('textPath')&&objs[0].g.querySelector('text').textContent.replace(/\s+/g,' ').includes('lately plain matte dark')));
/* rotate handle */
const rh=await pg.evaluate(()=>{const h=document.querySelector('#selg [data-ttw="rot"]').getBoundingClientRect(),r=cv.getBoundingClientRect();return{x:h.left+h.width/2-r.left,y:h.top+h.height/2-r.top}});
await H.drag(rh.x,rh.y,rh.x+30,rh.y+10);await pg.waitForTimeout(150);
ok('the rotate handle turns that character',await pg.evaluate(()=>{const tt=JSON.parse(objs[0].g.querySelector('text').getAttribute('data-tt')||'{}');return tt[7]&&Math.abs(tt[7].r||0)>5}));
const P2=await pos();ok('rotating keeps the other characters in place',P2.every((p,i)=>i===7||Math.hypot(p[0]-P0[i][0],p[1]-P0[i][1])<0.5));
await pg.keyboard.press('Control+z');await pg.keyboard.press('Control+z');await pg.waitForTimeout(200);
const P3=await pos();ok('undo puts the character back',Math.hypot(P3[7][0]-P0[7][0],P3[7][1]-P0[7][1])<0.6,[P0[7],P3[7]]);
ok('no page errors',!H.errs.length,H.errs);
await pg.screenshot({path:'/tmp/claude-0/-home-user-Abdullah-Waled-/cde29aa8-aa8d-5f5f-a8e2-859061e24c77/scratchpad/ttp.png'});
await H.b.close();process.exit(bad?1:0)})();
