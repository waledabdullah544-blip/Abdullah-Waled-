const L=require('./lib.js');
/* build 312: Image Adjustments ▸ Select Subject (one click, AI subject matte - replaced here by a known circle), adjustments change only the selection,
   Inverse Selection works on the background, Deselect Pixels goes back to the whole photo, marching ants show the selection */
(async()=>{const H=await L.open(),pg=H.pg;let bad=0;const ok=(n,c,x)=>{console.log((c?'PASS ':'FAIL ')+n+(c?'':' '+JSON.stringify(x)));if(!c)bad++};
await pg.evaluate(()=>{objs.slice().forEach(o=>o.g.remove());objs=[];const c=document.createElement('canvas');c.width=400;c.height=300;const x=c.getContext('2d');x.fillStyle='#808080';x.fillRect(0,0,400,300);
  add('<image x="50" y="50" width="400" height="300" href="'+c.toDataURL('image/png')+'"/>');sel=new Set(objs);commit();draw();
  window.__ssFake=async img=>{const m=document.createElement('canvas');m.width=img.naturalWidth;m.height=img.naturalHeight;const x=m.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,m.width,m.height);x.fillStyle='#fff';x.beginPath();x.arc(200,150,80,0,7);x.fill();return m}});
const px=()=>pg.evaluate(async()=>{const im=objs[0].g.querySelector('image'),I=new Image();await new Promise(ok=>{I.onload=ok;I.src=im.getAttribute('href')});const c=document.createElement('canvas');c.width=I.naturalWidth;c.height=I.naturalHeight;const x=c.getContext('2d');x.drawImage(I,0,0);const g=(a,b)=>x.getImageData(a,b,1,1).data[0];return{in:g(200,150),out:g(20,20),w:c.width}});
await pg.evaluate(()=>pxSel.selSubject());await pg.waitForTimeout(400);
let r=await pg.evaluate(()=>{const a=document.getElementById('pxants');return!!a&&a.style.display!=='none'&&a.width>0});ok('Select Subject: marching ants appear on the photo',r,r);
await pg.evaluate(()=>imgAdj.run('bc',{b:100}));await pg.waitForTimeout(300);r=await px();ok('Brightness changes only the subject',r.in>150&&r.out===128&&r.w===400,r);
await pg.evaluate(()=>pxSel.selInverse());await pg.evaluate(()=>imgAdj.run('ex',{e:-1}));await pg.waitForTimeout(300);const r2=await px();ok('Inverse Selection: Exposure −1 darkens only the background',r2.in===r.in&&r2.out<100,r2);
await pg.evaluate(()=>pxSel.selNone());r=await pg.evaluate(()=>!document.getElementById('pxants'));ok('Deselect Pixels: the ants go away',r,r);
await pg.evaluate(()=>imgAdj.run('ex',{e:1}));await pg.waitForTimeout(300);const r3=await px();ok('after Deselect the whole photo changes',r3.in>r2.in&&r3.out>r2.out,r3);
r=await pg.evaluate(()=>imgAdjItems().map(i=>i.t).filter(Boolean));ok('in Object ▸ Image Adjustments',['Select Subject','Inverse Selection','Deselect Pixels'].every(t=>r.includes(t)),r);
ok('no page errors',!H.errs.length,H.errs);console.log(bad?'FAILED '+bad:'ALL PASS');await H.b.close();process.exit(bad?1:0)})();
