const L=require('./lib.js');/* build 295: Artboard tool - control bar visible (not folded into the » menu), Properties shows the artboard, multi-select, smart-guide snapping, move with artwork, Alt+drag copy, resize, Delete, double-click options */
(async()=>{const H=await L.open({page:{viewport:{width:1366,height:768}}}),pg=H.pg;const M=pg.mouse;let bad=0;const ok=(n,c,x)=>{console.log((c?'PASS ':'FAIL ')+n+(x!==undefined&&!c?' '+JSON.stringify(x):''));if(!c)bad++};
await pg.evaluate(()=>{z=.4;px=120;py=120;view()});
const W=(x,y)=>pg.evaluate(([x,y])=>{const r=cv.getBoundingClientRect();return[r.left+px+x*z,r.top+py+y*z]},[x,y]);
const st=()=>pg.evaluate(()=>({a:ARTS.map(a=>[a.x,a.y,a.w,a.h]),abi:ABI,sel:abSelected().map(a=>a.n),o:objs.map(o=>[Math.round(o.m.tx),Math.round(o.m.ty)]),g:document.querySelectorAll('#peng line').length}));
const drag=async(a,b,mods)=>{const p=await W(...a),q=await W(...b);if(mods)for(const k of mods)await pg.keyboard.down(k);await M.move(...p);await M.down();await M.move(...q,{steps:10});await M.up();if(mods)for(const k of mods)await pg.keyboard.up(k);await pg.waitForTimeout(150)};
await pg.keyboard.press('m');await drag([100,100],[300,250]);await pg.keyboard.press('Shift+o');await pg.waitForTimeout(200);
await drag([900,0],[1300,300]);let s=await st();ok('drag on empty space creates artboard 2',s.a.length===2&&s.a[1][2]===400&&s.a[1][3]===300,s);
// move artboard 2 so its top is ~4px off artboard 1's top: it must snap to y=0 and show a guide
const p=await W(1100,150),q=await W(1100,162);await M.move(...p);await M.down();await M.move(...q,{steps:3});let mid=await st();await M.up();await pg.waitForTimeout(100);s=await st();ok('moving an artboard near another aligns its top (smart guide), guide shown while dragging',s.a[1][1]===0&&mid.g>=1,{a:s.a,g:mid.g});
// move artboard 1 with its artwork
await drag([400,300],[400,400]);s=await st();ok('dragging an artboard moves it WITH its artwork',s.a[0][1]===100&&s.o[0][1]===100,s);
// alt+drag copy
await drag([400,500],[1000,700],['Alt']);s=await st();ok('Alt+drag copies the artboard and its artwork',s.a.length===3&&s.o.length===2,s);
// ctrl+a, delete
await pg.keyboard.press('Control+a');await pg.waitForTimeout(100);s=await st();ok('Ctrl+A selects all artboards',s.sel.length===3,s);
await pg.keyboard.press('Escape');await pg.waitForTimeout(100);s=await st();ok('Esc with several selected keeps only the active one',s.sel.length===1,s);
// shift-click add, delete both
const c1=await W(1100,150),c2=await W(400,500);await M.click(...c1);await pg.keyboard.down('Shift');await M.click(...c2);await pg.keyboard.up('Shift');s=await st();ok('Shift+click adds an artboard to the selection',s.sel.length===2,s);
await pg.keyboard.press('Delete');await pg.waitForTimeout(150);s=await st();ok('Delete removes every selected artboard',s.a.length===1,s);
// resize via handle
const a=await pg.evaluate(()=>ARTS[0]);const h=await W(a.x+a.w,a.y+a.h/2);await M.move(...h);await M.down();const h2=await W(a.x+a.w+100,a.y+a.h/2);await M.move(...h2,{steps:6});await M.up();await pg.waitForTimeout(100);s=await st();ok('dragging the right handle resizes the artboard',s.a[0][2]>=895&&s.a[0][2]<=905,s);
// properties panel edits
await pg.fill('#pabw','500');await pg.dispatchEvent('#pabw','change');await pg.waitForTimeout(150);s=await st();ok('Properties panel edits the artboard width',s.a[0][2]===500,s);
await pg.fill('#abx0','50');await pg.dispatchEvent('#abx0','change');await pg.waitForTimeout(150);s=await st();ok('control bar X moves the artboard and its artwork',s.a[0][0]===50&&s.o.some(o=>o[0]===50),s);
await pg.click('#abpt');await pg.waitForTimeout(100);s=await st();ok('Portrait button',s.a[0][3]>s.a[0][2],s);
const dc=await W(300,300);await M.dblclick(...dc);await pg.waitForTimeout(300);ok('double-click on an artboard opens Artboard Options',/Artboard Options/.test(await pg.evaluate(()=>(document.querySelector('.fxb')||{}).innerText||'')));await pg.keyboard.press('Escape');await pg.waitForTimeout(150);
// look: no selection marks on the artwork, bar not collapsed
const look=await pg.evaluate(()=>({gold:[...document.querySelectorAll('#selg rect')].filter(r=>r.getAttribute('fill')==='#4F80FF'||r.hasAttribute('data-h')).length,more:document.getElementById('ctlmore').style.display,bar:Math.round(document.getElementById('abbar').getBoundingClientRect().width),align:getComputedStyle(document.getElementById('albar')).display}));
ok('no selection handles on the artwork in the Artboard tool',look.gold===0,look);ok('the control bar is visible, not folded into »',look.more==='none'&&look.bar>600,look);
console.log('errs',H.errs);console.log(bad?'FAILED '+bad:'ALL OK');await H.b.close()})();
