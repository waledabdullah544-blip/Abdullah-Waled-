/* File ▸ Export As ▸ PDF (vector): one page per artboard at its size, real paths, text as outlines (exact font, no font needed to print),
   live effects flattened in place; the document and its undo history are exactly as they were. Needs pdftoppm (poppler). */
const L=require('./lib.js'),fs=require('fs'),os=require('os'),path=require('path'),{execFileSync}=require('child_process');
(async()=>{const H=await L.open({page:{viewport:{width:1366,height:768}}}),pg=H.pg;let bad=0;const ok=(n,c,x)=>{console.log((c?'PASS ':'FAIL ')+n+(x?' '+x:''));if(!c)bad++};
const D=fs.mkdtempSync(path.join(os.tmpdir(),'pdfvec-'));
await pg.keyboard.press('m');await H.drag(250,200,450,330);
await pg.keyboard.press('l');await H.drag(500,220,620,330);
await pg.keyboard.press('t');await H.click(300,420);await pg.keyboard.type('مسار Masar 2026');await pg.keyboard.press('Escape');await pg.waitForTimeout(800);
await pg.evaluate(()=>{objs[0].g.querySelector('rect,path').setAttribute('fill','#d33');objs[1].g.dataset.fx=JSON.stringify([{t:'gb',r:6}]);
  ARTS.push({id:2,n:'Artboard 2',x:ARTS[0].x+ARTS[0].w+100,y:ARTS[0].y,w:400,h:500});fxAll();draw();commit()});
const st=()=>pg.evaluate(()=>({n:objs.length,hi,hl:hist.length,t:objs.filter(isText).length,fx:objs[1].g.dataset.fx,h:objs.map(o=>o.g.innerHTML.length).join(',')}));
const before=await st();
const r=await pg.evaluate(async()=>{const x=await MXvecPdf([0,1]);const b=new Uint8Array(await x.blob.arrayBuffer());let s='';for(let i=0;i<b.length;i+=8192)s+=String.fromCharCode.apply(null,b.subarray(i,i+8192));
  const refs=[];for(const i of [0,1]){const A=ARTS[i];const o=await MX.raster(MX.svgFor(null,null,i),A.w,A.h,1,'image/png','#fff');refs.push(o.c.toDataURL().split(',')[1])}
  return{b64:btoa(s),flat:x.flat,refs,sz:ARTS.slice(0,2).map(a=>[a.w,a.h])}});
const after=await st();
ok('the document and its undo history are unchanged by the export',JSON.stringify(before)===JSON.stringify(after),JSON.stringify(after));
fs.writeFileSync(D+'/v.pdf',Buffer.from(r.b64,'base64'));
const info=execFileSync('pdfinfo',['-f','1','-l','2',D+'/v.pdf']).toString();
const pages=+(info.match(/Pages:\s+(\d+)/)||[])[1],sizes=[...info.matchAll(/Page\s+\d+ size:\s+([\d.]+) x ([\d.]+)/g)].map(m=>[+m[1],+m[2]]);
ok('one page per artboard, each at its artboard size',pages===2&&JSON.stringify(sizes)===JSON.stringify(r.sz),JSON.stringify({pages,sizes,want:r.sz}));
ok('text is outlines: the PDF has no text to extract',execFileSync('pdftotext',[D+'/v.pdf','-']).toString().trim()==='');
ok('the blurred object is flattened in place (only it)',r.flat===1,'flat='+r.flat);
execFileSync('pdftoppm',['-r','72','-png',D+'/v.pdf',D+'/p']);
const diff=await pg.evaluate(async([a,b])=>{const ld=s=>new Promise(ok=>{const i=new Image();i.onload=()=>ok(i);i.src='data:image/png;base64,'+s});const A=await ld(a),B=await ld(b);
  const c=document.createElement('canvas');c.width=A.width;c.height=A.height;const x=c.getContext('2d');x.drawImage(A,0,0);const p=x.getImageData(0,0,c.width,c.height).data;x.clearRect(0,0,c.width,c.height);x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(B,0,0,A.width,A.height);const q=x.getImageData(0,0,c.width,c.height).data;
  let s=0,n=0;for(let i=0;i<p.length;i+=4){const d=Math.abs(p[i]-q[i])+Math.abs(p[i+1]-q[i+1])+Math.abs(p[i+2]-q[i+2]);s+=d;if(d>120)n++}return{mean:s/(p.length/4)/3,big:n/(p.length/4)}},[r.refs[0],fs.readFileSync(fs.readdirSync(D).filter(f=>/^p-0?1\.png$/.test(f)).map(f=>D+'/'+f)[0]).toString('base64')]);
ok('page 1 looks like the artboard on screen',diff.mean<1.5&&diff.big<0.004,JSON.stringify(diff));
fs.rmSync(D,{recursive:true,force:true});
console.log('errs',H.errs);console.log(bad||H.errs.length?'FAILED '+bad:'ALL OK');await H.b.close()})();
/* the Export As dialog path */
(async()=>{const H=await L.open(),pg=H.pg;let bad=0;const ok=(n,c,x)=>{console.log((c?'PASS ':'FAIL ')+n+(x?' '+x:''));if(!c)bad++};
await pg.keyboard.press('m');await H.drag(250,200,450,330);
const r=await pg.evaluate(async()=>{let got=null;const f=fileDownload;fileDownload=(b,n)=>{got={n,t:b.type,s:b.size}};try{exportAsDlg(false);const d=[...document.querySelectorAll('select[data-k="pdfm"]')].pop();
  const has=!!d&&d.value==='vector';[...document.querySelectorAll('select[data-k="fmt"]')].pop().value='pdf';[...document.querySelectorAll('button')].filter(b=>b.textContent==='Export').pop().click();
  for(let i=0;i<100&&!got;i++)await new Promise(r=>setTimeout(r,100));return{has,got}}finally{fileDownload=f}});
ok('Export As offers Vector PDF by default and exports it',r.has&&r.got&&/\.pdf$/.test(r.got.n)&&r.got.t==='application/pdf',JSON.stringify(r));
console.log('errs',H.errs);console.log(bad||H.errs.length?'FAILED '+bad:'ALL OK (dialog)');await H.b.close()})();
