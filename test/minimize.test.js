// Alt menü küçülme ve kaydırma engellenmiyor. node test/minimize.test.js (önce npm run build)
const {chromium}=require('playwright');
const path=require('path');
const assert=require('assert');
(async()=>{
  const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  const ctx=await b.newContext({viewport:{width:390,height:844},hasTouch:true});
  const p=await ctx.newPage();
  const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.addInitScript(()=>{localStorage.setItem('filiz2',JSON.stringify({lang:'en',intro:1,goal:60,words:{},custom:{},min:{},story:{},ts:1}))});
  await p.goto('file://'+path.resolve(__dirname,'../www/index.html'));await p.waitForTimeout(900);
  const min=()=>p.evaluate(()=>document.getElementById('dock').classList.contains('min'));
  const pillW=()=>p.evaluate(()=>document.querySelector('.dock-pill').getBoundingClientRect().width);
  const full=await pillW();
  assert(!(await min()),'başta açık olmalı');
  // dokunmayla alt menüden başlayan kaydırma sayfayı kaydırmalı
  const cdp=await ctx.newCDPSession(p);
  const dk=await p.evaluate(()=>{const r=document.querySelector('.dk[data-tab=bahce]').getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2}});
  const T=(t,y)=>cdp.send('Input.dispatchTouchEvent',{type:t,touchPoints:t==='touchEnd'?[]:[{x:dk.x,y,id:1}]});
  await T('touchStart',dk.y);
  for(let i=1;i<=14;i++){await T('touchMove',dk.y-i*16);await p.waitForTimeout(16)}
  await T('touchEnd');await p.waitForTimeout(900);
  assert(await p.evaluate(()=>scrollY)>80,'alt menüden başlayan kaydırma sayfayı kaydırmadı');
  assert(await min(),'aşağı kaydırınca küçülmeli');
  assert(await pillW()<80,'küçük hâl dar olmalı: '+await pillW());
  // yukarı kaydırınca açılır
  await p.evaluate(()=>scrollBy(0,-60));await p.waitForTimeout(900);
  assert(!(await min()),'yukarı kaydırınca açılmalı');
  assert(Math.abs(await pillW()-full)<4,'tam genişliğe dönmedi');
  // küçükken dokununca açılır (sekme değişmez)
  await p.evaluate(()=>scrollBy(0,400));await p.waitForTimeout(700);
  assert(await min());
  await p.click('.dock-pill');await p.waitForTimeout(900);
  assert(!(await min()),'dokununca açılmalı');
  assert.strictEqual(await p.evaluate(()=>V.tab),'yol','açılırken sekme değişmemeli');
  assert.deepStrictEqual(errs,[]);
  console.log('tamam: küçülme, açılma, dokunarak açma, alttan kaydırma');
  await b.close();
})().catch(e=>{console.error(e);process.exit(1)});
