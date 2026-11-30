const {chromium}=require('playwright');
exports.open=async(o)=>{const b=await chromium.launch(o&&o.launch),pg=await b.newPage(Object.assign({viewport:{width:1500,height:900}},o&&o.page));const errs=[];
pg.on('pageerror',e=>errs.push(String(e)));
await pg.goto('file://'+require('path').resolve(__dirname,'../masar.html'));await pg.waitForTimeout(700);
/* no Home screen for the tests: set from the page, then reload. Not with addInitScript - touching localStorage in an init script makes Chromium (file://) drop the page's later
   localStorage writes on the next reload (dock layout, cloud session, shortcuts... were "lost" by the tests, never in the app) */
if(!(o&&o.home)){const need=await pg.evaluate(()=>{try{if(localStorage.getItem('masar.home.start')==null){localStorage.setItem('masar.home.start','0');return true}}catch(_){}return false});if(need){await pg.waitForTimeout(300);await pg.reload();await pg.waitForTimeout(700)}}
await pg.evaluate(()=>{});const r=await pg.evaluate(()=>{const c=document.getElementById('cv').getBoundingClientRect();return{x:c.left,y:c.top,w:c.width,h:c.height}});
const H={pg,b,errs,R:r,
 key:async k=>{await pg.keyboard.press(k);await pg.waitForTimeout(40)},
 // canvas-relative coords
 drag:async(x0,y0,x1,y1,mods=[])=>{for(const m of mods)await pg.keyboard.down(m);await pg.mouse.move(r.x+x0,r.y+y0);await pg.mouse.down();await pg.mouse.move(r.x+(x0+x1)/2,r.y+(y0+y1)/2,{steps:4});await pg.mouse.move(r.x+x1,r.y+y1,{steps:6});await pg.mouse.up();for(const m of mods.slice().reverse())await pg.keyboard.up(m);await pg.waitForTimeout(60)},
 click:async(x,y,mods=[])=>{for(const m of mods)await pg.keyboard.down(m);await pg.mouse.click(r.x+x,r.y+y);for(const m of mods.slice().reverse())await pg.keyboard.up(m);await pg.waitForTimeout(60)},
 state:()=>pg.evaluate(()=>({tool,n:objs.length,sel:sel.size,o:objs.map(o=>{const b=wbox(o);return{t:[...o.g.querySelectorAll('*')].map(e=>e.tagName).join(','),x:+(b.x*z+px).toFixed(1),y:+(b.y*z+py).toFixed(1),w:+(b.w*z).toFixed(1),h:+(b.h*z).toFixed(1)}})})),
 reset:async()=>{await pg.evaluate(()=>{objs.slice().forEach(o=>o.g.remove());objs=[];sel=new Set();dsSel=new Set();commit();draw()})}};
return H};
