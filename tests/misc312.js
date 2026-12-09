const L=require('./lib.js');
/* build 312: rename the document from its tab (double-click), Outline mode draws circles as outlines and selects them by their edge only */
(async()=>{const H=await L.open(),pg=H.pg,M=pg.mouse,R0=H.R;let bad=0;const ok=(n,c,x)=>{console.log((c?'PASS ':'FAIL ')+n+(c?'':' '+JSON.stringify(x)));if(!c)bad++};
await pg.dblclick('#tab');await pg.keyboard.press('Control+A');await pg.keyboard.type('Logo Final');await pg.keyboard.press('Enter');
let r=await pg.evaluate(()=>[window.DOCNAME,window.DOCNAMED,document.getElementById('tab').textContent]);ok('double-click the tab, type, Enter: the document is renamed',r[0]==='Logo Final'&&r[1]===true&&/^Logo Final @/.test(r[2]),r);
await pg.dblclick('#tab');await pg.keyboard.type('xx');await pg.keyboard.press('Escape');
r=await pg.evaluate(()=>[window.DOCNAME,document.getElementById('tab').textContent]);ok('Escape keeps the old name',r[0]==='Logo Final'&&/^Logo Final @/.test(r[1]),r);
await pg.dblclick('#tab');await pg.keyboard.press('Control+A');await pg.keyboard.type('a/b:c');await pg.keyboard.press('Enter');
r=await pg.evaluate(()=>window.DOCNAME);ok('characters a file name cannot hold are dropped',r==='abc',r);
const P=await pg.evaluate(()=>{objs.slice().forEach(o=>o.g.remove());objs=[];add('<circle cx="300" cy="200" r="60" fill="#f00"/>');sel=new Set();cv.classList.add('outlv');setTool('v');view();draw();return{px,py,z}}),W=(x,y)=>[R0.x+x*P.z+P.px,R0.y+y*P.z+P.py];
r=await pg.evaluate(()=>{const s=getComputedStyle(document.querySelector('#layer circle'));return[s.fill,s.stroke]});ok('Outline: a circle is drawn as an outline',r[0]==='none'&&r[1]!=='none',r);
await M.click(...W(300,200));r=await pg.evaluate(()=>sel.size);ok('Outline: clicking inside the circle selects nothing',r===0,r);
await M.click(...W(240,200));r=await pg.evaluate(()=>sel.size);ok('Outline: clicking its edge selects it',r===1,r);
await pg.evaluate(()=>{add('<image x="400" y="300" width="120" height="80" href="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8DwHwAFBQIAX8jx0gAAAABJRU5ErkJggg=="/>');sel=new Set();draw()});
r=await pg.evaluate(()=>{const g=document.getElementById('oimg'),im=document.querySelector('#layer image');const b=g.firstElementChild&&g.firstElementChild.querySelector('rect');return{n:g.children.length,x:b&&+b.getAttribute('x'),w:b&&+b.getAttribute('width'),op:getComputedStyle(im).opacity,d:g.firstElementChild&&g.firstElementChild.querySelector('path').getAttribute('d')}});
ok('Outline: a placed image shows as its frame with an X',r.n===1&&r.x===400&&r.w===120&&r.op==='0'&&/^M400 300L520 380M520 300L400 380$/.test(r.d),r);
await pg.evaluate(()=>{objs[objs.length-1].m={a:1,b:0,c:0,d:1,e:30,f:10};});await pg.evaluate(()=>{const o=objs[objs.length-1];o.g.setAttribute('transform','translate(30 10)');draw()});
r=await pg.evaluate(()=>{const g=document.getElementById('oimg').firstElementChild;return g.getAttribute('transform')});{const v=(r.match(/-?[\d.e-]+/g)||[]).map(Number);ok('the frame follows the image when it moves',v.length===6&&Math.abs(v[4]-30)<1e-6&&Math.abs(v[5]-10)<1e-6,r)}
await pg.evaluate(()=>{cv.classList.remove('outlv');view()});r=await pg.evaluate(()=>[document.getElementById('oimg').children.length,getComputedStyle(document.querySelector('#layer image')).opacity]);ok('Preview: the image is back, no frame',r[0]===0&&r[1]==='1',r);
r=await pg.evaluate(()=>fileSVGString().includes('oimg'));ok('the frame is never exported',!r,r);
for(const [n,f] of [['Export As',()=>exportAsDlg(false)],['File Info',()=>{const it=[...document.querySelectorAll('.fxm')];it.forEach(x=>x.remove());dkModal('Test','<label>X<input value="1"></label>',[{t:'Cancel',c:1},{t:'OK',p:1}])}]]){
  await pg.evaluate(f);await pg.waitForTimeout(80);await pg.keyboard.press('Escape');await pg.waitForTimeout(80);r=await pg.evaluate(()=>document.querySelectorAll('.fxm').length);ok('Esc closes the '+n+' dialog (the hidden Layers / panel menus no longer take Esc)',r===0,r)}
ok('no page errors',!H.errs.length,H.errs);console.log(bad?'FAILED '+bad:'ALL PASS');await H.b.close();process.exit(bad?1:0)})();
