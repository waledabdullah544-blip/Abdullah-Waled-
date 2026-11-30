const L=require('./lib.js');
/* build 308: area type takes the shape exactly - every letter inside the shape, the shape filled edge to edge (also both sides of a ring / U / crescent), horizontal and vertical */
const SH={
 star:'M300 120L336 228L450 228L358 296L392 404L300 338L208 404L242 296L150 228L264 228Z',
 ring:'M300 110A150 150 0 1 1 299.9 110ZM300 190A70 70 0 1 0 300.1 190Z',
 U:'M160 120L230 120L230 300Q230 350 300 350Q370 350 370 300L370 120L440 120L440 310Q440 420 300 420Q160 420 160 310Z',
 crescent:'M330 110A160 160 0 1 0 330 430A200 200 0 0 1 330 110Z',
 heart:'M300 420C120 300 150 150 240 150C280 150 300 190 300 210C300 190 320 150 360 150C450 150 480 300 300 420Z',
 hexagon:'M300 110L430 185L430 335L300 410L170 335L170 185Z'};
const TXT='Masar flows text inside any shape exactly like it is drawn so every line hugs the outline from edge to edge and nothing leaks outside the path at all. ';
(async()=>{const H=await L.open({page:{viewport:{width:1366,height:900}}}),pg=H.pg;let bad=0;const ok=(n,c,x)=>{console.log((c?'PASS ':'FAIL ')+n+(x!==undefined&&!c?' '+JSON.stringify(x):''));if(!c)bad++};
const OUT=process.env.ATOUT||'';
for(const vt of [false,true])for(const [nm,d] of Object.entries(SH)){
  await pg.evaluate(()=>{objs.slice().forEach(o=>o.g.remove());objs=[];sel=new Set();commit();z=1;px=200;py=60;view();draw()});
  await pg.evaluate(d=>{add('<path d="'+d+'" fill="#fff3bf" stroke="#000" stroke-width="1"/>');commit();draw()},d);
  await pg.evaluate(t=>setTool(t),vt?'vat':'at');await pg.waitForTimeout(80);
  /* click on the outline */
  const c=await pg.evaluate(()=>{const e=objs[0].g.querySelector('path'),q=e.getPointAtLength(e.getTotalLength()*0.02);return{x:q.x*z+px,y:q.y*z+py}});
  await H.click(c.x,c.y);await pg.waitForTimeout(250);
  await pg.evaluate(t=>{/* typing is slow: put the text in through the editor like a paste */const ta=document.getElementById('ted');ta.value=t;ta.dispatchEvent(new Event('input',{bubbles:true}))},TXT.repeat(4));await pg.waitForTimeout(400);
  await pg.keyboard.press('Escape');await pg.waitForTimeout(300);
  /* pixel check: the text alone, then the shape alone (filled black); every dark text pixel must lie inside the shape (1 px anti-alias tolerance) */
  const clip={x:H.R.x+200+100,y:H.R.y+60+80,width:400,height:380};
  const info=await pg.evaluate(()=>{const o=objs[0],t=o.g.querySelector('text');sel=new Set();setTool('v');draw();return{has:!!t,n:t?t.textContent.replace(/\s/g,'').length:0,of:t&&t.getAttribute('data-of')==='1'}});
  await pg.evaluate(()=>{const o=objs[0];o.g.querySelectorAll('path').forEach(p=>{p.__f=p.getAttribute('fill');p.__s=p.getAttribute('stroke');p.setAttribute('fill','none');p.setAttribute('stroke','none')});o.g.querySelectorAll('text').forEach(t=>{t.__f=t.getAttribute('fill');t.setAttribute('fill','#000')});document.getElementById('selg').style.display='none';document.getElementById('abg').style.opacity=0});
  await pg.waitForTimeout(60);const A=(await pg.screenshot({clip})).toString('base64');
  await pg.evaluate(()=>{const o=objs[0];o.g.querySelectorAll('text').forEach(t=>t.style.visibility='hidden');const p=o.g.querySelector('path[data-tpath="frame"]')||[...o.g.querySelectorAll('path')].find(p=>!p.closest('text'));const q=[...o.g.querySelectorAll('path')].filter(p=>!p.closest('text'));q.forEach(p=>{p.setAttribute('fill','#000');p.setAttribute('fill-rule','evenodd')})});
  await pg.waitForTimeout(60);const B=(await pg.screenshot({clip})).toString('base64');
  const r=await pg.evaluate(async([A,B])=>{const ld=s=>new Promise(ok=>{const im=new Image();im.onload=()=>{const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const x=c.getContext('2d');x.drawImage(im,0,0);ok(x.getImageData(0,0,im.width,im.height))};im.src='data:image/png;base64,'+s});
    const a=await ld(A),b=await ld(B),W=a.width,H=a.height,dk=(d,i)=>d.data[i*4]<110;let out=0,ink=0,pts=[];
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x;if(!dk(a,i))continue;ink++;let inside=false;for(let dy=-1;dy<=1&&!inside;dy++)for(let dx=-1;dx<=1&&!inside;dx++){const xx=x+dx,yy=y+dy;if(xx>=0&&yy>=0&&xx<W&&yy<H&&dk(b,yy*W+xx))inside=true}if(!inside){out++;if(pts.length<3)pts.push([x,y])}}
    return{ink,out,pts}},[A,B]);
  await pg.evaluate(()=>{const o=objs[0];o.g.querySelectorAll('text').forEach(t=>{t.style.visibility='';t.setAttribute('fill',t.__f||'#000')});o.g.querySelectorAll('path').forEach(p=>{if(p.__f!==undefined){p.__f===null?p.removeAttribute('fill'):p.setAttribute('fill',p.__f);p.__s===null?p.removeAttribute('stroke'):p.setAttribute('stroke',p.__s)}});document.getElementById('selg').style.display='';document.getElementById('abg').style.opacity=''});
  r.chars=info.n;r.of=info.of;
  ok((vt?'vertical ':'')+nm+': every letter inside the shape (pixels)',info.has&&r.out===0&&r.ink>500,r);
  if(OUT){await pg.evaluate(d=>{const g=document.createElementNS('http://www.w3.org/2000/svg','path');g.setAttribute('d',d);g.setAttribute('fill','#fff8db');g.setAttribute('stroke','#e8590c');g.setAttribute('stroke-width','1.2');g.id='__show';document.getElementById('layer').prepend(g)},d);
    await pg.screenshot({path:OUT+'/'+(vt?'v_':'h_')+nm+'.png',clip:{x:H.R.x+200+100,y:H.R.y+60+80,width:400,height:380}});await pg.evaluate(()=>document.getElementById('__show').remove())}
}
ok('no page errors',!H.errs.length,H.errs);
await H.b.close();process.exit(bad?1:0)})();
