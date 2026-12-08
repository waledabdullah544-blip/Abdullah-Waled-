/* Object ▸ Image Adjustments (Photoshop's Image ▸ Adjustments) on a placed photo: exact pixel results at full resolution, live preview, Cancel puts the photo back, one undo step */
const L=require('./lib.js');
(async()=>{const H=await L.open(),pg=H.pg;let bad=0;const ok=(n,c,x)=>{console.log((c?'PASS ':'FAIL ')+n+(x?' '+x:''));if(!c)bad++};
await pg.evaluate(()=>{const c=document.createElement('canvas');c.width=1600;c.height=1000;const x=c.getContext('2d');
  for(let i=0;i<256;i++){x.fillStyle='rgb('+i+','+i+','+i+')';x.fillRect(i*6,0,6,500)}x.fillStyle='rgb(200,60,40)';x.fillRect(0,500,800,500);x.fillStyle='rgb(90,110,100)';x.fillRect(800,500,800,500);
  const o=add('<image href="'+c.toDataURL('image/png')+'" x="40" y="40" width="400" height="250" preserveAspectRatio="none"/>');sel=new Set([o]);commit();draw()});
const px=(pts)=>pg.evaluate(async pts=>{const im=objs[0].g.querySelector('image'),I=new Image();await new Promise(r=>{I.onload=r;I.src=im.getAttribute('href')});const c=document.createElement('canvas');c.width=I.naturalWidth;c.height=I.naturalHeight;const x=c.getContext('2d');x.drawImage(I,0,0);
  return{w:c.width,h:c.height,p:pts.map(([a,b])=>[...x.getImageData(a,b,1,1).data].slice(0,3))}},pts);
const G=v=>[v*6+3,250];/* the grey ramp: column of grey v */
const h0=await pg.evaluate(()=>hi),src0=await pg.evaluate(()=>objs[0].g.querySelector('image').getAttribute('href'));
/* Levels 50 / 1.0 / 200: 50→0, 200→255, 125→128 */
await pg.evaluate(()=>imgAdj.run('lv',{ib:50,iw:200}));let r=await px([G(50),G(200),G(125),G(20)]);
ok('Levels maps the input black / white points exactly',r.p[0][0]===0&&r.p[1][0]===255&&Math.abs(r.p[2][0]-128)<=1&&r.p[3][0]===0,JSON.stringify(r.p));
ok('the result keeps the photo\'s full resolution',r.w===1600&&r.h===1000,r.w+'x'+r.h);
ok('one undo step',await pg.evaluate(h=>hi===h+1,h0));
await pg.keyboard.press('Control+z');await pg.waitForTimeout(200);
ok('undo puts the original photo back',await pg.evaluate(s=>objs[0].g.querySelector('image').getAttribute('href')===s,src0));
/* Brightness/Contrast 0/0 is exact identity; Hue/Saturation -100 makes greys */
await pg.evaluate(()=>imgAdj.run('bc',{b:0,c:0}));r=await px([G(37),G(201),[100,700]]);
ok('Brightness/Contrast at 0 changes nothing',r.p[0].every(v=>v===37)&&r.p[1].every(v=>v===201)&&r.p[2].join()==='200,60,40',JSON.stringify(r.p));
await pg.evaluate(()=>imgAdj.run('bc',{b:60,c:40}));r=await px([G(0),G(255),G(64),G(128)]);
ok('Brightness/Contrast keeps black and white, brightens the midtones',r.p[0][0]===0&&r.p[1][0]===255&&r.p[2][0]>64,JSON.stringify(r.p));
await pg.keyboard.press('Control+z');await pg.keyboard.press('Control+z');await pg.waitForTimeout(200);
await pg.evaluate(()=>imgAdj.run('hs',{s:-100}));r=await px([[100,700],[1200,700],G(90)]);
ok('Hue/Saturation -100 turns colours grey and leaves greys alone',r.p.every(c=>c[0]===c[1]&&c[1]===c[2])&&r.p[2][0]===90,JSON.stringify(r.p));
await pg.keyboard.press('Control+z');await pg.waitForTimeout(200);
await pg.evaluate(()=>imgAdj.run('hs',{s:60}));r=await px([G(90),[100,700]]);
ok('Hue/Saturation +60 saturates colours, greys stay grey',r.p[0].every(v=>v===90)&&(r.p[1][0]-r.p[1][2])>(200-40),JSON.stringify(r.p));
await pg.keyboard.press('Control+z');await pg.waitForTimeout(200);
/* Curves: a monotone curve through the points */
const cv=await pg.evaluate(()=>{const L=imgAdj.curveLut([[0,0],[64,40],[128,200],[255,255]]);let mono=true;for(let i=1;i<256;i++)if(L[i]<L[i-1])mono=false;return{a:L[64],b:L[128],c:L[255],mono}});
ok('Curves pass exactly through their points and never fold back',cv.a===40&&cv.b===200&&cv.c===255&&cv.mono,JSON.stringify(cv));
/* Auto Tone stretches a dull photo to the full range */
await pg.evaluate(()=>imgAdj.run('lv',{ob:60,ow:190}));await pg.evaluate(()=>imgAdj.quick('at'));r=await px([G(0),G(255)]);
ok('Auto Tone stretches a flat photo back to black and white',r.p[0][0]<=3&&r.p[1][0]>=252,JSON.stringify(r.p));
await pg.keyboard.press('Control+z');await pg.keyboard.press('Control+z');await pg.waitForTimeout(200);
/* the dialog from the Object menu: live preview, Cancel restores exactly */
await pg.locator('#mbar button:text-is("Object")').click();await pg.locator('.mdd .mi',{hasText:'Image Adjustments'}).first().hover();await pg.waitForTimeout(200);
await pg.locator('.mdd .mi:not(.has)',{hasText:'Levels…'}).first().click();await pg.waitForTimeout(400);
await pg.evaluate(()=>{const i=document.querySelector('.fxm input[data-k="ib"]');i.value=80;i.dispatchEvent(new Event('input',{bubbles:true}))});await pg.waitForTimeout(900);
ok('the dialog previews live on the canvas',await pg.evaluate(()=>/^blob:/.test(objs[0].g.querySelector('image').getAttribute('href'))));
const hb=await pg.evaluate(()=>hi);await pg.locator('.fxm button',{hasText:'Cancel'}).click();await pg.waitForTimeout(300);
ok('Cancel puts the photo back exactly, no undo step',await pg.evaluate(([s,h])=>objs[0].g.querySelector('image').getAttribute('href')===s&&hi===h,[src0,hb]));
/* OK applies from the original at full resolution */
await pg.locator('#mbar button:text-is("Object")').click();await pg.locator('.mdd .mi',{hasText:'Image Adjustments'}).first().hover();await pg.waitForTimeout(200);
await pg.locator('.mdd .mi:not(.has)',{hasText:'Levels…'}).first().click();await pg.waitForTimeout(300);
await pg.evaluate(()=>{const i=document.querySelector('.fxm input[data-k="ib"]');i.value=50;i.dispatchEvent(new Event('input',{bubbles:true}));const j=document.querySelector('.fxm input[data-k="iw"]');j.value=200;j.dispatchEvent(new Event('input',{bubbles:true}))});await pg.waitForTimeout(700);
await pg.locator('.fxm button',{hasText:'OK'}).click();for(let i=0;i<30&&!(await pg.evaluate(()=>/^data:/.test(objs[0].g.querySelector('image').getAttribute('href'))&&hi>0));i++)await pg.waitForTimeout(100);await pg.waitForTimeout(300);
r=await px([G(50),G(200),G(125)]);
ok('OK applies the same exact result at full resolution',r.w===1600&&r.p[0][0]===0&&r.p[1][0]===255&&Math.abs(r.p[2][0]-128)<=1,JSON.stringify(r));
/* Photoshop shortcuts only in Masar Photo */
await pg.keyboard.press('Control+z');await pg.waitForTimeout(200);await pg.evaluate(()=>{sel=new Set([objs[0]]);draw()});
await pg.keyboard.press('Control+l');await pg.waitForTimeout(300);
ok('in Masar Vector Ctrl+L does not open Levels',!(await pg.evaluate(()=>!!document.querySelector('.fxm'))));
console.log('errs',H.errs);console.log(bad||H.errs.length?'FAILED '+bad:'ALL OK');await H.b.close();process.exit(bad?1:0)})();
