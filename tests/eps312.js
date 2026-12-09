const L=require('./lib.js'),fs=require('fs'),path=require('path'),cp=require('child_process'),os=require('os');
/* build 312: Illustrator EPS and .ai (PDF-compatible) export. The EPS is drawn by Ghostscript (GSW = folder with a ghostscript-wasm runner, optional) and compared with the PNG of the same artboard */
(async()=>{const H=await L.open(),pg=H.pg;let bad=0;const ok=(n,c,x)=>{console.log((c?'PASS ':'FAIL ')+n+(c?'':' '+JSON.stringify(x)));if(!c)bad++};
const D=process.env.DLDIR||fs.mkdtempSync(path.join(os.tmpdir(),'mx-'));
const PNG='iVBORw0KGgoAAAANSUhEUgAAAAQAAAAECAYAAACp8Z5+AAAAGklEQVR42mP4z8DwHwcmMKH/DIwEhSAOAAD9swX7l3E2dwAAAABJRU5ErkJggg==';
await pg.evaluate(png0=>{const cc=document.createElement('canvas');cc.width=40;cc.height=40;const cx=cc.getContext('2d');cx.fillStyle='#22cc44';cx.fillRect(0,0,20,40);const png=cc.toDataURL('image/png').split(',')[1];objs.slice().forEach(o=>o.g.remove());objs=[];sel=new Set();window.DOCNAME='Eps Test';const A=ARTS[0],X=A.x,Y=A.y;
  add('<rect x="'+(X+20)+'" y="'+(Y+20)+'" width="120" height="80" fill="#ff0000"/>');
  add('<path d="M'+(X+20)+' '+(Y+160)+'C'+(X+80)+' '+(Y+110)+' '+(X+140)+' '+(Y+210)+' '+(X+220)+' '+(Y+150)+'" fill="none" stroke="#0000ff" stroke-width="8" stroke-linecap="round"/>');
  add('<defs><linearGradient id="tg1" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ffff00"/><stop offset="1" stop-color="#00aa00"/></linearGradient><radialGradient id="tg2"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#aa00aa"/></radialGradient></defs><rect x="'+(X+180)+'" y="'+(Y+20)+'" width="160" height="80" fill="url(#tg1)"/>');
  add('<circle cx="'+(X+80)+'" cy="'+(Y+280)+'" r="50" fill="url(#tg2)"/>');
  add('<path d="M'+(X+180)+' '+(Y+230)+'h120v100h-120zM'+(X+210)+' '+(Y+260)+'h60v40h-60z" fill="#008080" fill-rule="evenodd"/>');
  add('<defs><clipPath id="tc1"><circle cx="'+(X+400)+'" cy="'+(Y+280)+'" r="40"/></clipPath></defs><g clip-path="url(#tc1)"><rect x="'+(X+340)+'" y="'+(Y+220)+'" width="120" height="120" fill="#ff8800"/></g>');
  add('<image x="'+(X+380)+'" y="'+(Y+40)+'" width="80" height="80" preserveAspectRatio="none" href="data:image/png;base64,'+png+'"/>');
  ABI=0;commit();draw()},PNG);
const r=await pg.evaluate(async()=>{const e=await MXeps(0);const t=await e.blob.text();const A=ARTS[0];const p=await new Promise(ok=>{const s=fileSVGString(0);const im=new Image();im.onload=()=>{const c=document.createElement('canvas');c.width=A.w;c.height=A.h;c.getContext('2d').drawImage(im,0,0,A.w,A.h);ok(c.toDataURL('image/png'))};im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s)});return{t,p,w:A.w,h:A.h,nImg:e.nImg}});
fs.writeFileSync(path.join(D,'t.eps'),r.t);fs.writeFileSync(path.join(D,'t.png'),Buffer.from(r.p.split(',')[1],'base64'));
ok('eps: header, bounding box = artboard, one image',/^%!PS-Adobe-3.0 EPSF-3.0\n%%BoundingBox: 0 0 \d+ \d+/.test(r.t)&&r.t.includes('%%HiResBoundingBox: 0 0 '+r.w+' '+r.h)&&r.nImg===1,r.t.slice(0,120));
ok('eps: gradients as smooth shading, even-odd fill, clipping, round caps',/ShadingType 2/.test(r.t)&&/ShadingType 3/.test(r.t)&&/\nW n\n/.test(r.t)&&/ 1 J /.test(r.t),'');
if(process.env.GSW){cp.execFileSync('node',[path.join(process.env.GSW,'t.cjs'),path.join(D,'t.eps'),path.join(D,'t_gs.png'),'72']);
  const o=cp.execFileSync('python3',['-I','-c',`import sys
from PIL import Image
a=Image.open(sys.argv[1]).convert('RGBA');b=Image.open(sys.argv[2]).convert('RGBA')
w,h=min(a.size[0],b.size[0]),min(a.size[1],b.size[1]);bad=0;n=0
def flat(p):
  al=p[3]/255;return tuple(p[k]*al+255*(1-al) for k in range(3))
for y in range(1,h-1):
  for x in range(1,w-1):
    n+=1;pa=flat(a.getpixel((x,y)));pb=flat(b.getpixel((x,y)))
    if max(abs(pa[k]-pb[k]) for k in range(3))>60:
      # allow anti-aliased edges: a match within 1 px
      if not any(max(abs(flat(b.getpixel((x+dx,y+dy)))[k]-pa[k]) for k in range(3))<=60 for dx in (-1,0,1) for dy in (-1,0,1)):bad+=1
print(a.size,b.size,bad,n)`,path.join(D,'t_gs.png'),path.join(D,'t.png')]).toString().trim();
  const m=o.match(/\) (\d+) (\d+)$/);{const px=cp.execFileSync('python3',['-I','-c','import sys\nfrom PIL import Image\na=Image.open(sys.argv[1]).convert("RGBA");print(a.getpixel((395,80)),a.getpixel((445,80)))',path.join(D,'t_gs.png')]).toString().trim();ok('eps: the image keeps its transparency (opaque half drawn, transparent half shows through)',/^\(34, 204, 68, 255\) \(\d+, \d+, \d+, 0\)$/.test(px),px)}
  ok('eps drawn by Ghostscript matches the artwork (pixels off by more than an edge)',m&&+m[1]<+m[2]*0.002,o)}
else console.log('SKIP Ghostscript render (set GSW)');
/* .ai: the PDF-compatible file */
const got=[];pg.on('download',d=>got.push(d));await pg.evaluate(()=>exportAsDlg(false));await pg.waitForTimeout(100);
await pg.evaluate(()=>{const b=document.querySelector('.fxm');b.querySelector('[data-k=fmt]').value='ai';b.querySelector('[data-k=range]').value='cur';[...b.querySelectorAll('button')].find(x=>x.textContent==='Export').click()});
for(let t=0;t<100&&!got.length;t++)await pg.waitForTimeout(100);const f=path.join(D,got[0].suggestedFilename());await got[0].saveAs(f);const t=fs.readFileSync(f).toString('latin1');
ok('ai: Eps Test.ai, a PDF Illustrator opens',/\.ai$/.test(f)&&/^%PDF-1\.\d/.test(t)&&/%%EOF\s*$/.test(t),path.basename(f));
ok('no page errors',!H.errs.length,H.errs);console.log(bad?'FAILED '+bad:'ALL PASS');await H.b.close();process.exit(bad?1:0)})();
