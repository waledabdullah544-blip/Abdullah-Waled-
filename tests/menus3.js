const L=require('./lib.js');
/* build 305: Photoshop effects (Unsharp Mask, Mosaic, Emboss, Glowing Edges, Grain, Posterize) change the drawing as they should; Envelope Distort makes / releases a warp;
   the Glyphs panel puts a glyph in at the text cursor; Find Font changes a font everywhere; Select ▸ Same ▸ Font Family */
(async()=>{const H=await L.open({page:{viewport:{width:1366,height:768}}}),pg=H.pg,M=pg.mouse,R0=H.R;let bad=0;const ok=(n,c,x)=>{console.log((c?'PASS ':'FAIL ')+n+(x!==undefined&&!c?' '+JSON.stringify(x):''));if(!c)bad++};
/* ---- effects: render the artboard with and without each effect ---- */
const fx=await pg.evaluate(async()=>{objs.slice().forEach(o=>o.g.remove());objs=[];ARTS[ABI].w=200;ARTS[ABI].h=120;
  const o=add('<rect x="10" y="10" width="180" height="100" fill="#3b82f6"/>');o.g.querySelector('rect').setAttribute('data-grad',JSON.stringify({t:'l',p:[10,0,190,0],s:[[0,'#0b3d91'],[1,'#ffd166']]}));syncGrads();sel=new Set([o]);commit();draw();
  const px=async()=>{const r=await MX.raster(MX.svgFor(null,null,ABI),200,120,1,'image/png','#ffffff');return r.c.getContext('2d').getImageData(0,0,200,120).data};
  const base=await px(),out={};
  for(const k of ['us','mo','em','gl','gn','ps']){o.g.dataset.fx=JSON.stringify([{...FXD[k]}]);fxUpd(o);draw();const d=await px();let diff=0;for(let i=0;i<d.length;i+=4)diff+=Math.abs(d[i]-base[i])+Math.abs(d[i+1]-base[i+1])+Math.abs(d[i+2]-base[i+2]);
    const lev=new Set();for(let i=0;i<d.length;i+=4)if(d[i+3]>250)lev.add(d[i]);let flat=0,tot=0;if(k==='mo'){for(let y=20;y<100;y++)for(let x=20;x<180;x++){const i=(y*200+x)*4,j=i+4;tot++;if(d[i]===d[j]&&d[i+1]===d[j+1])flat++}}
    out[k]={diff:Math.round(diff/(200*120)),levels:lev.size,flat:tot?+(flat/tot).toFixed(2):null,prim:(document.getElementById('fx'+oid(o))||{innerHTML:''}).innerHTML.match(/<fe[A-Za-z]+/g).join(',').slice(0,90)}}
  o.g.dataset.fx='[]';delete o.g.dataset.fx;fxUpd(o);draw();out.baseLevels=new Set([...base].filter((_,i)=>i%4===0)).size;return out});
ok('Unsharp Mask changes the picture',fx.us.diff>=1,fx.us);ok('Mosaic: flat cells (most neighbours the same colour)',fx.mo.flat>.8,fx.mo);ok('Emboss changes the picture',fx.em.diff>=5,fx.em);
ok('Glowing Edges: dark with bright edges (big change)',fx.gl.diff>=40,fx.gl);ok('Grain adds texture',fx.gn.diff>=2,fx.gn);ok('Posterize: only a few tone levels left',fx.ps.levels<=6&&fx.baseLevels>20,{ps:fx.ps,base:fx.baseLevels});
/* ---- Envelope Distort ---- */
await pg.evaluate(()=>{objs.slice().forEach(o=>o.g.remove());objs=[];const o=add('<rect x="100" y="100" width="200" height="80" fill="#e03131"/>');sel=new Set([o]);commit();draw()});
const b0=await pg.evaluate(()=>{const u=uni(objs);return[u.w,u.h]});await pg.evaluate(()=>{const m=MENUS.find(x=>x[0]==='Object')[1]().find(i=>i&&i.t==='Envelope Distort').sub().find(i=>i.t==='Make with Warp…');m.f()});await pg.waitForTimeout(200);
await pg.click('.fxm button[data-k="OK"]').catch(()=>{});await pg.waitForTimeout(250);
const ev=await pg.evaluate(()=>{const o=objs[0];o.bb=BBX(o);const u=uni([o]);return{warp:fxList(o).some(e=>e.t==='px'&&e.k==='warp'),h:Math.round(u.h),over:!!o.g.querySelector('[data-pxo]')}});
ok('Envelope Distort ▸ Make with Warp bends the shape (live)',ev.warp&&(ev.over||ev.h>b0[1]+5),{ev,b0});
await pg.evaluate(()=>{sel=new Set([objs[0]]);MX2.envRelease()});const er=await pg.evaluate(()=>{const o=objs[0];return{warp:fxList(o).some(e=>e.t==='px'&&e.k==='warp'),over:!!o.g.querySelector('[data-pxo]')}});
ok('Envelope Distort ▸ Release gives the plain shape back',!er.warp&&!er.over,er);
/* ---- Glyphs: double-click inserts at the text cursor ---- */
const P=await pg.evaluate(()=>{objs.slice().forEach(o=>o.g.remove());objs=[];sel=new Set();draw();return{px,py,z}}),W=(x,y)=>[R0.x+x*P.z+P.px,R0.y+y*P.z+P.py];
await pg.evaluate(()=>{DK.open('glyphs');const s=document.querySelector('#glyphsP select[data-k="g"]');s.value='3';s.dispatchEvent(new Event('change',{bubbles:true}))});
await pg.evaluate(()=>setTool('t'));await M.click(...W(120,150));await pg.waitForTimeout(150);await pg.keyboard.type('AB');
const cell=await pg.$('#glyphsP .gly[data-c="'+0x628+'"]');ok('the Glyphs panel shows the Arabic set',!!cell);if(cell){await cell.dblclick();await pg.waitForTimeout(150)}
await pg.keyboard.type('C');await pg.keyboard.press('Escape');await pg.waitForTimeout(150);
const gt=await pg.evaluate(()=>{const t=objs[objs.length-1]&&objs[objs.length-1].g.querySelector('text');return t?(t.getAttribute('data-raw')||t.textContent):''});
ok('double-clicking a glyph puts it in at the cursor while typing','ABبC'===gt,gt);
/* ---- Find Font + Select Same ---- */
await pg.evaluate(()=>{objs.slice().forEach(o=>o.g.remove());objs=[];['Cairo','Cairo','Amiri'].forEach((f,i)=>add('<text x="20" y="'+(40+i*40)+'" font-family="\''+f+'\',sans-serif" font-size="20" data-kind="pt">T'+i+'</text>'));sel=new Set([objs[0]]);draw()});
await pg.evaluate(()=>MX2.selSame('f'));const ss=await pg.evaluate(()=>[...sel].map(o=>objs.indexOf(o)).sort().join(','));ok('Select ▸ Same ▸ Font Family picks the two Cairo texts',ss==='0,1',ss);
await pg.evaluate(()=>MX2.findFont());await pg.waitForTimeout(150);await pg.selectOption('.fxm [data-k="from"]','Cairo');await pg.selectOption('.fxm [data-k="to"]','Tajawal');await pg.click('.fxm button[data-k="Change All"]');await pg.waitForTimeout(200);
const ff=await pg.evaluate(()=>objs.map(o=>o.g.querySelector('text').getAttribute('font-family').split(',')[0]));ok('Find Font ▸ Change All replaces Cairo with Tajawal (Amiri untouched)',ff[0]==="'Tajawal'"&&ff[1]==="'Tajawal'"&&ff[2]==="'Amiri'",ff);
ok('no page errors',!H.errs.length,H.errs);await H.b.close();process.exit(bad?1:0)})();
