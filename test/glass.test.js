// Esneyen düğmeler, çeken ana düğme, anahtar topuzu ve seçici merceği. node test/glass.test.js (önce npm run build)
const {chromium}=require('playwright');
const path=require('path');
const assert=require('assert');
(async()=>{
  const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  const p=await (await b.newContext({viewport:{width:390,height:844}})).newPage();
  const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.addInitScript(()=>{localStorage.setItem('filiz2',JSON.stringify({lang:'en',intro:1,goal:60,words:{},custom:{},min:{},story:{},ts:1}))});
  await p.goto('file://'+path.resolve(__dirname,'../www/index.html'));await p.waitForTimeout(900);

  // 1) seçici: Yol -> Liste, mercek yeni düğmeye varmalı
  assert.strictEqual(await p.evaluate(()=>document.querySelectorAll('.seg .lens').length),1,'seçicide tek mercek olmalı');
  await p.click('[data-act=vp][data-v=list]');await p.waitForTimeout(250);
  assert.strictEqual(await p.evaluate(()=>document.querySelectorAll('.seg .lens').length),1,'yeniden çizimde tek mercek');
  await p.waitForTimeout(1300);
  const pos=await p.evaluate(()=>{const l=document.querySelector('.seg .lens').getBoundingClientRect(),b=document.querySelector('.seg button.on').getBoundingClientRect();return{lx:l.x,bx:b.x,lw:l.width,bw:b.width,mv:document.querySelector('.seg .lens').classList.contains('moving')}});
  assert(Math.abs(pos.lx-pos.bx)<2&&Math.abs(pos.lw-pos.bw)<3&&!pos.mv,'seçici merceği yerine oturmadı: '+JSON.stringify(pos));
  await p.click('[data-act=vp][data-v=path]');await p.waitForTimeout(1300);

  // 2) esneme: basınca küçülür, bırakınca yaylanma animasyonu
  const fab=await p.evaluate(()=>{const r=document.querySelector('.dock-fab').getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2}});
  await p.mouse.move(fab.x,fab.y);await p.mouse.down();await p.waitForTimeout(150);
  assert.strictEqual(await p.evaluate(()=>document.querySelector('.dock-fab').style.scale),'0.97 0.95','basınca esnemedi');
  // 3) çekme: parmakla biraz kayar
  await p.mouse.move(fab.x-30,fab.y-10,{steps:5});await p.waitForTimeout(80);
  const tr=await p.evaluate(()=>document.querySelector('.dock-fab').style.translate);
  assert(/^-?\d/.test(tr)&&tr!=='0px 0px','ana düğme parmağı takip etmedi: '+tr);
  await p.mouse.up();await p.waitForTimeout(50);
  assert(await p.evaluate(()=>document.querySelector('.dock-fab').getAnimations().some(a=>a.id==='jelly')),'bırakınca yaylanma animasyonu yok');
  await p.waitForTimeout(900);
  assert.strictEqual(await p.evaluate(()=>document.querySelector('.dock-fab').style.translate),'','çekme sonrası konum sıfırlanmadı');
  // dersi kapat
  await p.waitForTimeout(600);
  if(await p.$('[data-act=quit]')){await p.click('[data-act=quit]');await p.waitForTimeout(900)}

  // 4) anahtar: basılı tutunca topuz uzar
  await p.click('#dock .dk[data-tab=ben]');await p.waitForTimeout(900);
  await p.locator('.sw').first().scrollIntoViewIfNeeded();await p.waitForTimeout(300);
  const sw=await p.evaluate(()=>{const r=document.querySelector('.sw').getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2}});
  await p.mouse.move(sw.x,sw.y);await p.mouse.down();await p.waitForTimeout(350);
  const w=await p.evaluate(()=>parseFloat(getComputedStyle(document.querySelector('.sw i')).width));
  assert(w>28,'anahtar topuzu uzamadı: '+w);
  await p.mouse.up();
  assert.deepStrictEqual(errs,[]);
  console.log('tamam: seçici merceği, esneme, çekme, anahtar topuzu');
  await b.close();
})().catch(e=>{console.error(e);process.exit(1)});
