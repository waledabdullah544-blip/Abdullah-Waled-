const L=require('./lib.js');const path=require('path');
/* build 306: File ▸ Open reads Photoshop (.psd) and Illustrator (.ai) / PDF files WITH their layers (hybrid: pixel layers, vector shapes and editable text side by side).
   fixtures/layers.psd: Background, Photo (60 %, Multiply, oval layer mask), group "Logo" { Red Square (vector shape), Title (text) }, Hidden (hidden)
   fixtures/layers.pdf / .ai: two Illustrator-style layers (Optional Content) "Shapes" and "Logo": filled rect, dashed curve, shape with a hole, radial gradient in a clipping mask, text */
(async()=>{const H=await L.open({page:{viewport:{width:1366,height:768}}}),pg=H.pg;let bad=0;const ok=(n,c,x)=>{console.log((c?'PASS ':'FAIL ')+n+(x!==undefined&&!c?' '+JSON.stringify(x):''));if(!c)bad++};
const open=async f=>{await pg.evaluate(()=>{window.DOCNAME='x'});await pg.setInputFiles('#fopen',path.join(__dirname,'fixtures',f));await pg.waitForTimeout(300);{const b=await pg.$('.fxm button[data-k="Don\'t Save"]');if(b)await b.click()}
  for(let i=0;i<160;i++){await pg.waitForTimeout(250);const r=await pg.evaluate(()=>({d:window.DOCNAME,n:objs.length,al:[...document.querySelectorAll('.fxm')].map(e=>e.innerText).join(' ')}));if((r.d==='layers'&&r.n>0)||/Could not/.test(r.al))return r}return null};
ok('File ▸ Open accepts .psd, .ai and .pdf',await pg.evaluate(()=>/\.psd/.test(document.getElementById('fopen').accept)&&/\.ai/.test(document.getElementById('fopen').accept)));
/* ---- Photoshop ---- */
await open('layers.psd');
const p=await pg.evaluate(async()=>{const ly=id=>LAYERS.find(l=>l.id===id);const byN=n=>objs.find(o=>o.nm===n);const el=o=>o&&o.g.querySelector('image,path,text');
  const photo=el(byN('Photo'));let maskOk=null;if(photo){const I=new Image();await new Promise(r=>{I.onload=r;I.src=photo.getAttribute('href')});const c=document.createElement('canvas');c.width=I.width;c.height=I.height;const x=c.getContext('2d');x.drawImage(I,0,0);maskOk=x.getImageData(2,2,1,1).data[3]===0&&x.getImageData(80,50,1,1).data[3]>200}
  const t=el(byN('Title')),sq=el(byN('Red Square'));
  return{arts:[ARTS[0].w,ARTS[0].h],layers:LAYERS.map(l=>l.name+(l.par?'<'+ly(l.par).name:'')+(l.vis?'':'!')),photo:photo&&[photo.getAttribute('opacity'),photo.style.mixBlendMode],maskOk,sq:sq&&[sq.tagName,sq.getAttribute('fill'),Math.round(uni([byN('Red Square')]).w)],
    t:t&&[t.tagName,t.getAttribute('data-raw'),t.getAttribute('font-size'),t.getAttribute('fill')],hidden:byN('Hidden')&&byN('Hidden').g.style.display==='none'}});
ok('PSD: the document size is the Photoshop canvas',p.arts[0]===400&&p.arts[1]===300,p.arts);
ok('PSD: every Photoshop layer is a layer, the group holds its layers, in the same order',JSON.stringify(p.layers)===JSON.stringify(['Background','Photo','Logo','Red Square<Logo','Title<Logo','Hidden!']),p.layers);
ok('PSD: pixel layer keeps opacity and blend mode',p.photo&&p.photo[0]==='0.6'&&p.photo[1]==='multiply',p.photo);ok('PSD: the layer mask is applied (outside the oval transparent)',p.maskOk===true,p.maskOk);
ok('PSD: a shape layer becomes an editable vector path in its colour',p.sq&&p.sq[0]==='path'&&p.sq[1]==='#e03131'&&p.sq[2]===120,p.sq);
ok('PSD: a text layer becomes editable text (same words, size, colour)',p.t&&p.t[0]==='text'&&p.t[1]==='Masar'&&p.t[2]==='36'&&p.t[3]==='#1971c2',p.t);ok('PSD: a hidden layer stays hidden',p.hidden===true,p.hidden);
/* ---- Illustrator / PDF ---- */
for(const f of ['layers.ai','layers.pdf']){const r=await open(f);
  const a=await pg.evaluate(()=>{const ly=id=>(LAYERS.find(l=>l.id===id)||{}).name;const P=objs.map(o=>({ly:ly(o.ly),e:o.g.querySelector('path,text,image'),clip:!!o.g.querySelector('[clip-path]')}));
    return{size:[ARTS[0].w,ARTS[0].h],layers:LAYERS.map(l=>l.name),shapes:P.filter(q=>q.ly==='Shapes').map(q=>q.e.tagName+':'+q.e.getAttribute('fill')+(q.e.getAttribute('stroke-dasharray')?':dash':'')),
      logo:P.filter(q=>q.ly==='Logo').map(q=>q.e.tagName+(q.e.getAttribute('fill-rule')==='evenodd'?':evenodd':'')+(q.e.getAttribute('data-grad')?':grad-'+JSON.parse(q.e.getAttribute('data-grad')).t:'')+(q.clip?':clip':'')+(q.e.tagName==='text'?':'+q.e.getAttribute('data-raw'):''))}});
  ok(f+': the page size and Illustrator\'s two layers',a.size[0]===600&&a.size[1]===600&&JSON.stringify(a.layers)==='["Shapes","Logo"]',a);
  ok(f+': layer "Shapes" = the red rectangle and the dashed blue curve',JSON.stringify(a.shapes)==='["path:#e63333","path:none:dash"]',a.shapes);
  ok(f+': layer "Logo" = shape with a hole, radial gradient, editable text',a.logo.some(x=>x==='path:evenodd')&&a.logo.some(x=>/grad-r/.test(x))&&a.logo.some(x=>x==='text:Masar PDF'),a.logo)}
/* ---- the layers survive a save and reopen ---- */
const rt=await pg.evaluate(()=>{const D=JSON.parse(docJSON());fileLoadMasar(D);return LAYERS.map(l=>l.name).join(',')+' / '+objs.length});ok('saved and reopened as a Masar file: same layers and objects',rt==='Shapes,Logo / 5',rt);
ok('no page errors',!H.errs.length,H.errs);await H.b.close();process.exit(bad?1:0)})();
