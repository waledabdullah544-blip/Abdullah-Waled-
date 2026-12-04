/* build 308: Shape Builder on a busy drawing (70 shapes + 20 lines, ~1900 regions): first hover and the rebuild after a click stay under 0.9 s (they were 1.2 / 1.5 s) */
const L=require('./lib.js');let bad=0;(async()=>{const H=await L.open({page:{viewport:{width:1366,height:768}}});const pg=H.pg;
for(const [n,lines] of [[20,0],[40,10],[70,20]]){
await pg.evaluate(([n,lines])=>{objs.slice().forEach(o=>o.g.remove());objs=[];sel=new Set();let s=7;const r=()=>(s=(s*16807)%2147483647)/2147483647;
 for(let i=0;i<n;i++){const k=r();if(k<.4)add('<circle cx="'+(150+r()*450)+'" cy="'+(120+r()*350)+'" r="'+(25+r()*70)+'" fill="hsl('+(r()*360|0)+',60%,60%)"/>');else if(k<.7)add('<rect x="'+(120+r()*450)+'" y="'+(100+r()*350)+'" width="'+(40+r()*120)+'" height="'+(30+r()*110)+'" fill="hsl('+(r()*360|0)+',60%,60%)"/>');else{const cx=150+r()*450,cy=120+r()*350,R=30+r()*60;let d='';for(let j=0;j<10;j++){const a=j*Math.PI/5,rr=j%2?R*.45:R;d+=(j?'L':'M')+(cx+rr*Math.sin(a)).toFixed(1)+' '+(cy-rr*Math.cos(a)).toFixed(1)}add('<path d="'+d+'Z" fill="hsl('+(r()*360|0)+',60%,60%)"/>')}}
 for(let i=0;i<lines;i++)add('<path d="M'+(100+r()*500)+' '+(80+r()*400)+'C'+(100+r()*500)+' '+(80+r()*400)+' '+(100+r()*500)+' '+(80+r()*400)+' '+(100+r()*500)+' '+(80+r()*400)+'" fill="none" stroke="#000" stroke-width="1.5"/>');
 commit();sel=new Set(objs);draw()},[n,lines]);
await pg.keyboard.press('Shift+m');await pg.waitForTimeout(100);
const t0=Date.now();await pg.mouse.move(H.R.x+380,H.R.y+300);await pg.waitForTimeout(30);const hover=await pg.evaluate(()=>new Promise(ok=>requestAnimationFrame(()=>ok(1))));const tHover=Date.now()-t0;
const faces=await pg.evaluate(()=>SBX.cache().faces.length);
// hover sweep: 20 moves, measure frame time
const t1=Date.now();for(let i=0;i<20;i++){await pg.mouse.move(H.R.x+250+i*15,H.R.y+250+(i%5)*20);}await pg.evaluate(()=>new Promise(ok=>requestAnimationFrame(()=>ok(1))));const tSweep=(Date.now()-t1)/20;
const t2=Date.now();await H.click(380,300);await pg.evaluate(()=>new Promise(ok=>requestAnimationFrame(()=>ok(1))));const tClick=Date.now()-t2;
const t3=Date.now();await pg.mouse.move(H.R.x+390,H.R.y+310);await pg.evaluate(()=>new Promise(ok=>requestAnimationFrame(()=>ok(1))));const tAfter=Date.now()-t3;
console.log('shapes',n,'lines',lines,'faces',faces,'first hover ms',tHover,'per move ms',tSweep.toFixed(0),'click ms',tClick,'next hover (rebuild) ms',tAfter);if(n===70&&(tHover>900||tAfter>900)){console.log('FAIL Shape Builder too slow on a busy drawing');bad=1}else console.log('PASS Shape Builder stays responsive with '+faces+' regions')}
if(H.errs.length)bad=1;console.log('errs',H.errs);await H.b.close();process.exit(bad)})();
