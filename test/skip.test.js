// Yazma sorusunu atlama. node test/skip.test.js (önce npm run build)
const {chromium}=require('playwright');
const path=require('path');
const assert=require('assert');
(async()=>{
  const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  const p=await (await b.newContext({viewport:{width:390,height:844}})).newPage();
  const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.addInitScript(()=>{localStorage.setItem('filiz2',JSON.stringify({lang:'en',intro:1,goal:60,words:{},custom:{},min:{},story:{},ts:1}))});
  await p.goto('file://'+path.resolve(__dirname,'../www/index.html'));await p.waitForTimeout(900);
  await p.click('[data-act=quick]');await p.waitForTimeout(700);
  assert(!(await p.$('[data-act=skip]')),'yazma dışı soruda atla düğmesi olmamalı');
  const idx=await p.evaluate(()=>V.lq.findIndex(q=>q.k==='type'));
  await p.evaluate(i=>{V.i=i;V.fb=null;render()},idx);await p.waitForTimeout(400);
  assert(await p.$('[data-act=skip]'),'yazma sorusunda atla düğmesi yok');
  const before=await p.evaluate(()=>({i:V.i,no:V.stat.no,lvl:Object.values(S.words).length}));
  await p.click('[data-act=skip]');await p.waitForTimeout(500);
  const after=await p.evaluate(()=>({i:V.i,no:V.stat.no,fb:!!V.fb,lvl:Object.values(S.words).length}));
  assert.strictEqual(after.i,before.i+1,'sonraki soruya geçmedi');
  assert.strictEqual(after.no,before.no,'atlamak yanlış sayılmamalı');
  assert(!after.fb,'atlamada geri bildirim çıkmamalı');
  assert.deepStrictEqual(errs,[]);
  console.log('tamam: yazmayı atla');
  await b.close();
})().catch(e=>{console.error(e);process.exit(1)});
