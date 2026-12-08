const L=require('./lib.js');
(async()=>{const H=await L.open(),pg=H.pg;let bad=0;const ok=(n,c,x)=>{console.log((c?'PASS ':'FAIL ')+n+(x?' '+x:''));if(!c)bad++};
await pg.keyboard.press('t');await H.click(300,300);await pg.keyboard.type('مسار Masar');await pg.keyboard.press('Escape');await pg.waitForTimeout(800);
const r=await pg.evaluate(async()=>{const fam=objs[0].g.querySelector('text').getAttribute('font-family');await document.fonts.ready;
 const s=MX.svgFor(null,null,0),e=await fontEmbed(s);
 const A=ARTS[0];const o=await MX.raster(s,A.w,A.h,1,'image/png','#fff');
 return{fam,face:/@font-face/.test(e),data:/url\(data:font|url\("?data:/.test(e),len:e.length-s.length,png:o.c.toDataURL().length,
  bad:await fontEmbed('<svg xmlns="http://www.w3.org/2000/svg"><text font-family="sans-serif">x</text></svg>')}});
ok('the text font is embedded in the exported svg',r.face&&r.data,JSON.stringify({fam:r.fam,len:r.len}));
ok('raster export still renders',r.png>1000);
ok('generic families are left alone',!/@font-face/.test(r.bad));
console.log('errs',H.errs);console.log(bad||H.errs.length?'FAILED '+bad:'ALL OK');await H.b.close()})();
