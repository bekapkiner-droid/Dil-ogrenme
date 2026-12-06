// İlk açılış karşılaması ve dil seçici. node test/welcome.test.js (önce npm run build)
const {chromium}=require('playwright');
const path=require('path');
const assert=require('assert');
(async()=>{
  const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  const p=await (await b.newContext({viewport:{width:390,height:844}})).newPage();
  const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.goto('file://'+path.resolve(__dirname,'../www/index.html'));await p.waitForTimeout(900);
  assert(await p.$('.welcome'),'ilk açılışta karşılama yok');
  assert(await p.evaluate(()=>document.getElementById('dock').classList.contains('off')),'karşılamada alt menü kapalı olmalı');
  await p.click('.wl-c:nth-child(3)');await p.waitForTimeout(300);
  assert.strictEqual(await p.evaluate(()=>S.lang),'de','dil seçilmedi');
  await p.click('.wl-go');await p.waitForTimeout(900);
  assert(!(await p.$('.welcome')),'karşılama kapanmadı');
  assert(await p.$('.pn'),'ana ekran açılmadı');
  // dil menüsü
  assert(!(await p.isVisible('.lmenu')),'menü kapalı başlamalı');
  await p.click('.lbtn');await p.waitForTimeout(400);
  assert(await p.isVisible('.lmenu'),'menü açılmadı');
  await p.click('.lo:nth-child(2)');await p.waitForTimeout(500);
  assert.strictEqual(await p.evaluate(()=>S.lang),'es','menüden dil değişmedi');
  assert(!(await p.isVisible('.lmenu')),'seçince menü kapanmalı');
  await p.click('.lbtn');await p.waitForTimeout(300);await p.mouse.click(330,60);await p.waitForTimeout(400);
  assert(!(await p.isVisible('.lmenu')),'dışarı tıklayınca kapanmalı');
  // hedef menüsü
  await p.click('[aria-label="Haftalık hedef"]');await p.waitForTimeout(400);
  const m=await p.evaluate(()=>{const r=document.querySelector('.goalp .lmenu').getBoundingClientRect();return{l:r.left,r:r.right}});
  assert(m.l>=0&&m.r<=390,'hedef menüsü ekran dışına taşıyor: '+JSON.stringify(m));
  await p.click('.goalp .lo:nth-child(3)');await p.waitForTimeout(500);
  assert.strictEqual(await p.evaluate(()=>S.goal),90,'hedef değişmedi');
  await p.click('.lbtn');await p.waitForTimeout(400);
  const l=await p.evaluate(()=>{const r=document.querySelector('.top .lmenu').getBoundingClientRect();return{l:r.left,r:r.right}});
  assert(l.l>=0&&l.r<=390,'dil menüsü ekran dışına taşıyor: '+JSON.stringify(l));
  assert.deepStrictEqual(errs,[]);
  console.log('tamam: karşılama, dil seçimi, açılır menü');
  await b.close();
})().catch(e=>{console.error(e);process.exit(1)});
