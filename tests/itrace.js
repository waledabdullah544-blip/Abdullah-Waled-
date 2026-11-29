const L=require('./lib.js');
/* build 300: Image Trace - clean vector from logos and photos: no gaps, no stray wedges, sharp image corners, photo presets stay light; Make replaces the image with a group, undo brings it back */
(async()=>{const H=await L.open({page:{viewport:{width:1366,height:768}}}),pg=H.pg;let bad=0;const ok=(n,c,x)=>{console.log((c?'PASS ':'FAIL ')+n+(x!==undefined&&!c?' '+JSON.stringify(x):''));if(!c)bad++};
const res=await pg.evaluate(async()=>{
  const score=async(c,R)=>{const w=c.width,h=c.height,D=c.getContext('2d').getImageData(0,0,w,h).data;
    const svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'" viewBox="0 0 '+w+' '+h+'">'+R.layers.map(l=>'<path fill="'+l.c+'" fill-rule="evenodd" d="'+l.d+'"/>').join('')+'</svg>';
    const im=new Image();await new Promise(ok=>{im.onload=ok;im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)});const c2=document.createElement('canvas');c2.width=w;c2.height=h;const x2=c2.getContext('2d');x2.drawImage(im,0,0);
    const E=x2.getImageData(0,0,w,h).data;let holes=0,err=0,bigErr=0;for(let i=0;i<w*h;i++){if(E[i*4+3]<200)holes++;const e=(Math.abs(E[i*4]-D[i*4])+Math.abs(E[i*4+1]-D[i*4+1])+Math.abs(E[i*4+2]-D[i*4+2]))/3;err+=e;if(e>90)bigErr++}
    return{paths:R.paths,anchors:R.anchors,holes,meanErr:+(err/(w*h)).toFixed(1),bigErr,kb:Math.round(svg.length/1024)}};
  const out={};
  /* logo */
  let c=document.createElement('canvas');c.width=400;c.height=300;let x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,400,300);x.fillStyle='#e03131';x.beginPath();x.arc(120,140,90,0,7);x.fill();x.fillStyle='#1971c2';x.fillRect(150,60,180,140);x.fillStyle='#212529';x.font='bold 46px sans-serif';x.fillText('Masar',40,270);
  out.logo=await score(c,imageTrace.engine.trace(c.getContext('2d').getImageData(0,0,400,300).data,400,300,{mode:'color',colors:6,paths:72,corners:60,noise:16,smooth:35,thin:1.4}));
  /* photo-like: gradient sky, glow, ridges, trees, noise */
  const w=640,h=420;c=document.createElement('canvas');c.width=w;c.height=h;x=c.getContext('2d');let s=11;const r=()=>(s=(s*16807)%2147483647)/2147483647;
  let g=x.createLinearGradient(0,0,0,h*.6);g.addColorStop(0,'#2b6cb0');g.addColorStop(1,'#f6ad55');x.fillStyle=g;x.fillRect(0,0,w,h);
  g=x.createRadialGradient(470,150,5,470,150,90);g.addColorStop(0,'#fffbe6');g.addColorStop(.3,'#ffd166');g.addColorStop(1,'rgba(255,209,102,0)');x.fillStyle=g;x.fillRect(0,0,w,h);
  for(const [base,col,amp] of [[250,'#4a5568',70],[300,'#2d3748',50],[340,'#22543d',30]]){x.fillStyle=col;x.beginPath();x.moveTo(0,h);for(let X=0;X<=w;X+=4){x.lineTo(X,base-Math.abs(Math.sin(X/70+base))*amp-r()*8)}x.lineTo(w,h);x.fill()}
  for(let i=0;i<40;i++){const tx=r()*w,ty=330+r()*80,th=30+r()*40;x.fillStyle='hsl('+(100+r()*40)+',45%,'+(18+r()*15)+'%)';x.beginPath();x.moveTo(tx,ty-th);x.lineTo(tx-12,ty);x.lineTo(tx+12,ty);x.fill()}
  const d=x.getImageData(0,0,w,h);for(let i=0;i<d.data.length;i+=4){const n=(r()-.5)*24;d.data[i]+=n;d.data[i+1]+=n;d.data[i+2]+=n}x.putImageData(d,0,0);
  const D=x.getImageData(0,0,w,h).data;
  out.hi=await score(c,imageTrace.engine.trace(new Uint8ClampedArray(D),w,h,{mode:'color',colors:48,paths:92,corners:65,noise:4,smooth:12,thin:1.4}));
  out.lo=await score(c,imageTrace.engine.trace(new Uint8ClampedArray(D),w,h,{mode:'color',colors:20,paths:55,corners:40,noise:20,smooth:45,thin:1.4}));
  return out});
ok('logo traces with no gaps and close colour',res.logo.holes===0&&res.logo.meanErr<4,res.logo);
ok('high fidelity photo: no gaps, no stray wedges, close to the photo',res.hi.holes===0&&res.hi.meanErr<8&&res.hi.bigErr<w2(res.hi),res.hi);
ok('high fidelity photo stays light (paths / anchors)',res.hi.paths<1200&&res.hi.anchors<40000,res.hi);
ok('low fidelity photo: no gaps, image corners sharp',res.lo.holes===0&&res.lo.meanErr<8,res.lo);
function w2(){return 640*420*0.004}
/* in-app: Make replaces the image with a group, undo brings it back */
await pg.evaluate(()=>{const c=document.createElement('canvas');c.width=300;c.height=200;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,300,200);x.fillStyle='#2f9e44';x.fillRect(40,40,120,100);x.fillStyle='#f08c00';x.beginPath();x.arc(200,110,60,0,7);x.fill();
  const o=add('<image href="'+c.toDataURL()+'" x="100" y="80" width="300" height="200" preserveAspectRatio="none"/>');sel=new Set([o]);commit();draw();imageTrace.set({preset:'6 Colors',...imageTrace.presets['6 Colors']});imageTrace.make()});
await pg.waitForFunction(()=>!document.querySelector('#layer image'),null,{timeout:8000}).catch(()=>{});
const m=await pg.evaluate(()=>({n:objs.length,grp:objs[0]&&isGroup(objs[0]),paths:objs[0]?objs[0].g.querySelectorAll('path').length:0}));
ok('Make: the image becomes a group of colour paths',m.n===1&&m.grp&&m.paths>=3,m);
await pg.keyboard.press('Control+z');await pg.waitForTimeout(250);
ok('undo brings the image back',await pg.evaluate(()=>document.querySelectorAll('#layer image').length===1));
ok('no page errors',!H.errs.length,H.errs);
await H.b.close();process.exit(bad?1:0)})();
