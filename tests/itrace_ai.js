const L=require('./lib.js');
/* build 301/302: Image Trace "Enhance With AI" (any image size): a small, JPEG-compressed logo is enlarged 4x by the in-app Real-ESRGAN model before tracing, so the trace is closer to the clean original. Needs the model download: when it is unreachable the trace must still work (note shown) and the test reports SKIP for the accuracy check. */
(async()=>{const H=await L.open({page:{viewport:{width:1366,height:768}}}),pg=H.pg;let bad=0;const ok=(n,c,x)=>{console.log((c?'PASS ':'FAIL ')+n+(x!==undefined&&!c?' '+JSON.stringify(x):''));if(!c)bad++};
const res=await pg.evaluate(async()=>{const Ld=s=>new Promise((r,j)=>{const i=new Image();i.onload=()=>r(i);i.onerror=j;i.src=s});
  const W=400,H=300,mk=()=>{const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,W,H);x.fillStyle='#e03131';x.beginPath();x.arc(120,140,90,0,7);x.fill();x.fillStyle='#1971c2';x.fillRect(150,60,180,140);x.fillStyle='#212529';x.font='bold 46px sans-serif';x.fillText('Masar',40,270);return c};
  const clean=mk(),D=clean.getContext('2d').getImageData(0,0,W,H).data;const sc=document.createElement('canvas');sc.width=120;sc.height=90;sc.getContext('2d').drawImage(clean,0,0,120,90);const small=sc.toDataURL('image/jpeg',.5);
  const out={};for(const ai of [false,true]){while(objs.length)objs.pop();layer.replaceChildren();
    const o=add('<image href="'+small+'" x="0" y="0" width="400" height="300" preserveAspectRatio="none"/>');sel=new Set([o]);commit();draw();DK.open('itrace');imageTrace.set({preset:'6 Colors',...imageTrace.presets['6 Colors'],colors:8,noise:40,smooth:40,ai,gradients:false});
    await imageTrace.make();let g=0;while(!objs.length||!isGroup(objs[0])){await new Promise(r=>setTimeout(r,500));if(++g>240)break}
    const sv='<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300"><rect width="400" height="300" fill="#fff"/>'+(objs[0]?[...objs[0].g.querySelectorAll('path')].map(p=>p.outerHTML).join(''):'')+'</svg>';
    const I2=await Ld('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(sv)),c3=document.createElement('canvas');c3.width=W;c3.height=H;const x3=c3.getContext('2d');x3.drawImage(I2,0,0);const E=x3.getImageData(0,0,W,H).data;let err=0;for(let i=0;i<W*H;i++)err+=(Math.abs(E[i*4]-D[i*4])+Math.abs(E[i*4+1]-D[i*4+1])+Math.abs(E[i*4+2]-D[i*4+2]))/3;
    out[ai?'ai':'plain']={paths:objs[0]&&objs[0].g.querySelectorAll('path').length||0,err:+(err/(W*H)).toFixed(2),note:(document.getElementById('itinf')||{}).textContent||''}}
  /* build 302: no size limit - a large image (2000 x 1400) goes through the AI too (brought to the trace resolution first) */
  while(objs.length)objs.pop();layer.replaceChildren();const big=document.createElement('canvas');big.width=2000;big.height=1400;const bx=big.getContext('2d');bx.fillStyle='#fff';bx.fillRect(0,0,2000,1400);bx.fillStyle='#2f9e44';bx.fillRect(300,300,900,700);bx.fillStyle='#e03131';bx.beginPath();bx.arc(1400,700,350,0,7);bx.fill();
  const o2=add('<image href="'+big.toDataURL('image/jpeg',.4)+'" x="0" y="0" width="500" height="350" preserveAspectRatio="none"/>');sel=new Set([o2]);commit();draw();imageTrace.set({preset:'6 Colors',...imageTrace.presets['6 Colors'],ai:true,res:400});await imageTrace.make();
  let g=0;while(!(objs[0]&&isGroup(objs[0]))&&g++<400)await new Promise(r=>setTimeout(r,500));
  out.big={grp:objs[0]&&isGroup(objs[0]),paths:objs[0]?objs[0].g.querySelectorAll('path').length:0,note:(document.getElementById('itinf')||{}).textContent||''};imageTrace.set({ai:false,res:1200});return out});
ok('plain trace of the small JPEG works',res.plain.paths>=3,res.plain);
if(/unavailable/.test(res.ai.note)){console.log('SKIP AI accuracy (model not reachable): '+res.ai.note);ok('without the model the trace still works',res.ai.paths>=3,res.ai)}
else{ok('AI Enhance: closer to the clean original than the plain trace',res.ai.err<res.plain.err*0.85&&res.ai.paths>=3,res);}
ok('large image (2000 x 1400): no limit, traced with AI Enhance on',res.big.grp&&res.big.paths>=2&&(/AI Enhance: on/.test(res.big.note)||/unavailable/.test(res.big.note)),res.big);
ok('no page errors',!H.errs.length,H.errs);
await H.b.close();process.exit(bad?1:0)})();
