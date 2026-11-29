const L=require('./lib.js');
/* build 303: Image Trace quality - sub-pixel outlines (no pixel stairs, no wobble), sharp corners where the image has them, and gradients read as real vector gradients */
(async()=>{const H=await L.open({page:{viewport:{width:1366,height:768}}}),pg=H.pg;let bad=0;const ok=(n,c,x)=>{console.log((c?'PASS ':'FAIL ')+n+(x!==undefined&&!c?' '+JSON.stringify(x):''));if(!c)bad++};
const r=await pg.evaluate(async()=>{const IT=imageTrace.engine,out={};
  const up=(c,k)=>{const w=c.width*k,h=c.height*k,c2=document.createElement('canvas');c2.width=w;c2.height=h;const x=c2.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(c,0,0,w,h);return{px:new Uint8ClampedArray(x.getImageData(0,0,w,h).data),w,h}};
  const mk=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');f(x,w,h);return c};
  const outline=(d,k,dist)=>{const p=document.createElementNS('http://www.w3.org/2000/svg','path');p.setAttribute('d',d);const sv=document.createElementNS('http://www.w3.org/2000/svg','svg');sv.appendChild(p);document.body.appendChild(sv);
    const Lg=p.getTotalLength(),n=Math.ceil(Lg/k*4);let mx=0,sum=0,turn=0,pd=null,prev=null;for(let i=0;i<=n;i++){const q=p.getPointAtLength(Lg*i/n),pp=[q.x/k,q.y/k];const dd=dist(pp);mx=Math.max(mx,dd);sum+=dd;if(prev){const v=[pp[0]-prev[0],pp[1]-prev[1]];if(Math.hypot(...v)>1e-6){if(pd){let a=Math.atan2(v[1],v[0])-Math.atan2(pd[1],pd[0]);while(a>Math.PI)a-=2*Math.PI;while(a<-Math.PI)a+=2*Math.PI;turn+=Math.abs(a)}pd=v}}prev=pp}sv.remove();return{max:mx,mean:sum/(n+1),turnDeg:turn*180/Math.PI}};
  /* circle, black and white and colour */
  const circ=mk(120,120,(x)=>{x.fillStyle='#fff';x.fillRect(0,0,120,120);x.fillStyle='#111';x.beginPath();x.arc(60,60,38,0,7);x.fill()});
  for(const mode of['bw','color']){const U=up(circ,4);const R=IT.trace(U.px,U.w,U.h,mode==='bw'?{mode:'bw',threshold:128,paths:80,corners:70,noise:10,smooth:0,ignoreWhite:true,method:'abut',scale:4}:{mode:'color',colors:6,paths:72,corners:60,noise:16,smooth:35,thin:4.6,scale:4});
    const dk=R.layers.filter(l=>parseInt(l.c.slice(1,3),16)<100);const o=outline(dk.map(l=>l.d).join(''),4,p=>Math.abs(Math.hypot(p[0]-60,p[1]-60)-38));out['circle '+mode]={anchors:(dk.map(l=>l.d).join('').match(/[CL]/g)||[]).length,max:+o.max.toFixed(2),turn:Math.round(o.turnDeg)}}
  /* star: straight sides, sharp corners where they are */
  const SP=[];for(let j=0;j<10;j++){const a=-Math.PI/2+j*Math.PI/5,rr=j%2?20:48;SP.push([60+rr*Math.cos(a),60+rr*Math.sin(a)])}
  const star=mk(120,120,(x)=>{x.fillStyle='#fff';x.fillRect(0,0,120,120);x.fillStyle='#111';x.beginPath();SP.forEach((p,i)=>i?x.lineTo(...p):x.moveTo(...p));x.closePath();x.fill()});
  {const U=up(star,4);const R=IT.trace(U.px,U.w,U.h,{mode:'bw',threshold:128,paths:80,corners:70,noise:10,smooth:0,ignoreWhite:true,method:'abut',scale:4});const d=R.layers[0].d;
   const nodes=[...d.matchAll(/[ML]([-\d.]+) ([-\d.]+)/g)].map(m=>[+m[1]/4,+m[2]/4]);const far=SP.map(p=>Math.min(...nodes.map(q=>Math.hypot(q[0]-p[0],q[1]-p[1]))));out.star={lines:(d.match(/L/g)||[]).length,curves:(d.match(/C/g)||[]).length,cornerErr:+Math.max(...far).toFixed(2)}}
  /* radial gradient */
  const rad=mk(200,200,(x)=>{const g=x.createRadialGradient(100,100,6,100,100,100);g.addColorStop(0,'#fff3bf');g.addColorStop(.5,'#f76707');g.addColorStop(1,'#5f3dc4');x.fillStyle=g;x.fillRect(0,0,200,200)});
  {const U=up(rad,4);const R=IT.trace(U.px,U.w,U.h,{mode:'color',colors:16,paths:80,corners:60,noise:16,smooth:20,gradients:true,scale:4,thin:4.6});
   let defs='',body='';R.layers.forEach((l,i)=>{if(l.g){const p=l.g.p;defs+=(l.g.t==='r'?'<radialGradient id="q'+i+'" gradientUnits="userSpaceOnUse" cx="'+p[0]+'" cy="'+p[1]+'" r="'+Math.hypot(p[2]-p[0],p[3]-p[1])+'">':'<linearGradient id="q'+i+'" gradientUnits="userSpaceOnUse" x1="'+p[0]+'" y1="'+p[1]+'" x2="'+p[2]+'" y2="'+p[3]+'">')+l.g.s.map(s=>'<stop offset="'+s[0]+'" stop-color="'+s[1]+'"/>').join('')+(l.g.t==='r'?'</radialGradient>':'</linearGradient>');body+='<path fill="url(#q'+i+')" d="'+l.d+'" fill-rule="evenodd"/>'}else body+='<path fill="'+l.c+'" d="'+l.d+'" fill-rule="evenodd"/>'});
   const svg='<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 800 800"><defs>'+defs+'</defs>'+body+'</svg>';const im=new Image();await new Promise(o=>{im.onload=o;im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)});
   const c3=mk(200,200,x=>x.drawImage(im,0,0)),E=c3.getContext('2d').getImageData(0,0,200,200).data,D=rad.getContext('2d').getImageData(0,0,200,200).data;let err=0,holes=0;for(let i=0;i<40000;i++){if(E[i*4+3]<200)holes++;for(let q=0;q<3;q++)err+=Math.abs(E[i*4+q]-D[i*4+q])}
   out.radial={paths:R.paths,grads:R.layers.filter(l=>l.g).length,err:+(err/120000).toFixed(2),holes}}
  /* in the app: Make with gradients -> paths that carry a Masar gradient (data-grad), undo brings the image back */
  objs.slice().forEach(o=>o.g.remove());objs=[];const o=add('<image href="'+rad.toDataURL()+'" x="50" y="50" width="300" height="300" preserveAspectRatio="none"/>');sel=new Set([o]);commit();draw();
  imageTrace.set({preset:'16 Colors',...imageTrace.presets['16 Colors'],gradients:true});await imageTrace.make();let g=0;while(!(objs[0]&&isGroup(objs[0]))&&g++<200)await new Promise(r=>setTimeout(r,200));
  const gp=objs[0]?[...objs[0].g.querySelectorAll('path[data-grad]')]:[];out.app={group:!!(objs[0]&&isGroup(objs[0])),gradPaths:gp.length,painted:gp.every(p=>/^url\(#gr-/.test(p.getAttribute('fill')||''))};
  return out});
ok('circle (black and white): a few anchors, no wobble, on the true edge',r['circle bw'].anchors<=8&&r['circle bw'].turn<380&&r['circle bw'].max<.8,r['circle bw']);
ok('circle (colour): a few anchors, no wobble, on the true edge',r['circle color'].anchors<=12&&r['circle color'].turn<380&&r['circle color'].max<.8,r['circle color']);
ok('star: straight sides and sharp corners at the true points',r.star.lines===10&&r.star.curves===0&&r.star.cornerErr<.6,r.star);
ok('radial gradient: a few paths with real gradients, close to the image, no gaps',r.radial.paths<=8&&r.radial.grads>=1&&r.radial.err<1.6&&r.radial.holes===0,r.radial);
ok('in the app: Make gives paths with editable Masar gradients',r.app.group&&r.app.gradPaths>=1&&r.app.painted,r.app);
await pg.keyboard.press('Control+z');await pg.waitForTimeout(250);ok('undo brings the image back',await pg.evaluate(()=>document.querySelectorAll('#layer image').length===1));
ok('no page errors',!H.errs.length,H.errs);
await H.b.close();process.exit(bad?1:0)})();
