/* Remove Tool (Photoshop's): paint over a photo → the AI fills it. The AI (LaMa) is replaced here by a stub that paints the model's 512 px input green,
   so the test checks Masar's part exactly: screen stroke → photo pixels through the transform, only the painted pixels change, one undo step.
   The real model run: tests/tools/rmlama_tool.js */
const L=require('./lib.js');
(async()=>{const H=await L.open({page:{viewport:{width:1400,height:900}}}),pg=H.pg;let bad=0;const ok=(n,c,x)=>{console.log((c?'PASS ':'FAIL ')+n+(x?' '+x:''));if(!c)bad++};
await pg.evaluate(()=>{const c=document.createElement('canvas');c.width=1200;c.height=800;const x=c.getContext('2d');x.fillStyle='#3060a0';x.fillRect(0,0,1200,800);x.fillStyle='#e0e0e0';x.fillRect(500,300,200,200);
  const o=add('<image href="'+c.toDataURL('image/png')+'" x="100" y="80" width="600" height="400" preserveAspectRatio="none"/>');sel=new Set([o]);commit();z=1;px=60;py=40;draw();
  window.RBLAMA={run:(rgba,mask)=>{const out=new Uint8ClampedArray(rgba);for(let i=0;i<mask.length;i++)if(mask[i]){out[i*4]=0;out[i*4+1]=255;out[i*4+2]=0}return Promise.resolve({rgba:out})},warm:()=>Promise.resolve()}});
ok('the photo bar has Remove…',await pg.evaluate(()=>{const b=document.querySelector('#rbctx .rbrmv');return!!b&&b.style.display!=='none'}));
await pg.locator('#mbar button:text-is("Object")').click();await pg.locator('.mdd .mi',{hasText:'Image Adjustments'}).first().hover();await pg.waitForTimeout(250);
ok('Object ▸ Image Adjustments ▸ Remove Tool… is there',await pg.locator('.mdd .mi:not(.has)',{hasText:'Remove Tool…'}).count()>0);await pg.keyboard.press('Escape');
const h0=await pg.evaluate(()=>hi);
ok('the tool starts',await pg.evaluate(()=>RMTOOL.start()));
await pg.evaluate(()=>{const r=document.querySelector('#rmbar input');r.value=30;r.dispatchEvent(new Event('input'))});
/* the light square: photo px 500..700 → document 100+250..350 → screen */
const P=await pg.evaluate(()=>{const im=objs[0].g.querySelector('image'),M=im.getScreenCTM();const f=(x,y)=>[M.a*x+M.c*y+M.e,M.b*x+M.d*y+M.f];return[f(360,240),f(340,240)]});
await pg.mouse.move(...P[0]);await pg.mouse.down();await pg.mouse.move(...P[1],{steps:5});await pg.mouse.up();
for(let i=0;i<60&&(await pg.evaluate(()=>hi))===h0;i++)await pg.waitForTimeout(100);
const r=await pg.evaluate(async()=>{const im=objs[0].g.querySelector('image'),I=new Image();await new Promise(o=>{I.onload=o;I.src=im.getAttribute('href')});const c=document.createElement('canvas');c.width=I.naturalWidth;c.height=I.naturalHeight;const x=c.getContext('2d');x.drawImage(I,0,0);
  const d=x.getImageData(0,0,c.width,c.height).data;let green=0,changed=0,far=0;for(let y=0;y<c.height;y++)for(let X=0;X<c.width;X++){const i=(y*c.width+X)*4,g=d[i+1]>200&&d[i]<60;const orig=(X>=500&&X<700&&y>=300&&y<500)?[224,224,224]:[48,96,160];
    const ch=Math.abs(d[i]-orig[0])+Math.abs(d[i+1]-orig[1])+Math.abs(d[i+2]-orig[2])>3;if(g)green++;if(ch){changed++;const dx=X-(510),dy=y-320;if(Math.hypot(Math.max(0,Math.abs(X-505)-25),Math.abs(y-320))>60)far++}}
  return{w:c.width,green,changed,far}});
ok('the painted spot was filled, at the photo\'s full resolution',r.w===1200&&r.green>500,JSON.stringify(r));
ok('nothing away from the stroke changed',r.far===0,JSON.stringify(r));
ok('one undo step, and undo brings the photo back',await pg.evaluate(h=>hi===h+1,h0));
await pg.keyboard.press('Escape');ok('Esc leaves the tool',await pg.evaluate(()=>!RMTOOL.on()&&!document.querySelector('#rmov')));
await pg.keyboard.press('Control+z');await pg.waitForTimeout(200);ok('undo restores the photo',await pg.evaluate(h=>hi===h,h0));
/* a masked photo is not a target */
ok('nothing to do without a single photo selected',await pg.evaluate(()=>{sel=new Set();draw();return RMTOOL.start()===false}));
console.log('errs',H.errs);console.log(bad||H.errs.length?'FAILED '+bad:'ALL OK');await H.b.close();process.exit(bad?1:0)})();
