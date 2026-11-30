const L=require('./lib.js');
/* build 307: Shape Builder reads every closed area - areas enclosed only by lines (#, triangle of lines, crossing curves), and drag merges several of them (Illustrator) */
(async()=>{const H=await L.open({page:{viewport:{width:1366,height:768}}}),pg=H.pg;let bad=0;const ok=(n,c,x)=>{console.log((c?'PASS ':'FAIL ')+n+(x!==undefined&&!c?' '+JSON.stringify(x):''));if(!c)bad++};
const setup=async mk=>{await pg.evaluate(()=>{objs.slice().forEach(o=>o.g.remove());objs=[];sel=new Set();commit();draw()});await pg.evaluate(mk);await pg.evaluate(()=>{sel=new Set(objs);draw()});await pg.keyboard.press('Shift+m');await pg.waitForTimeout(120);await pg.evaluate(()=>{DEF.fill='#e03131'})};
const S=(x,y)=>pg.evaluate(([x,y])=>({x:x*z+px,y:y*z+py}),[x,y]);
const made=()=>pg.evaluate(()=>objs.filter(o=>{const e=o.g.querySelector('path');return e&&e.getAttribute('fill')==='#e03131'}).map(o=>{const b=wbox(o);return[Math.round(b.x),Math.round(b.y),Math.round(b.w),Math.round(b.h)]}));
const grid=()=>{['M300 200L300 500','M400 200L400 500','M500 200L500 500','M250 260L560 260','M250 440L560 440'].forEach(d=>add('<path d="'+d+'" fill="none" stroke="#000" stroke-width="2"/>'));commit();draw()};
await setup(grid);let p=await S(350,350);await H.click(p.x,p.y);await pg.waitForTimeout(200);
let m=await made();ok('click inside a # of lines fills that cell',m.length===1&&Math.abs(m[0][0]-300)<2&&Math.abs(m[0][2]-100)<3&&Math.abs(m[0][3]-180)<3,m);
ok('the lines stay (5 lines + the new shape)',await pg.evaluate(()=>objs.length===6));
await setup(grid);let a=await S(350,350),b=await S(450,350);await H.drag(a.x,a.y,b.x,b.y);await pg.waitForTimeout(200);
m=await made();ok('drag across two cells makes one shape of both',m.length===1&&Math.abs(m[0][2]-200)<3,m);
await setup(()=>{['M260 480L420 180','M380 180L560 480','M220 440L600 440'].forEach(d=>add('<path d="'+d+'" fill="none" stroke="#000" stroke-width="2"/>'));commit();draw()});p=await S(410,380);await H.click(p.x,p.y);await pg.waitForTimeout(200);
m=await made();ok('triangle made of three lines',m.length===1&&m[0][3]>200,m);
await setup(()=>{add('<path d="M250 300C350 150 450 450 560 300" fill="none" stroke="#000" stroke-width="2"/>');add('<path d="M250 340C350 500 450 200 560 340" fill="none" stroke="#000" stroke-width="2"/>');add('<path d="M290 200L290 460" fill="none" stroke="#000" stroke-width="2"/>');commit();draw()});
p=await S(330,320);await H.click(p.x,p.y);await pg.waitForTimeout(200);m=await made();ok('area between crossing curves and a line',m.length===1,m);
/* the hole in the middle of a ring of four circles */
await setup(()=>{[[300,300],[380,300],[300,380],[380,380]].forEach(([x,y])=>add('<circle cx="'+x+'" cy="'+y+'" r="50" fill="#74c0fc" stroke="#000"/>'));commit();draw()});
p=await S(340,340);await H.click(p.x,p.y);await pg.waitForTimeout(200);m=await made();ok('the hole between four circles is a region',m.length===1&&m[0][2]<60,m);
await pg.keyboard.press('Control+z');await pg.waitForTimeout(150);ok('undo',await pg.evaluate(()=>objs.length===4));
ok('no page errors',!H.errs.length,H.errs);
await H.b.close();process.exit(bad?1:0)})();
