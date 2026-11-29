const L=require('./lib.js');
/* build 298: Appearance like Illustrator (labelled weight, an Opacity line under each stroke / fill, drop-down panels under the clicked word), Align as a full pop-up, smooth None swatch */
(async()=>{const H=await L.open({page:{viewport:{width:1366,height:768}}}),pg=H.pg;const M=pg.mouse;let bad=0;const ok=(n,c,x)=>{console.log((c?'PASS ':'FAIL ')+n+(x!==undefined&&!c?' '+JSON.stringify(x):''));if(!c)bad++};
await pg.keyboard.press('m');await H.drag(200,200,320,300);await pg.keyboard.press('v');
await pg.evaluate(()=>DK.open('properties'));await pg.waitForTimeout(150);
await pg.evaluate(()=>{const lk=[...document.querySelectorAll('#prp .prlk')].find(x=>x.dataset.pn==='appearance');lk.click()});await pg.waitForTimeout(250);
const rowsTxt=await pg.evaluate(()=>[...document.querySelectorAll('#app .apr')].map(r=>r.innerText.replace(/\s+/g,' ').trim()+(r.querySelector('input')?'['+[...r.querySelectorAll('input')].map(i=>i.value||i.placeholder).join('|')+']':'')));
ok('Appearance rows: Stroke with px weight, an Opacity line under stroke and fill, object Opacity',rowsTxt.length===5&&/^Stroke:/.test(rowsTxt[0])&&/px/.test(rowsTxt[0])&&/Opacity/.test(rowsTxt[1])&&/^Fill:/.test(rowsTxt[2])&&/Opacity/.test(rowsTxt[3])&&/Opacity: Default/.test(rowsTxt[4]),rowsTxt);
// Stroke: opens the Stroke panel right under it, Appearance stays open
const sl=await pg.evaluate(()=>{const n=[...document.querySelectorAll('#app .apn')].find(x=>/^Stroke/.test(x.textContent));const r=n.getBoundingClientRect();return[r.left+10,r.top+r.height/2,r.bottom]});
await M.click(sl[0],sl[1]);await pg.waitForTimeout(250);
let st=await pg.evaluate(()=>{const f=document.getElementById('flypop');return{fly:f.classList.contains('on'),title:f.querySelector('.pph span')&&f.querySelector('.pph span').textContent,top:Math.round(f.getBoundingClientRect().top),app:document.getElementById('prpop').classList.contains('on')}});
ok('clicking "Stroke:" opens the Stroke panel under it, Appearance stays open',st.fly&&/Stroke/.test(st.title)&&st.app&&Math.abs(st.top-sl[2])<6,st);
// a field in the flyout works without closing anything
await pg.evaluate(()=>{const i=document.querySelector('#flypop input');i&&i.focus()});
await pg.keyboard.press('Escape');await pg.waitForTimeout(100);ok('Esc closes the drop-down first, Appearance stays',await pg.evaluate(()=>!document.getElementById('flypop').classList.contains('on')&&document.getElementById('prpop').classList.contains('on')));
// Opacity: under the stroke -> Transparency
const ol=await pg.evaluate(()=>{const n=document.querySelector('#app .apr.sub .ap-op');const r=n.getBoundingClientRect();return[r.left+10,r.top+r.height/2]});
await M.click(ol[0],ol[1]);await pg.waitForTimeout(250);st=await pg.evaluate(()=>({t:(document.querySelector('#flypop .pph span')||{}).textContent,app:document.getElementById('prpop').classList.contains('on')}));
ok('clicking "Opacity:" opens Transparency under it',/Transparency/.test(st.t)&&st.app,st);
await pg.keyboard.press('Escape');await pg.waitForTimeout(100);st=await pg.evaluate(()=>({fly:document.getElementById('flypop').classList.contains('on'),app:document.getElementById('prpop').classList.contains('on')}));
ok('Esc again: closes the Transparency drop-down only',!st.fly&&st.app,st);
// stroke opacity 50 and weight 3 from the rows
await pg.evaluate(()=>{const i=document.querySelector('#app .apr.sub input[data-o="S0"]');i.value='50';i.dispatchEvent(new Event('change',{bubbles:true}))});await pg.waitForTimeout(150);
await pg.evaluate(()=>{const i=document.querySelector('#app input[data-w="S0"]');i.value='3';i.dispatchEvent(new Event('change',{bubbles:true}))});await pg.waitForTimeout(150);
st=await pg.evaluate(()=>{const e=fillables(objs[0])[0];return{so:e.getAttribute('stroke-opacity'),sw:e.getAttribute('stroke-width'),list:!!document.querySelector('#app datalist#apwl option')}});
ok('stroke opacity 50 % and weight 3 apply; the weight has a list of standard weights',+st.so===.5&&+st.sw===3&&st.list,st);
// Align opens as a full pop-up next to Properties
await pg.keyboard.press('Escape');await pg.waitForTimeout(100);await pg.evaluate(()=>document.getElementById('qA').click());await pg.waitForTimeout(250);
st=await pg.evaluate(()=>{const b=document.getElementById('prpop'),r=b.getBoundingClientRect(),al=b.querySelector('#alp');return{on:b.classList.contains('on'),title:(b.querySelector('.pph span')||{}).textContent,full:al?al.scrollHeight<=al.clientHeight+2:false,inView:r.bottom<=innerHeight,h:Math.round(r.height),txt:al?al.innerText.replace(/\s+/g,' ').slice(0,120):''}});
ok('Quick Actions › Align opens the whole Align panel as a pop-up (nothing cut)',st.on&&/Align/.test(st.title)&&st.full&&st.inView&&/Distribute Spacing/.test(st.txt)&&/Align To/.test(st.txt),st);
await pg.keyboard.press('Escape');await pg.waitForTimeout(100);
await pg.evaluate(()=>document.querySelector('#prp [data-more="align"]').click());await pg.waitForTimeout(200);ok('the ••• button next to Align opens it too',await pg.evaluate(()=>document.getElementById('prpop').classList.contains('on')&&/Align/.test(document.querySelector('#prpop .pph span').textContent)));
// control bar: the word Stroke opens the Stroke drop-down
await pg.keyboard.press('Escape');await pg.keyboard.press('Escape');await pg.waitForTimeout(100);await pg.evaluate(()=>{sel=new Set(objs);draw()});
await pg.evaluate(()=>{[...document.querySelectorAll('#fsbar .ctlk')].find(x=>x.textContent==='Stroke').click()});await pg.waitForTimeout(200);
ok('the word Stroke in the control bar opens the Stroke drop-down',await pg.evaluate(()=>document.getElementById('flypop').classList.contains('on')&&/Stroke/.test(document.querySelector('#flypop .pph span').textContent)));await pg.keyboard.press('Escape');
// None swatch: an SVG line, not a gradient
await pg.evaluate(()=>applyStyle({fill:'none'},true));await pg.waitForTimeout(150);
ok('the None swatch is drawn with a smooth SVG line',await pg.evaluate(()=>/svg/.test(getComputedStyle(document.getElementById('fqf')).backgroundImage)));
console.log('errs',H.errs);console.log(bad?'FAILED '+bad:'ALL OK');await H.b.close()})();
