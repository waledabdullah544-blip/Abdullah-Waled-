const L=require('./lib.js');
/* build 304: the rest of the menus, each one doing its job - Export As (PNG / JPEG / PDF, right size, no stretching), Export Selection, File Info in the SVG, Revert, Open Recent,
   Lock / Hide above + other layers, Crop Image (mouse), Rasterize, Object Mosaic, Convert / Expand Shape, Repeat (options, release), Paste on All Artboards, Edit Colors */
(async()=>{const H=await L.open({page:{viewport:{width:1366,height:768}}}),pg=H.pg,M=pg.mouse;let bad=0;const ok=(n,c,x)=>{console.log((c?'PASS ':'FAIL ')+n+(x!==undefined&&!c?' '+JSON.stringify(x):''));if(!c)bad++};
await pg.evaluate(()=>{window.__dl=[];window.fileDownload=(b,n)=>{__dl.push({b,n})};objs.slice().forEach(o=>o.g.remove());objs=[];sel=new Set();ARTS[ABI].w=400;ARTS[ABI].h=250;abSync&&abSync();draw()});
const wait=async(f,ms=8000)=>{const t=Date.now();while(Date.now()-t<ms){if(await pg.evaluate(f))return true;await pg.waitForTimeout(100)}return false};
/* ---- Export As ---- */
const ex=await pg.evaluate(async()=>{add('<rect x="20" y="20" width="200" height="120" fill="#e03131"/>');__dl=[];await MX.exportAs({fmt:'png',range:'cur',ppi:144,bg:'transparent',q:90});const b=await createImageBitmap(__dl[0].b);
  __dl=[];await MX.exportAs({fmt:'jpg',range:'cur',ppi:72,bg:'white',q:80});const j=__dl[0];
  __dl=[];await MX.exportAs({fmt:'pdf',range:'cur',ppi:150,bg:'white',q:90});const p=new Uint8Array(await __dl[0].b.arrayBuffer()),txt=new TextDecoder('latin1').decode(p);
  const xo=+txt.match(/startxref\n(\d+)/)[1],xr=txt.slice(xo).split('\n'),offs=xr.slice(3,3+5).map(l=>+l.slice(0,10)),objOk=offs.every((o,i)=>txt.slice(o).startsWith((i+1)+' 0 obj'));
  return{png:[b.width,b.height],pngName:'',jpg:j.b.type,pdf:{head:txt.startsWith('%PDF-1.4'),box:/\/MediaBox \[0 0 400 250\]/.test(txt),eof:/%%EOF$/.test(txt),objOk,jpeg:txt.includes('/DCTDecode')}}});
ok('Export As PNG 2x: exactly twice the artboard (400 x 250 -> 800 x 500), not stretched',ex.png[0]===800&&ex.png[1]===500,ex);
ok('Export As JPEG gives a JPEG',ex.jpg==='image/jpeg',ex);ok('Export As PDF: a valid PDF, page = artboard, image inside, every object where the index says',ex.pdf.head&&ex.pdf.box&&ex.pdf.eof&&ex.pdf.objOk&&ex.pdf.jpeg,ex.pdf);
const es=await pg.evaluate(async()=>{const o=add('<ellipse cx="300" cy="150" rx="40" ry="30" fill="#1971c2"/>');sel=new Set([o]);__dl=[];await MX.exportSel([o],{fmt:'png',ppi:144,bg:'transparent',q:90});const b=await createImageBitmap(__dl[0].b);return[b.width,b.height,__dl[0].n]});
ok('Export Selection: only the selection, at its own size (80 x 60 at 2x -> 160 x 120)',es[0]===160&&es[1]===120&&/selection/.test(es[2]),es);
ok('the old quick PNG export keeps the artboard proportions (it was always 1600 x 1200)',await pg.evaluate(async()=>{__dl=[];fileExportPNG();await new Promise(r=>setTimeout(r,800));const b=await createImageBitmap(__dl[0].b);return b.width===800&&b.height===500}));
/* ---- File Info ---- */
ok('File Info is saved with the document and written into the SVG',await pg.evaluate(()=>{window.docMeta?docMeta({...(window.DOCMETA||{}),info:{title:'Logo X',author:'Masar'}}):0;if(window.DOCMETA)DOCMETA.info={title:'Logo X',author:'Masar'};const s=fileSVGString();return/<title>Logo X<\/title>/.test(s)&&/<dc:creator>Masar<\/dc:creator>/.test(s)&&JSON.parse(docJSON()).meta.info.title==='Logo X'}));
/* ---- Revert + Open Recent ---- */
const rv=await pg.evaluate(async()=>{/* the plain save path (the browser's save window cannot be answered in a test) */const DS=docJSON();window.recentAdd&&recentAdd('test-doc.masar',DS);dkSaved();await new Promise(r=>setTimeout(r,100));const n0=objs.length;add('<rect x="0" y="0" width="10" height="10"/>');commit();MX.revert();const b=[...document.querySelectorAll('.fxm button')].find(x=>x.textContent==='Revert');if(b)b.click();await new Promise(r=>setTimeout(r,200));return{n0,n1:objs.length,recent:MX.recent().length}});
ok('Revert goes back to the saved version',rv.n1===rv.n0,rv);ok('the saved document is in Open Recent Files',rv.recent>=1,rv);
/* ---- Lock / Hide ---- */
const lk=await pg.evaluate(()=>{objs.slice().forEach(o=>o.g.remove());objs=[];const a=add('<rect x="0" y="0" width="100" height="100" fill="#111"/>'),b=add('<rect x="50" y="50" width="100" height="100" fill="#222"/>'),c=add('<rect x="400" y="400" width="50" height="50" fill="#333"/>'),d=add('<rect x="80" y="20" width="40" height="40" fill="#444"/>');
  sel=new Set([a]);MX.doLock(MX.above());const r1=[a,b,c,d].map(o=>!!o.g.dataset.lock);unlockAll();a.ly=1;b.ly=1;c.ly=2;d.ly=3;sel=new Set([a]);MX.doHide(MX.otherLayers());const r2=[a,b,c,d].map(o=>o.g.style.display==='none');showAll();return{r1,r2}});
ok('Lock ▸ All Artwork Above locks only what is above AND over the selection',JSON.stringify(lk.r1)==='[false,true,false,true]',lk);ok('Hide ▸ Other Layers hides everything not on the selection\'s layers',JSON.stringify(lk.r2)==='[false,false,true,true]',lk);
/* ---- Crop Image with the mouse ---- */
await pg.evaluate(()=>{objs.slice().forEach(o=>o.g.remove());objs=[];const c=document.createElement('canvas');c.width=200;c.height=100;const x=c.getContext('2d');x.fillStyle='#f00';x.fillRect(0,0,100,100);x.fillStyle='#00f';x.fillRect(100,0,100,100);
  const o=add('<image href="'+c.toDataURL()+'" x="50" y="50" width="200" height="100" preserveAspectRatio="none"/>');sel=new Set([o]);draw();MX.cropImage()});
await pg.waitForSelector('#crpc');const cb=await (await pg.$('#crpc')).boundingBox();/* drag a new rectangle over the right (blue) half */
/* the crop box starts as the whole image (Illustrator): drag its left edge to the middle */await M.move(cb.x+2,cb.y+cb.height/2);await M.down();await M.move(cb.x+cb.width*.5,cb.y+cb.height/2,{steps:8});await M.up();await pg.click('.fxm button[data-k="Apply"]');await pg.waitForTimeout(300);
const cr=await pg.evaluate(async()=>{const im=objs[0].g.querySelector('image');const I=new Image();await new Promise(r=>{I.onload=r;I.src=im.getAttribute('href')});const c=document.createElement('canvas');c.width=I.width;c.height=I.height;c.getContext('2d').drawImage(I,0,0);const p=c.getContext('2d').getImageData(Math.floor(I.width/2),Math.floor(I.height/2),1,1).data;
  return{w:I.width,h:I.height,x:+im.getAttribute('x'),wd:+im.getAttribute('width'),blue:p[2]>200&&p[0]<50}});
ok('Crop Image (mouse): dragging the left edge to the middle keeps the right half, placed where it was',cr.blue&&cr.w<=104&&cr.w>=96&&cr.h===100&&Math.abs(cr.x-150)<=3&&Math.abs(cr.wd-cr.w)<2,cr);
/* ---- Rasterize / Mosaic ---- */
const ra=await pg.evaluate(async()=>{objs.slice().forEach(o=>o.g.remove());objs=[];const a=add('<rect x="10" y="10" width="100" height="50" fill="#2f9e44"/>');sel=new Set([a]);await MX.rasterize([a],144,null);const im=objs[0].g.querySelector('image');return{n:objs.length,img:!!im,w:+im.getAttribute('width')}});
ok('Rasterize turns the selection into one image of the same size',ra.n===1&&ra.img&&Math.abs(ra.w-100)<1,ra);
const mo=await pg.evaluate(async()=>{const o=objs[0];sel=new Set([o]);await MX.mosaic({o,im:o.g.querySelector('image')},10,5,0,true);return{n:objs.length,rects:objs[0].g.querySelectorAll('rect').length,fill:objs[0].g.querySelector('rect').getAttribute('fill')}});
ok('Create Object Mosaic: a grid of tiles in the image colours',mo.n===1&&mo.rects===50&&/^#2f9e44$/i.test(mo.fill),mo);
/* ---- Shape ---- */
const sh=await pg.evaluate(()=>{objs.slice().forEach(o=>o.g.remove());objs=[];const a=add('<path d="M10 10H110V60H10Z" fill="#c33"/>'),b=add('<path d="M200 50A40 25 0 1 0 280 50A40 25 0 1 0 200 50Z" fill="#33c"/>');sel=new Set([a,b]);MX.convertToShape();const t=[a,b].map(o=>o.g.firstElementChild.tagName);sel=new Set([a]);MX.expandShape();return{t,after:a.g.firstElementChild.tagName}});
ok('Convert to Shape: a rectangle path becomes a live rectangle, an oval path a live ellipse',sh.t[0]==='rect'&&sh.t[1]==='ellipse',sh);ok('Expand Shape: back to a plain path',sh.after==='path',sh);
/* ---- Repeat ---- */
await pg.evaluate(()=>{objs.slice().forEach(o=>o.g.remove());objs=[];const a=add('<rect x="100" y="40" width="20" height="40" fill="#f08c00"/>');sel=new Set([a]);MX.repeatDlg('radial')});await pg.click('.fxm button[data-k="OK"]');await pg.waitForTimeout(150);
const rp1=await pg.evaluate(()=>({copies:objs[0].g.children.length,rep:!!objs[0].g.dataset.rep}));
await pg.evaluate(()=>{sel=new Set([objs[0]]);MX.repeatDlg(null,objs[0])});await pg.fill('.fxm [data-k="n"]','5');await pg.click('.fxm button[data-k="OK"]');await pg.waitForTimeout(150);
const rp2=await pg.evaluate(()=>objs[0].g.children.length);await pg.evaluate(()=>{sel=new Set([objs[0]]);MX.repRelease()});const rp3=await pg.evaluate(()=>({kids:objs[0].g.children.length,tag:objs[0].g.firstElementChild.tagName,rep:!!objs[0].g.dataset.rep}));
ok('Repeat ▸ Radial makes 8 copies around a centre',rp1.copies===8&&rp1.rep,rp1);ok('Repeat Options… rebuilds it (5 copies)',rp2===5,rp2);ok('Repeat ▸ Release gives the original back',rp3.kids===1&&rp3.tag==='rect'&&!rp3.rep,rp3);
/* ---- Paste on All Artboards ---- */
const pa=await pg.evaluate(()=>{objs.slice().forEach(o=>o.g.remove());objs=[];ARTS.push({id:2,n:'Artboard 2',x:500,y:0,w:400,h:250});abSync&&abSync();const a=add('<rect x="20" y="20" width="30" height="30" fill="#c33"/>');sel=new Set([a]);copySel();MX.pasteAll();const xs=[...sel].map(o=>Math.round(uni([o]).x)).sort((p,q)=>p-q);ARTS.pop();abSync&&abSync();return xs});
ok('Paste on All Artboards: one copy on each artboard, same place',JSON.stringify(pa)==='[20,520]',pa);
/* ---- Edit Colors ---- */
const ec=await pg.evaluate(()=>{objs.slice().forEach(o=>o.g.remove());objs=[];const a=add('<rect x="0" y="0" width="10" height="10" fill="#ff0000" stroke="#000000"/>');MX.recolor([a],c=>c.map(v=>255-v));const inv=[a.g.firstElementChild.getAttribute('fill'),a.g.firstElementChild.getAttribute('stroke')];
  const b=add('<rect x="0" y="0" width="10" height="10" fill="#000000"/>'),c=add('<rect x="50" y="0" width="10" height="10" fill="#123456"/>'),d=add('<rect x="100" y="0" width="10" height="10" fill="#ffffff"/>');MX.blendCols([d,b,c],'h');return{inv,mid:c.g.firstElementChild.getAttribute('fill')}});
ok('Edit Colors ▸ Invert Colors (fill and stroke)',ec.inv[0]==='#00ffff'&&ec.inv[1]==='#ffffff',ec);ok('Edit Colors ▸ Blend Horizontally: the middle one is halfway',/^#(7f|80)(7f|80)(7f|80)$/.test(ec.mid),ec);
ok('no page errors',!H.errs.length,H.errs);
await H.b.close();process.exit(bad?1:0)})();
