/* Remove Tool with the real LaMa model: node tests/tools/rmlama_tool.js <masar.html> <dir with onnxruntime-web 1.20.1 dist files> <photo.png> <out.png>
   huggingface.co is mapped to a local server on 127.0.0.1:8444 that serves Carve/LaMa-ONNX (like /tmp/mdl/srv.js); paints the spoon in skimage's coffee.png */
const {chromium}=require('playwright'),fs=require('fs'),[HTML,ORT,PHOTO,OUT]=process.argv.slice(2);
(async()=>{const b=await chromium.launch({args:['--host-resolver-rules=MAP huggingface.co 127.0.0.1:8444','--no-sandbox']}),pg=await b.newPage({viewport:{width:1400,height:900},ignoreHTTPSErrors:true}),ctx=pg.context();
await ctx.route('https://cdn.jsdelivr.net/npm/onnxruntime-web@1.20.1/**',r=>{const f=ORT+'/'+r.request().url().split('/').pop().split('?')[0];if(!fs.existsSync(f))return r.fulfill({status:404,body:'no'});r.fulfill({body:fs.readFileSync(f),contentType:/js$|mjs$/.test(f)?'text/javascript':'application/wasm',headers:{'access-control-allow-origin':'*'}})});
const errs=[];pg.on('pageerror',e=>errs.push(e.message));
await pg.goto('file://'+require('path').resolve(HTML));await pg.waitForTimeout(700);await pg.evaluate(()=>localStorage.setItem('masar.home.start','0'));await pg.reload();await pg.waitForTimeout(900);
const url='data:image/png;base64,'+fs.readFileSync(PHOTO).toString('base64');
await pg.evaluate(u=>{const o=add('<image href="'+u+'" x="50" y="50" width="600" height="400" preserveAspectRatio="none"/>');sel=new Set([o]);commit();z=1;px=100;py=60;draw()},url);
const ok=await pg.evaluate(()=>RMTOOL.start());console.log('started',ok);
/* paint the spoon: image px → screen */
const toS=await pg.evaluate(()=>{const im=objs[0].g.querySelector('image'),M=im.getScreenCTM();return{a:M.a,b:M.b,c:M.c,d:M.d,e:M.e,f:M.f}});
const P=(x,y)=>[toS.a*(50+x)+toS.c*(50+y)+toS.e,toS.b*(50+x)+toS.d*(50+y)+toS.f];
await pg.evaluate(()=>{const r=document.querySelector('#rmbar input');r.value=46;r.dispatchEvent(new Event('input'))});
let [x,y]=P(412,64);await pg.mouse.move(x,y);await pg.mouse.down();for(let t=0;t<=1;t+=.05){[x,y]=P(412+(376-412)*t,64+(245-64)*t);await pg.mouse.move(x,y)}
for(const [a,c] of [[366,250],[345,265],[340,290],[360,315],[385,312],[400,285],[385,262],[362,280]]){[x,y]=P(a,c);await pg.mouse.move(x,y,{steps:4})}
const t0=Date.now();await pg.mouse.up();
for(let i=0;i<600;i++){const s=await pg.evaluate(()=>document.querySelector('#rmbar .rmst')&&document.querySelector('#rmbar .rmst').textContent);if(/Removed in/.test(s||'')){console.log(s,(Date.now()-t0)/1000+'s');break}if(i%20===0)console.log(s);await pg.waitForTimeout(500)}
const out=await pg.evaluate(()=>objs[0].g.querySelector('image').getAttribute('href'));fs.writeFileSync(OUT,Buffer.from(out.split(',')[1],'base64'));
console.log('hist',await pg.evaluate(()=>hi),'errs',errs);await b.close()})();
