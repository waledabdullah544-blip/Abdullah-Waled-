const L=require('./lib.js');/* build 308 (#27): a drawn shape never disappears when its colour is set - 7 drawing tools x 5 ways to colour it */
let bad=0;(async()=>{const H=await L.open({page:{viewport:{width:1366,height:768}}});const pg=H.pg;
await pg.evaluate(()=>{DK.open('swatches');DK.open('color')});await pg.waitForTimeout(250);

const res=[];
const tools=[['rect','m',async()=>H.drag(300,200,400,300)],['ellipse','l',async()=>H.drag(300,200,400,300)],['polygon','po',async()=>H.drag(350,250,400,250)],['star','sr',async()=>H.drag(350,250,400,250)],['pen','p',async()=>{await H.click(300,200);await H.click(400,220);await H.click(350,300);await H.click(300,200)}],['pencil','pc',async()=>{await pg.mouse.move(H.R.x+300,H.R.y+200);await pg.mouse.down();for(let i=0;i<20;i++)await pg.mouse.move(H.R.x+300+i*5,H.R.y+200+Math.sin(i/3)*30);await pg.mouse.up()}],['brush','br',async()=>{await pg.mouse.move(H.R.x+300,H.R.y+200);await pg.mouse.down();for(let i=0;i<20;i++)await pg.mouse.move(H.R.x+300+i*5,H.R.y+200+i*2);await pg.mouse.up()}]];
const vis=()=>pg.evaluate(()=>{const o=objs[objs.length-1];if(!o)return{ok:false,why:'no object'};if(!o.g.isConnected)return{ok:false,why:'detached'};const b=o.g.getBBox();const e=fillables(o)[0];const f=e&&e.getAttribute('fill'),s=e&&e.getAttribute('stroke');const hid=o.g.style.display==='none'||getComputedStyle(o.g).visibility==='hidden'||+getComputedStyle(o.g).opacity===0;return{ok:b.width>0&&b.height>0&&!hid&&((f&&f!=='none')||(s&&s!=='none')),f,s,w:b.width,hid}});
for(const [nm,k,draw] of tools){await H.reset();await pg.keyboard.press('Escape');await pg.evaluate(k=>setTool(k),k);await pg.waitForTimeout(60);await draw();await pg.keyboard.press('Escape');await pg.waitForTimeout(100);
  await pg.evaluate(()=>{if(!sel.size&&objs.length)sel=new Set([objs[objs.length-1]]);draw()});
  const v0=await vis();
  // 1 swatches panel click on fill
  await pg.evaluate(()=>{FSA='fill'});await pg.click('#swxl .sc[data-id]:nth-child(8)').catch(e=>res.push(nm+' swatch click err'));await pg.waitForTimeout(100);const v1=await vis();
  // 2 Color panel stroke (X) then swatch
  await pg.click('#clS').catch(()=>{});await pg.click('#swxl .sc[data-id]:nth-child(12)').catch(()=>{});await pg.waitForTimeout(100);const v2=await vis();
  // 3 none fill via '/' key
  await pg.click('#clF').catch(()=>{});await pg.keyboard.press('/');await pg.waitForTimeout(100);const v3=await vis();
  // 4 swap fill/stroke
  await pg.keyboard.press('Shift+x');await pg.waitForTimeout(100);const v4=await vis();
  // 5 default colours
  await pg.keyboard.press('d');await pg.waitForTimeout(100);const v5=await vis();
  const all=[v0,v1,v2,v3,v4,v5];const okk=all.every(v=>v.ok);console.log((okk?'PASS ':'FAIL ')+nm+': stays visible after swatch fill, stroke swatch, None fill, swap, default colours'+(okk?'':' '+JSON.stringify(all)));if(!okk)bad++}
if(H.errs.length){bad++;console.log('FAIL page errors',H.errs)}await H.b.close();process.exit(bad?1:0)})();
