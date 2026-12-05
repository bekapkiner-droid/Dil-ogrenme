// Bitkili ders yolu: durak sayısı, sıradaki durak, tamamlanan durak, liste görünümü. node test/path.test.js (önce npm run build)
const {chromium}=require('playwright');
const path=require('path');
const assert=require('assert');
(async()=>{
  const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844}});
  const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.addInitScript(()=>{try{const r=JSON.parse(localStorage.getItem('filiz2')||'{}');r.intro=1;localStorage.setItem('filiz2',JSON.stringify(r))}catch(e){}});
  await p.goto('file://'+path.resolve(__dirname,'../www/index.html'));await p.waitForTimeout(700);
  assert.strictEqual((await p.$$('.pn')).length,16,'16 durak olmalı');
  assert.strictEqual(await p.evaluate(()=>document.querySelector('.pn.cur').dataset.i),'0','ilk durak sırada olmalı');
  assert((await p.$$('.pn.done')).length===0,'tamamlanan olmamalı');
  // ilk konuyu tamamla
  await p.evaluate(()=>{const g=groups()[0];g.w.forEach(w=>{S.words[wk(w)]={lvl:4,due:Date.now()+864e5,wrong:0}});save();render()});
  await p.waitForTimeout(500);
  assert.strictEqual(await p.evaluate(()=>document.querySelector('.pn.cur').dataset.i),'1','sıradaki durak 2. olmalı');
  assert.strictEqual((await p.$$('.pn.done')).length,1,'1 tamamlanmış durak');
  assert(await p.$('.pn.done .ck'),'tamamlanan duraktan onay işareti yok');
  assert((await p.$$('.pth path.on')).length===1,'tamamlanan bölüm yeşil olmalı');
  // duraklar ekran dışına taşmamalı
  const over=await p.evaluate(()=>[...document.querySelectorAll('.pn')].filter(e=>{const r=e.getBoundingClientRect();return r.left<0||r.right>innerWidth}).length);
  assert.strictEqual(over,0,'durak ekran dışına taşıyor');
  // durağa dokun: ders başlasın
  await p.click('.pn.cur');await p.waitForTimeout(900);
  assert(await p.$('.lesson'),'ders açılmadı');
  await p.click('[data-act=quit]');await p.waitForTimeout(900);
  // liste görünümü
  await p.click('[data-act=vp][data-v=list]');await p.waitForTimeout(600);
  assert((await p.$$('.gc')).length===16&&!(await p.$('.path')),'liste görünümü açılmadı');
  await p.click('[data-act=vp][data-v=path]');await p.waitForTimeout(600);
  assert(await p.$('.path'),'yol görünümüne dönülmedi');
  assert.deepStrictEqual(errs,[]);
  console.log('tamam: 16 durak, sıradaki durak, tamamlanma, liste/yol geçişi');
  await b.close();
})().catch(e=>{console.error(e);process.exit(1)});
