const L=require('./lib.js'),fs=require('fs'),path=require('path'),cp=require('child_process'),os=require('os');
/* build 312: EMF export (Word / PowerPoint). The EMF is opened by LibreOffice (when installed) and compared with the artwork and compared with the PNG of the same artboard */
(async()=>{const H=await L.open(),pg=H.pg;let bad=0;const ok=(n,c,x)=>{console.log((c?'PASS ':'FAIL ')+n+(c?'':' '+JSON.stringify(x)));if(!c)bad++};
const D=process.env.DLDIR||fs.mkdtempSync(path.join(os.tmpdir(),'mx-'));
const PNG='iVBORw0KGgoAAAANSUhEUgAAAAQAAAAECAYAAACp8Z5+AAAAGklEQVR42mP4z8DwHwcmMKH/DIwEhSAOAAD9swX7l3E2dwAAAABJRU5ErkJggg==';
await pg.evaluate(png0=>{const cc=document.createElement('canvas');cc.width=40;cc.height=40;const cx=cc.getContext('2d');cx.fillStyle='#22cc44';cx.fillRect(0,0,20,40);const png=cc.toDataURL('image/png').split(',')[1];objs.slice().forEach(o=>o.g.remove());objs=[];sel=new Set();window.DOCNAME='Emf Test';const A=ARTS[0],X=A.x,Y=A.y;
  add('<rect x="'+(X+20)+'" y="'+(Y+20)+'" width="120" height="80" fill="#ff0000"/>');
  add('<path d="M'+(X+20)+' '+(Y+160)+'C'+(X+80)+' '+(Y+110)+' '+(X+140)+' '+(Y+210)+' '+(X+220)+' '+(Y+150)+'" fill="none" stroke="#0000ff" stroke-width="8" stroke-linecap="round"/>');
  add('<defs><linearGradient id="tg1" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ffff00"/><stop offset="1" stop-color="#00aa00"/></linearGradient><radialGradient id="tg2"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#aa00aa"/></radialGradient></defs><rect x="'+(X+180)+'" y="'+(Y+20)+'" width="160" height="80" fill="url(#tg1)"/>');
  add('<circle cx="'+(X+80)+'" cy="'+(Y+280)+'" r="50" fill="url(#tg2)"/>');
  add('<path d="M'+(X+180)+' '+(Y+230)+'h120v100h-120zM'+(X+210)+' '+(Y+260)+'h60v40h-60z" fill="#008080" fill-rule="evenodd"/>');
  add('<defs><clipPath id="tc1"><circle cx="'+(X+400)+'" cy="'+(Y+280)+'" r="40"/></clipPath></defs><g clip-path="url(#tc1)"><rect x="'+(X+340)+'" y="'+(Y+220)+'" width="120" height="120" fill="#ff8800"/></g>');
  add('<image x="'+(X+380)+'" y="'+(Y+40)+'" width="80" height="80" preserveAspectRatio="none" href="data:image/png;base64,'+png+'"/>');
  ABI=0;commit();draw()},PNG);
const r=await pg.evaluate(async()=>{const e=await MXemf(0);const u=new Uint8Array(await e.blob.arrayBuffer());const A=ARTS[0];let b='';for(const x of u)b+=String.fromCharCode(x);return{b64:btoa(b),w:A.w,h:A.h,nImg:e.nImg}});
const buf=Buffer.from(r.b64,'base64');fs.writeFileSync(path.join(D,'t.emf'),buf);
ok('emf: EMR_HEADER with " EMF" signature, file size and record count match',buf.readUInt32LE(0)===1&&buf.readUInt32LE(40)===0x464D4520&&buf.readUInt32LE(48)===buf.length,[buf.readUInt32LE(48),buf.length]);
{let o=0,n=0,last=0,okw=true;while(o<buf.length){const t=buf.readUInt32LE(o),sz=buf.readUInt32LE(o+4);if(sz<8||sz%4){okw=false;break}last=t;o+=sz;n++}ok('emf: records walk cleanly to EMR_EOF',okw&&o===buf.length&&last===14&&n===buf.readUInt32LE(52),{n,last})}
ok('emf: the image is embedded (gradients become images too)',r.nImg>=1,r.nImg);
let so=null;try{so=cp.execFileSync('sh',['-c','command -v soffice']).toString().trim()}catch(_){}
if(so){const png=await pg.evaluate(()=>new Promise(ok=>{const A=ARTS[0],im=new Image();im.onload=()=>{const c=document.createElement('canvas');c.width=A.w;c.height=A.h;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,A.w,A.h);x.drawImage(im,0,0,A.w,A.h);ok(c.toDataURL('image/png'))};im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(fileSVGString(0))}));
  fs.writeFileSync(path.join(D,'t.png'),Buffer.from(png.split(',')[1],'base64'));const lo=path.join(D,'lo');cp.execFileSync(so,['--headless','--convert-to','png','--outdir',lo,path.join(D,'t.emf')],{stdio:'ignore',timeout:120000});
  const o=cp.execFileSync('python3',['-I','-c',`import sys
from PIL import Image,ImageOps
a=Image.open(sys.argv[1]).convert('RGB');b=Image.open(sys.argv[2]).convert('RGB')
a=a.crop(ImageOps.invert(a).getbbox());b=b.crop(ImageOps.invert(b).getbbox());a=a.resize(b.size)
w,h=b.size;bad=n=0
for y in range(2,h-2,2):
  for x in range(2,w-2,2):
    n+=1;p=a.getpixel((x,y))
    if not any(max(abs(p[k]-b.getpixel((x+dx,y+dy))[k]) for k in range(3))<=60 for dx in range(-2,3) for dy in range(-2,3)):bad+=1
print(bad,n)`,path.join(lo,'t.png'),path.join(D,'t.png')]).toString().trim().split(' ').map(Number);
  ok('emf opened by LibreOffice matches the artwork (fills, gradients, even-odd hole, clipping, image; edges are resampled)',o[1]>1000&&o[0]<o[1]*0.03,o)}
else console.log('SKIP LibreOffice render (no soffice)');
const got=[];pg.on('download',d=>got.push(d));await pg.evaluate(()=>exportAsDlg(false));await pg.waitForTimeout(100);
await pg.evaluate(()=>{const b=document.querySelector('.fxm');b.querySelector('[data-k=fmt]').value='emf';b.querySelector('[data-k=range]').value='cur';[...b.querySelectorAll('button')].find(x=>x.textContent==='Export').click()});
for(let t=0;t<100&&!got.length;t++)await pg.waitForTimeout(100);ok('Export As ▸ EMF downloads Emf Test.emf',got.length&&/^Emf Test\.emf$/.test(got[0].suggestedFilename()),got.map(g=>g.suggestedFilename()));
ok('no page errors',!H.errs.length,H.errs);console.log(bad?'FAILED '+bad:'ALL PASS');await H.b.close();process.exit(bad?1:0)})();
