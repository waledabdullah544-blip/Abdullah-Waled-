const L=require('./lib.js');
/* build 312: Image Adjustments ▸ Reduce Noise (edge-preserving) and Unsharp Mask on a placed photo, applied at full resolution in one undo step */
(async()=>{const H=await L.open(),pg=H.pg;let bad=0;const ok=(n,c,x)=>{console.log((c?'PASS ':'FAIL ')+n+(c?'':' '+JSON.stringify(x)));if(!c)bad++};
const mk=noise=>pg.evaluate(nz=>{objs.slice().forEach(o=>o.g.remove());objs=[];const c=document.createElement('canvas');c.width=400;c.height=300;const x=c.getContext('2d'),d=x.createImageData(400,300);let s=12345;const R=()=>{s=(s*16807)%2147483647;return s/2147483647};
  for(let y=0;y<300;y++)for(let X=0;X<400;X++){const base=X<200?60:190,n=nz?((R()+R()+R()-1.5)*2*nz):0,v=Math.max(0,Math.min(255,base+n)),i=(y*400+X)*4;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=255}x.putImageData(d,0,0);
  add('<image x="0" y="0" width="400" height="300" href="'+c.toDataURL('image/png')+'"/>');sel=new Set(objs);commit();draw()},noise);
const stats=()=>pg.evaluate(async()=>{const im=objs[0].g.querySelector('image'),I=new Image();await new Promise(ok=>{I.onload=ok;I.src=im.getAttribute('href')});const c=document.createElement('canvas');c.width=I.naturalWidth;c.height=I.naturalHeight;const x=c.getContext('2d');x.drawImage(I,0,0);const d=x.getImageData(0,0,c.width,c.height).data;
  const at=(X,y)=>d[(y*c.width+X)*4];let s=0,s2=0,n=0;for(let y=50;y<250;y++)for(let X=40;X<160;X++){const v=at(X,y);s+=v;s2+=v*v;n++}const m=s/n;let e1=0,e2=0;for(let y=50;y<250;y++){e1+=at(196,y);e2+=at(203,y)}
  let mn=255,mx=0;for(let y=100;y<200;y++){mn=Math.min(mn,at(198,y));mx=Math.max(mx,at(201,y))}return{w:c.width,mean:+m.toFixed(1),sd:+Math.sqrt(s2/n-m*m).toFixed(2),edge:+((e2-e1)/200).toFixed(1),mn,mx}});
await mk(25);const a=await stats();const h0=await pg.evaluate(()=>hi);await pg.evaluate(()=>imgAdj.run('rn',{s:8,pd:40}));await pg.waitForTimeout(500);const b=await stats();const h1=await pg.evaluate(()=>hi);
ok('Reduce Noise: the noise in the flat area drops to under a third',b.sd<a.sd/3,{a,b});ok('Reduce Noise: the edge between dark and light stays sharp',b.edge>a.edge*0.9&&b.edge>110,{a,b});ok('Reduce Noise: the tone is unchanged, the size is the full photo, one undo step',Math.abs(b.mean-a.mean)<2&&b.w===400&&h1===h0+1,{a,b,h0,h1});
await mk(0);const c=await stats();await pg.evaluate(()=>imgAdj.run('us',{a:150,r:2,t:0}));await pg.waitForTimeout(500);const e=await stats();
ok('Unsharp Mask: darker than dark and lighter than light along the edge (more contrast)',e.mn<c.mn-15&&e.mx>c.mx+15,{c,e});ok('Unsharp Mask: flat areas untouched',Math.abs(e.mean-c.mean)<0.5&&e.sd<0.5,{c,e});
await mk(0);await pg.evaluate(()=>imgAdj.run('us',{a:150,r:2,t:255}));await pg.waitForTimeout(500);const f=await stats();ok('Unsharp Mask: Threshold 255 leaves the edge alone',f.mn===c.mn&&f.mx===c.mx,{c,f});
let r=await pg.evaluate(()=>imgAdjItems().map(i=>i.t).filter(Boolean));ok('in Object ▸ Image Adjustments',r.includes('Unsharp Mask…')&&r.includes('Reduce Noise…'),r);
ok('no page errors',!H.errs.length,H.errs);console.log(bad?'FAILED '+bad:'ALL PASS');await H.b.close();process.exit(bad?1:0)})();
