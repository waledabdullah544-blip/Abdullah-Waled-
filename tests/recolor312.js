const L=require('./lib.js');
/* build 312: Edit ▸ Edit Colors ▸ Recolor Artwork… - lists the colours, maps each to a new one with live preview, Hue / Saturation / Brightness, fewer colours, Cancel restores, OK is one undo step */
(async()=>{const H=await L.open(),pg=H.pg;let bad=0;const ok=(n,c,x)=>{console.log((c?'PASS ':'FAIL ')+n+(c?'':' '+JSON.stringify(x)));if(!c)bad++};
const cols=()=>pg.evaluate(()=>objs.map(o=>{const e=o.g.firstElementChild;return(e.getAttribute('fill')||'')+'/'+(e.getAttribute('stroke')||'')}).join(' '));
await pg.evaluate(()=>{objs.slice().forEach(o=>o.g.remove());objs=[];add('<rect x="10" y="10" width="50" height="50" fill="#ff0000" stroke="#000000"/>');add('<rect x="80" y="10" width="50" height="50" fill="#ee1111"/>');add('<rect x="150" y="10" width="50" height="50" fill="#0000ff"/>');sel=new Set(objs);commit();draw();recolorArt([...sel])});
let r=await pg.evaluate(()=>[...__rcBox.querySelectorAll('.rcr')].map(x=>x.dataset.c));ok('lists every colour, most used first',r.length===4&&r.includes('#ff0000')&&r.includes('#000000')&&r.includes('#ee1111')&&r.includes('#0000ff'),r);
await pg.evaluate(()=>{const i=__rcBox.querySelector('[data-n="#0000ff"]');i.value='#00ff00';i.dispatchEvent(new Event('input',{bubbles:true}))});
r=await cols();ok('changing one colour previews live on the artwork',r==='#ff0000/#000000 #ee1111/ #00ff00/',r);
await pg.evaluate(()=>{const i=__rcBox.querySelector('[data-g=h]');i.value=180;i.dispatchEvent(new Event('input',{bubbles:true}))});
r=await cols();ok('Hue 180° turns red to cyan',/^#00ffff\/#000000/.test(r),r);
await pg.evaluate(()=>{const i=__rcBox.querySelector('[data-g=h]');i.value=0;const n=__rcBox.querySelector('[data-g=n]');n.value='2';n.dispatchEvent(new Event('change',{bubbles:true}))});
r=await cols();ok('Colors = 2: the two reds and the black merge with their nearest, 2 colours remain',new Set(r.split(/[ /]/).filter(Boolean)).size===2,r);
await pg.keyboard.press('Escape');r=await cols();ok('Cancel puts every colour back',r==='#ff0000/#000000 #ee1111/ #0000ff/',r);
const h0=await pg.evaluate(()=>hi);await pg.evaluate(()=>{recolorArt([...sel]);const i=__rcBox.querySelector('[data-n="#ff0000"]');i.value='#123456';i.dispatchEvent(new Event('input',{bubbles:true}));[...document.querySelectorAll('.fxm button')].find(b=>b.textContent==='OK').click()});
r=await cols();const h1=await pg.evaluate(()=>hi);ok('OK applies it as one undo step',r==='#123456/#000000 #ee1111/ #0000ff/'&&h1===h0+1,{r,h0,h1});
await pg.keyboard.press('Control+z');await pg.waitForTimeout(100);r=await cols();ok('Undo brings the old colours back',r==='#ff0000/#000000 #ee1111/ #0000ff/',r);
await pg.evaluate(()=>{recolorArt([...sel]);__rcBox.querySelector('[data-a=rnd]').click()});r=await cols();ok('Randomize Color Order shuffles the colours',r!=='#ff0000/#000000 #ee1111/ #0000ff/',r);await pg.keyboard.press('Escape');
ok('no page errors',!H.errs.length,H.errs);console.log(bad?'FAILED '+bad:'ALL PASS');await H.b.close();process.exit(bad?1:0)})();
