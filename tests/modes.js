const L=require('./lib.js');
/* build 309: Masar Vector / Masar Photo - each keeps its own document, undo and toolbar; dragging the selection onto the other button copies it there */
(async()=>{const H=await L.open({page:{viewport:{width:1366,height:768}}}),pg=H.pg;let bad=0;const ok=(n,c,x)=>{console.log((c?'PASS ':'FAIL ')+n+(x!==undefined&&!c?' '+JSON.stringify(x):''));if(!c)bad++};
await pg.keyboard.press('m');await H.drag(200,150,320,250);await H.drag(400,200,480,300);await pg.keyboard.press('v');
ok('starts in Vector',await pg.evaluate(()=>MODE.get()==='vector'&&document.querySelector('#mbmode [data-m=vector]').classList.contains('on')));
await pg.click('#mbmode [data-m=photo]');await pg.waitForTimeout(200);
ok('Photo has its own empty document',await pg.evaluate(()=>MODE.get()==='photo'&&objs.length===0&&document.querySelectorAll('#layer > g').length===0));
ok('Photo shows its own short toolbar',await pg.evaluate(()=>{const v=t=>{const b=document.querySelector('nav [data-t="'+t+'"]');return b&&b.offsetWidth>0};return v('mw')&&v('ey')&&!v('sbd')&&!v('bl')}));
await pg.keyboard.press('l');await H.drag(300,300,420,380);await pg.waitForTimeout(100);
ok('drawing in Photo',await pg.evaluate(()=>objs.length===1));
await pg.click('#mbmode [data-m=vector]');await pg.waitForTimeout(200);
ok('back in Vector: its two rectangles, not the Photo ellipse',await pg.evaluate(()=>objs.length===2&&!objs.some(o=>o.g.querySelector('ellipse')||/ell/.test(o.g.innerHTML))));
ok('Vector toolbar is back',await pg.evaluate(()=>{const b=document.querySelector('nav [data-t="sbd"]');return b&&b.offsetWidth>0}));
await pg.keyboard.press('Control+z');await pg.waitForTimeout(100);ok('Vector undo works on its own history',await pg.evaluate(()=>objs.length===1));
await pg.keyboard.press('Control+Shift+z');await pg.waitForTimeout(100);
/* drag a rectangle onto the Photo button */
const c=await pg.evaluate(()=>{const b=wbox(objs[0]);return{x:(b.x+b.w/2)*z+px,y:(b.y+b.h/2)*z+py}}),pb=await pg.evaluate(()=>{const r=document.querySelector('#mbmode [data-m=photo]').getBoundingClientRect();return{x:r.left+r.width/2,y:r.top+r.height/2}});
await pg.keyboard.press('v');await pg.mouse.move(H.R.x+c.x,H.R.y+c.y);await pg.mouse.down();await pg.mouse.move(H.R.x+c.x+20,H.R.y+c.y,{steps:4});await pg.mouse.move(pb.x,pb.y,{steps:15});
ok('the Photo button lights up as a drop target',await pg.evaluate(()=>document.querySelector('#mbmode [data-m=photo]').classList.contains('drop')));
await pg.mouse.up();await pg.waitForTimeout(400);
ok('dropping switches to Photo with a copy of the shape added',await pg.evaluate(()=>MODE.get()==='photo'&&objs.length===2&&sel.size===1));
await pg.click('#mbmode [data-m=vector]');await pg.waitForTimeout(200);
ok('the shape stayed where it was in Vector',await pg.evaluate(([x,y])=>{const b=wbox(objs[0]);return objs.length===2&&Math.abs((b.x+b.w/2)*z+px-x)<2&&Math.abs((b.y+b.h/2)*z+py-y)<2},[c.x,c.y]));
ok('no page errors',!H.errs.length,H.errs);
await H.b.close();process.exit(bad?1:0)})();
