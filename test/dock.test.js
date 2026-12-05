// Alt menü: basılı tut ve kaydır (fare ve dokunma). node test/dock.test.js (önce npm run build)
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
  const centers=()=>p.evaluate(()=>[...document.querySelectorAll('#dock .dk')].map(t=>{const r=t.getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2}}));
  const lens=()=>p.evaluate(()=>{const l=document.querySelector('.dock-pill .lens'),r=l.getBoundingClientRect();return{cx:r.x+r.width/2,held:l.classList.contains('held'),moving:l.classList.contains('moving')}});
  const tabNow=()=>p.evaluate(()=>V.tab);

  // 1) fare: seçili sekmeye basılı tut, 4. sekmeye kaydır, bırak
  let c=await centers();
  await p.mouse.move(c[0].x,c[0].y);await p.mouse.down();await p.waitForTimeout(120);
  let l=await lens();assert(l.held&&l.moving,'basılı tutunca mercek yükselmedi');
  for(let i=1;i<=14;i++){await p.mouse.move(c[0].x+(c[3].x-c[0].x)*i/14,c[0].y);await p.waitForTimeout(20)}
  l=await lens();assert(Math.abs(l.cx-c[3].x)<14,'mercek parmağı takip etmedi: '+l.cx+' / '+c[3].x);
  assert(await p.evaluate(()=>document.querySelectorAll('#dock .dk.under').length===1),'altındaki sekme vurgulanmadı');
  assert.strictEqual(await tabNow(),'yol','bırakmadan sekme değişmemeli');
  await p.mouse.up();await p.waitForTimeout(1500);
  assert.strictEqual(await tabNow(),'defter','bırakınca en yakın sekmeye geçmeli');
  l=await lens();c=await centers();assert(Math.abs(l.cx-c[3].x)<3&&!l.held&&!l.moving,'mercek yerine oturmadı');

  // 2) küçük kaydırma: aynı sekmede kalmalı
  await p.mouse.move(c[3].x,c[3].y);await p.mouse.down();await p.waitForTimeout(80);
  await p.mouse.move(c[3].x+12,c[3].y,{steps:4});await p.mouse.up();await p.waitForTimeout(900);
  assert.strictEqual(await tabNow(),'defter','küçük kaydırmada sekme değişmemeli');

  // 3) dokunma (tıklama) hâlâ çalışıyor
  await p.click('#dock .dk[data-tab=bahce]');await p.waitForTimeout(900);
  assert.strictEqual(await tabNow(),'bahce','dokununca sekme değişmeli');

  // 4) gerçek dokunma olayları: basılı tut, kaydır
  const cdp=await ctx.newCDPSession(p);
  c=await centers();
  const T=(type,x)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y:c[1].y,id:1}]});
  await T('touchStart',c[1].x);await p.waitForTimeout(100);
  for(let i=1;i<=10;i++){await T('touchMove',c[1].x+(c[4].x-c[1].x)*i/10);await p.waitForTimeout(25)}
  assert(Math.abs((await lens()).cx-c[4].x)<16,'dokunmayla mercek takip etmedi');
  await T('touchEnd');await p.waitForTimeout(1500);
  assert.strictEqual(await tabNow(),'ben','dokunmayla kaydırınca son sekmeye geçmeli');
  assert.deepStrictEqual(errs,[]);
  console.log('tamam: basılı tut, kaydır, bırak (fare ve dokunma), küçük kaydırma, dokunma');
  await b.close();
})().catch(e=>{console.error(e);process.exit(1)});
