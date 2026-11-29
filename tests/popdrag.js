const L=require('./lib.js');/* build 297: pop-ups and dialogs move by their title bar */
(async()=>{const H=await L.open({page:{viewport:{width:1366,height:768}}}),pg=H.pg;const M=pg.mouse;let bad=0;const ok=(n,c,x)=>{console.log((c?'PASS ':'FAIL ')+n+(x!==undefined&&!c?' '+JSON.stringify(x):''));if(!c)bad++};
await pg.keyboard.press('m');await H.drag(200,200,300,300);await pg.keyboard.press('v');await pg.waitForTimeout(150);
await pg.evaluate(()=>DK.open('properties'));await pg.waitForTimeout(200);
await pg.evaluate(()=>{const lk=[...document.querySelectorAll('#prp .prlk')].find(x=>x.dataset.pn==='stroke');lk.click()});await pg.waitForTimeout(250);
const r0=await pg.evaluate(()=>{const b=document.getElementById('prpop').getBoundingClientRect(),h=document.querySelector('#prpop>.pph').getBoundingClientRect();return{x:b.left,y:b.top,hx:h.left+40,hy:h.top+h.height/2}});
await M.move(r0.hx,r0.hy);await M.down();await M.move(r0.hx-300,r0.hy+120,{steps:10});await M.up();await pg.waitForTimeout(100);
const r1=await pg.evaluate(()=>{const b=document.getElementById('prpop').getBoundingClientRect();return{x:b.left,y:b.top,open:document.getElementById('prpop').classList.contains('on')}});
ok('the Stroke pop-up moves with its title bar and stays open',Math.abs(r1.x-(r0.x-300))<2&&Math.abs(r1.y-(r0.y+120))<2&&r1.open,{r0,r1});
// a field inside still works (no drag): weight input
const wi=await pg.evaluate(()=>{const i=document.querySelector('#prpop input');if(!i)return null;const b=i.getBoundingClientRect();return[b.left+10,b.top+5]});
if(wi){await M.click(...wi);ok('a field inside still gets the click',await pg.evaluate(()=>document.activeElement.tagName)==='INPUT')}
// dialog: Artboard Options via Object menu? use dkModal directly
await pg.keyboard.press('Escape');await pg.evaluate(()=>window.abOptions(0));await pg.waitForTimeout(200);
const d0=await pg.evaluate(()=>{const b=document.querySelector('.fxb'),t=b.querySelector(':scope>b').getBoundingClientRect(),r=b.getBoundingClientRect();return{x:r.left,y:r.top,hx:t.left+30,hy:t.top+t.height/2}});
await M.move(d0.hx,d0.hy);await M.down();await M.move(d0.hx+200,d0.hy-60,{steps:8});await M.up();
const d1=await pg.evaluate(()=>{const r=document.querySelector('.fxb').getBoundingClientRect();return{x:r.left,y:r.top}});ok('a dialog moves with its title',Math.abs(d1.x-(d0.x+200))<2&&Math.abs(d1.y-(d0.y-60))<2,{d0,d1});
console.log('errs',H.errs);console.log(bad?'FAILED '+bad:'ALL OK');await H.b.close()})();
