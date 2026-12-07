const L=require('./lib.js');
/* build 308: Align like Illustrator - one object aligns to the artboard, a click on an object inside the selection makes it the key object (bold outline, Align To switches, the panel does not need to be open), key object stays put, Distribute Spacing by a value, click again / Esc clears */
(async()=>{const H=await L.open({page:{viewport:{width:1366,height:768}}}),pg=H.pg;let bad=0;const ok=(n,c,x)=>{console.log((c?'PASS ':'FAIL ')+n+(x!==undefined&&!c?' '+JSON.stringify(x):''));if(!c)bad++};
const B=()=>pg.evaluate(()=>objs.map(o=>{const b=wbox(o);return[+b.x.toFixed(2),+b.y.toFixed(2),+b.w.toFixed(2),+b.h.toFixed(2)]}));
const S=(x,y)=>pg.evaluate(([x,y])=>({x:x*z+px,y:y*z+py}),[x,y]);
await pg.evaluate(()=>{add('<rect x="100" y="100" width="80" height="60" fill="#e03131"/>');add('<rect x="300" y="180" width="60" height="90" fill="#1971c2"/>');add('<rect x="480" y="140" width="100" height="40" fill="#2f9e44"/>');commit();draw()});
/* one object -> artboard */
await pg.evaluate(()=>{sel=new Set([objs[0]]);draw();DK.open('align')});await pg.waitForTimeout(150);
await pg.click('#alp [data-al="l"],[data-al="l"]');await pg.waitForTimeout(100);
let b=await B();ok('one object: Align Left goes to the artboard edge',Math.abs(b[0][0]-(await pg.evaluate(()=>ARTS[ABI].x)))<.01,b[0]);
/* build 309: a plain click on one object of a selection selects just that object (no automatic key object) */
await pg.evaluate(()=>{sel=new Set(objs);draw()});await pg.keyboard.press('v');
const c=await S(330,225);await H.click(c.x,c.y);await pg.waitForTimeout(150);
ok('a click on one object of a multiple selection selects just that object',await pg.evaluate(()=>sel.size===1&&objs.indexOf([...sel][0])===1&&!document.querySelector('#selg [data-alkey]')));
/* key object: Align To = Key Object, then click one of the selected objects */
await pg.evaluate(()=>{sel=new Set(objs);draw();DK.open('align')});await pg.waitForTimeout(150);await pg.selectOption('#alto','key');await pg.waitForTimeout(80);
await H.click(c.x,c.y);await pg.waitForTimeout(150);
ok('with Align To = Key Object, a click marks the key object and keeps the selection',await pg.evaluate(()=>sel.size===3&&!!document.querySelector('#selg [data-alkey]')));
const k0=(await B())[1];
await pg.click('[data-al="t"]');await pg.waitForTimeout(100);b=await B();
ok('Align Top aligns to the key object, which does not move',b[0][1]===k0[1]&&b[2][1]===k0[1]&&b[1][1]===k0[1]&&b[1][0]===k0[0],b);
/* distribute spacing 20 px horizontally around the key */
await pg.fill('#alsp','20');await pg.click('[data-sp="h"]');await pg.waitForTimeout(100);b=await B();
const sorted=b.slice().sort((p,q)=>p[0]-q[0]);ok('Distribute Spacing 20 px from the key object',Math.abs(sorted[1][0]-(sorted[0][0]+sorted[0][2])-20)<.05&&Math.abs(sorted[2][0]-(sorted[1][0]+sorted[1][2])-20)<.05&&b[1][0]===k0[0],b);
/* click the key again clears it */
const c2=await S(k0[0]+k0[2]/2,k0[1]+k0[3]/2);await H.click(c2.x,c2.y);await pg.waitForTimeout(150);
ok('a click on the key object again clears it',await pg.evaluate(()=>!document.querySelector('#selg [data-alkey]')));
/* a drag on a selected object still moves the selection, no key */
const before=await B();const d=await S(before[0][0]+before[0][2]/2,before[0][1]+before[0][3]/2);await H.drag(d.x,d.y,d.x+30,d.y+20);b=await B();
const zz=await pg.evaluate(()=>z);ok('dragging a selected object still moves the whole selection (no key set)',b.every((q,i)=>Math.abs(q[0]-before[i][0]-30/zz)<1.5&&Math.abs(q[1]-before[i][1]-20/zz)<1.5)&&await pg.evaluate(()=>!document.querySelector('#selg [data-alkey]')));
ok('no page errors',!H.errs.length,H.errs);
await H.b.close();process.exit(bad?1:0)})();
