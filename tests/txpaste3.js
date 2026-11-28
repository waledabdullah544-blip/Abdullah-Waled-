const L=require('./lib.js');
/* build 292: paste from the menus while typing goes into the text (no second object); the long-word line flow; the pen/curvature cursor does not flicker; text widths are linear */
(async()=>{const H=await L.open({page:{viewport:{width:1366,height:768}}}),pg=H.pg;let bad=0;const ok=(n,c,x)=>{console.log((c?'PASS ':'FAIL ')+n+(x!==undefined&&!c?' '+JSON.stringify(x):''));if(!c)bad++};
await pg.context().grantPermissions(['clipboard-read','clipboard-write']);const R=H.R,M=pg.mouse,X=x=>R.x+x,Y=y=>R.y+y;
// an old object on the internal clipboard
await pg.keyboard.press('t');await H.drag(100,60,400,200);await pg.keyboard.type('Old copied text');await pg.keyboard.press('Escape');
await pg.keyboard.press('Control+a');await pg.keyboard.press('Control+c');await pg.keyboard.press('Control+Shift+a');
await pg.evaluate(()=>navigator.clipboard.writeText('Lorem from the web'));
// 1) right-click > Paste while typing in a new area box
await pg.keyboard.press('t');await H.drag(250,300,700,500);await pg.waitForTimeout(200);
await M.click(X(400),Y(350),{button:'right'});await pg.waitForTimeout(150);
const items=await pg.evaluate(()=>[...document.querySelectorAll('.cxm button')].map(b=>b.textContent));
ok('right-click while typing shows the type menu (Cut, Copy, Paste, Select All)',['Cut','Copy','Paste','Select All'].every(n=>items.some(t=>t.startsWith(n)))&&!items.some(t=>t.startsWith('Group')),items);
await pg.evaluate(()=>[...document.querySelectorAll('.cxm button')].find(b=>/^Paste/.test(b.textContent)).click());await pg.waitForTimeout(300);
let s=await pg.evaluate(()=>({ed:!!ted_s,v:ted.value,n:objs.length}));
ok('right-click Paste puts the words in the box and keeps typing - no second object',s.ed&&s.v==='Lorem from the web'&&s.n===2,s);
// 2) Edit > Paste / Select All / Cut while typing
await pg.click('#mbEdit');await pg.waitForTimeout(100);
await pg.evaluate(()=>[...document.querySelectorAll('.mdd button')].find(b=>/^Paste/.test(b.textContent)).click());await pg.waitForTimeout(300);
s=await pg.evaluate(()=>({ed:!!ted_s,v:ted.value,n:objs.length}));
ok('Edit > Paste while typing inserts at the caret',s.ed&&s.v==='Lorem from the webLorem from the web'&&s.n===2,s);
await M.click(X(400),Y(350),{button:'right'});await pg.evaluate(()=>[...document.querySelectorAll('.cxm button')].find(b=>/^Select All/.test(b.textContent)).click());
await M.click(X(400),Y(350),{button:'right'});await pg.evaluate(()=>[...document.querySelectorAll('.cxm button')].find(b=>/^Cut/.test(b.textContent)).click());await pg.waitForTimeout(300);
s=await pg.evaluate(async()=>({ed:!!ted_s,v:ted.value,c:await navigator.clipboard.readText()}));
ok('Select All + Cut from the menu cut the text to the clipboard',s.ed&&s.v===''&&s.c==='Lorem from the webLorem from the web',s);
await pg.keyboard.press('Control+v');await pg.waitForTimeout(200);await pg.keyboard.press('Escape');
s=await pg.evaluate(()=>objs.map(o=>o.g.querySelector('text').getAttribute('data-raw')));
ok('after Escape: exactly the old text and the pasted text',s.length===2&&s[0]==='Old copied text'&&s[1]==='Lorem from the webLorem from the web',s);
// 3) outside typing, Paste still pastes the copied object
await pg.keyboard.press('v');await pg.keyboard.press('Control+v');await pg.waitForTimeout(200);
ok('Ctrl+V outside typing still pastes the copied object',await pg.evaluate(()=>objs.length===3));
// 4) a long word in a pen shape flows on the next lines, no empty gap
await pg.evaluate(()=>{objs.slice().forEach(o=>o.g.remove());objs=[];commit();draw();z=1.48;view()});
await pg.keyboard.press('p');
await M.move(X(150),Y(150));await M.down();await M.move(X(250),Y(110),{steps:5});await M.up();
await M.move(X(650),Y(300));await M.down();await M.move(X(700),Y(380),{steps:5});await M.up();
await M.move(X(400),Y(420));await M.down();await M.move(X(250),Y(380),{steps:5});await M.up();
await M.move(X(150),Y(150));await M.down();await M.up();await pg.keyboard.press('Control+Shift+a');
// 5) pen cursor: the class is not removed and re-added on every move
const fl=await pg.evaluate(()=>{setTool('p');window.__cl=0;const mo=new MutationObserver(ms=>{__cl+=ms.length});mo.observe(cv,{attributes:true,attributeFilter:['class']});window.__mo=mo;return 1});
for(let i=0;i<20;i++){await M.move(X(300+i*9),Y(500+Math.sin(i/3)*30));await pg.waitForTimeout(16)}
ok('the pen cursor does not flicker while hovering',await pg.evaluate(()=>{__mo.disconnect();return __cl<=2}),await pg.evaluate(()=>__cl));
await pg.evaluate(()=>setTool('at'));
const pt=await pg.evaluate(()=>{const p=objs[0].g.querySelector('path'),q=p.getPointAtLength(p.getTotalLength()*.3),s=new DOMPoint(q.x,q.y).matrixTransform(p.getScreenCTM());return[s.x,s.y]});
await M.click(pt[0],pt[1]);await pg.waitForTimeout(200);await pg.keyboard.type('m'.repeat(70),{delay:2});await pg.waitForTimeout(300);
const a=await pg.evaluate(()=>{const o=objs[0],t=o.g.querySelector('text'),f=o.g.querySelector('path[data-tpath]'),Rr=areaRings(f.getAttribute('d'));const ts=[...t.querySelectorAll('tspan')].filter(x=>x.textContent);
  const ys=ts.map(x=>+x.getAttribute('y')),lead=+(ys[1]-ys[0]).toFixed(2);let inside=true;ts.forEach(x=>{const y=+x.getAttribute('y'),x0=+x.getAttribute('x'),x1=x0+x.getComputedTextLength(),I=scanX(Rr,y-6).concat(scanX(Rr,y+2));if(!scanX(Rr,y-6).some(v=>v[0]-.5<=x0&&x1<=v[1]+.5))inside=false});
  return{n:ts.length,chars:ts.map(x=>x.textContent).join('').length,even:ys.every((y,i)=>i===0||Math.abs(y-ys[i-1]-lead)<.01),inside}});
ok('a long word in a pen shape: every letter shows on consecutive lines, all inside the shape',a.chars===70&&a.even&&a.inside,a);
await pg.keyboard.press('Escape');
// 6) measured widths are linear in the size (no small-size hinting)
const lin=await pg.evaluate(()=>{const w=s=>mkMW(s,FAM,{})('Masar mmmm'),r=w(12)/w(120);return Math.abs(r-.1)<1e-6});
ok('text measures scale linearly with the size',lin);
console.log('errs',H.errs);console.log(bad?'FAILED '+bad:'ALL OK');await H.b.close()})();
