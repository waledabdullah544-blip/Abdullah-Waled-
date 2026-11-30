const L=require('./lib.js');
/* build 307: Alt with the Paintbrush / Blob Brush / Pencil (option on) = Smooth tool while held (Illustrator); letting Alt go during the smoothing drag returns after the drag; Pen with Alt keeps drawing */
(async()=>{const H=await L.open({page:{viewport:{width:1366,height:768}}}),pg=H.pg;let bad=0;const ok=(n,c,x)=>{console.log((c?'PASS ':'FAIL ')+n+(x!==undefined&&!c?' '+JSON.stringify(x):''));if(!c)bad++};
const wavy=async(y)=>{await pg.mouse.move(H.R.x+200,H.R.y+y);await pg.mouse.down();for(let i=1;i<=40;i++)await pg.mouse.move(H.R.x+200+i*8,H.R.y+y+((i%2)?9:-9));await pg.mouse.up();await pg.waitForTimeout(120)};
const anchors=()=>pg.evaluate(()=>{const o=objs[objs.length-1];return o?(getSP(o.g.querySelector('path'))||[]).reduce((a,s)=>a+s.pts.length,0):0});
for(const [t,key] of [['br','b'],['bb','Shift+b']]){
  await L.open;await pg.evaluate(()=>{objs.slice().forEach(o=>o.g.remove());objs=[];sel=new Set();commit();draw()});
  await pg.keyboard.press(key);await pg.waitForTimeout(80);ok(t+': tool picked',await pg.evaluate(t=>tool===t,t));
  await wavy(250);const a0=await anchors();
  await pg.keyboard.down('Alt');await pg.waitForTimeout(60);ok(t+': holding Alt = Smooth tool',await pg.evaluate(()=>tool==='sm'));
  if(t==='br'){await pg.mouse.move(H.R.x+200,H.R.y+250);await pg.mouse.down();for(let i=1;i<=40;i++)await pg.mouse.move(H.R.x+200+i*8,H.R.y+250);
    await pg.keyboard.up('Alt');await pg.waitForTimeout(40);ok(t+': letting Alt go during the drag keeps smoothing until the mouse is up',await pg.evaluate(()=>tool==='sm'));
    await pg.mouse.up();await pg.waitForTimeout(120);ok(t+': after the drag the Paintbrush is back',await pg.evaluate(()=>tool==='br'));
    const a1=await anchors();ok('br: the stroke got smoother (fewer anchors)',a1>0&&a1<=a0,{a0,a1})}
  else{await pg.keyboard.up('Alt');await pg.waitForTimeout(60);ok(t+': releasing Alt brings the tool back',await pg.evaluate(t=>tool===t,t))}
}
/* Pencil: the option "Alt key toggles to Smooth Tool" */
await pg.evaluate(()=>{PCO.altSm=1});await pg.keyboard.press('n');await wavy(400);await pg.keyboard.down('Alt');await pg.waitForTimeout(50);
ok('pencil (option on): Alt = Smooth',await pg.evaluate(()=>tool==='sm'));await pg.keyboard.up('Alt');await pg.waitForTimeout(50);ok('pencil back after Alt',await pg.evaluate(()=>tool==='pc'));
/* Pen: Alt pressed between clicks does not break the path */
await pg.evaluate(()=>{objs.slice().forEach(o=>o.g.remove());objs=[];sel=new Set();commit();draw()});await pg.keyboard.press('p');
await H.click(200,500);await H.click(300,520);await pg.keyboard.down('Alt');await pg.keyboard.up('Alt');await H.drag(400,500,440,460);await H.click(520,520);await pg.keyboard.press('Escape');await pg.waitForTimeout(100);
const pn=await pg.evaluate(()=>({n:objs.length,a:objs[0]?getSP(objs[0].g.querySelector('path'))[0].pts.length:0,tool}));
ok('pen: Alt between clicks keeps one path with all anchors',pn.n===1&&pn.a===4&&pn.tool==='p',pn);
ok('no page errors',!H.errs.length,H.errs);
await H.b.close();process.exit(bad?1:0)})();
