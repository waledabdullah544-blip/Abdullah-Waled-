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
ok('no page errors',!H.errs.length,H.errs);console.log(bad?'FAILED '+bad:'ALL PASS');await H.b.close();process.exit(bad?1:0)})();
