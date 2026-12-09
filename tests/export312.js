const L=require('./lib.js'),fs=require('fs'),path=require('path'),cp=require('child_process');
/* build 312: Export As - TIFF, PSD (layers), BMP, TGA, DXF, TXT and a custom artboard range ("1, 3") */
(async()=>{const H=await L.open(),pg=H.pg;let bad=0;const ok=(n,c,x)=>{console.log((c?'PASS ':'FAIL ')+n+(c?'':' '+JSON.stringify(x)));if(!c)bad++};
const D=process.env.DLDIR||fs.mkdtempSync(path.join(require('os').tmpdir(),'mx-'));
await pg.evaluate(()=>{objs.slice().forEach(o=>o.g.remove());objs=[];sel=new Set();draw();window.DOCNAME='Exp Test';abNew();abNew();
  ARTS.forEach((A,i)=>{add('<rect x="'+(A.x+20)+'" y="'+(A.y+20)+'" width="100" height="60" fill="#ff0000"/>');add('<path d="M'+(A.x+30)+' '+(A.y+200)+'C'+(A.x+80)+' '+(A.y+120)+' '+(A.x+160)+' '+(A.y+280)+' '+(A.x+220)+' '+(A.y+200)+'" fill="none" stroke="#0000ff" stroke-width="3"/>')});
  add('<text x="'+(ARTS[0].x+40)+'" y="'+(ARTS[0].y+320)+'" font-size="24" font-family="Arial">Hello Masar</text>');ABI=0;commit();draw()});
const run=async(fmt,range,rng,n)=>{const got=[];const h=d=>got.push(d);pg.on('download',h);
  await pg.evaluate(()=>exportAsDlg(false));await pg.waitForTimeout(100);
  await pg.evaluate(([f,r,g])=>{const b=document.querySelector('.fxm');b.querySelector('[data-k=fmt]').value=f;b.querySelector('[data-k=range]').value=r;const i=b.querySelector('[data-k=rng]');i.value=g;i.dispatchEvent(new Event('input'));if(r!=='rng')b.querySelector('[data-k=range]').value=r;b.querySelector('[data-k=ppi]').value='72';
    [...b.querySelectorAll('button')].find(x=>x.textContent==='Export').click()},[fmt,range,rng]);
  for(let t=0;t<100&&got.length<n;t++)await pg.waitForTimeout(100);await pg.waitForTimeout(300);pg.off('download',h);
  const files=[];for(const d of got){const f=path.join(D,d.suggestedFilename());await d.saveAs(f);files.push(f)}return files};
const py=(code,f)=>cp.execFileSync('python3',['-c',code,f]).toString().trim();
for(const f of ['tif','gif','bmp','tga','psd']){const F=await run(f,'rng','1, 3',2);
  ok(f+': range "1, 3" exports artboards 1 and 3 only',F.length===2&&/Artboard-1\./.test(F[0])&&/Artboard-3\./.test(F[1]),F.map(x=>path.basename(x)));
  if(!F.length)continue;const r=py('import sys;from PIL import Image;im=Image.open(sys.argv[1]);im.load();im=im.convert("RGBA");print(im.format if hasattr(im,"format") else "",im.size[0],im.size[1],im.getpixel((50,40)),im.getpixel((5,5)))',F[0]);
  ok(f+': a valid file that opens, the red rectangle is red',/\(255, 0, 0, 255\)/.test(r),r)}
{const F=await run('psd','cur','',1);const r=py('import sys,struct;b=open(sys.argv[1],"rb").read();print(b[:4],struct.unpack(">H",b[12:14])[0])',F[0]);ok('psd: header 8BPS, 4 channels',/8BPS'? 4/.test(r),r)}
{const F=await run('dxf','all','',3);ok('dxf: all 3 artboards',F.length===3,F.map(x=>path.basename(x)));const t=fs.readFileSync(F[0],'utf8');const pl=(t.match(/\nPOLYLINE\n/g)||[]).length,vx=(t.match(/\nVERTEX\n/g)||[]).length;
  ok("dxf: only artboard 1 art (rectangle + curve) and its text (outlines, or TEXT when the font cannot be read), file ends with EOF",(pl===2&&/\nTEXT\n[^]*Hello Masar/.test(t)||pl>=8)&&vx>30&&/0\nEOF\n$/.test(t)&&/SECTION\n2\nENTITIES/.test(t),{pl,vx});
  const ys=[...t.matchAll(/\n20\n(-?[\d.]+)\n/g)].map(m=>+m[1]);ok('dxf: y is up (inside the artboard height)',ys.every(y=>y>=-1&&y<=1000),Math.min(...ys))}
{const F=await run('txt','cur','',1);const t=fs.readFileSync(F[0],'utf8');ok('txt: the document text',/Hello Masar/.test(t),t)}
{const F=await run('png','rng','2',1);ok('png with range "2": only artboard 2',F.length===1,F.map(x=>path.basename(x)))}
{const F=await run('pdf','rng','2-3',1);const t=fs.readFileSync(F[0]).toString('latin1');ok('vector pdf with range "2-3": 2 pages',(t.match(/\/Type \/Page\b/g)||[]).length===2,(t.match(/\/Type \/Page\b/g)||[]).length)}
{const r=await pg.evaluate(async()=>{const c=document.createElement('canvas');c.width=300;c.height=200;const x=c.getContext('2d');const g=x.createLinearGradient(0,0,300,0);g.addColorStop(0,'#ff0000');g.addColorStop(.5,'#00ff00');g.addColorStop(1,'#0000ff');x.fillStyle=g;x.fillRect(0,0,300,150);
    const b=await MXenc.encGIF(c).arrayBuffer();return Array.from(new Uint8Array(b))});const f=require('path').join(D,'grad.gif');fs.writeFileSync(f,Buffer.from(r));
  const o=py('import sys;from PIL import Image;im=Image.open(sys.argv[1]);im.load();a=im.convert("RGBA");src=[(int(255*max(0,1-2*x/300)) if x<150 else 0,int(255*(1-abs(x-150)/150)),int(255*max(0,2*x/300-1)) if x>150 else 0) for x in range(300)];e=max(max(abs(a.getpixel((x,70))[k]-src[x][k]) for k in range(3)) for x in range(300));print(im.size,e,a.getpixel((10,180))[3])',f);
  ok('gif: a gradient with 300 colours keeps every pixel within 12 levels; the empty part is transparent',/\(300, 200\) ([0-9]|1[0-2]) 0$/.test(o),o)}
ok('no page errors',!H.errs.length,H.errs);
console.log(bad?'FAILED '+bad:'ALL PASS');await H.b.close();process.exit(bad?1:0)})();
