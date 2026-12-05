// Seri kalkanı: reklamla ve yapbozla kazanma, kalkanın bir günü kurtarması. node test/shield.test.js (önce npm run build)
const {chromium}=require('playwright');
const path=require('path');
const assert=require('assert');
(async()=>{
  const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844}});
  const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.addInitScript(()=>{
    window.__ad=[];
    window.Capacitor={isNativePlatform:()=>true,Plugins:{
      AdMob:{initialize:async()=>{__ad.push('init')},prepareRewardVideoAd:async o=>{__ad.push(['prep',o])},showRewardVideoAd:async()=>({type:'coin',amount:1})},
      LocalNotifications:{checkPermissions:async()=>({display:'granted'}),requestPermissions:async()=>({display:'granted'}),cancel:async()=>{},schedule:async()=>{}}}};
    const d=n=>{const x=new Date();x.setDate(x.getDate()-n);return x.getFullYear()+'-'+(x.getMonth()+1)+'-'+x.getDate()};
    // dün yok, evvelsi gün ve ondan önceki gün var; 1 kalkan
    localStorage.setItem('filiz2',JSON.stringify({lang:'en',goal:60,words:{},custom:{},story:{},shield:1,min:{[d(2)]:5,[d(3)]:3},ts:1}));
  });
  await p.addInitScript(()=>{try{const r=JSON.parse(localStorage.getItem('filiz2')||'{}');r.intro=1;localStorage.setItem('filiz2',JSON.stringify(r))}catch(e){}});
  await p.goto('file://'+path.resolve(__dirname,'../www/index.html'));await p.waitForTimeout(700);
  // 1) açılışta kalkan dünü kurtarmalı
  let st=await p.evaluate(()=>({n:streakInfo().n,shield:S.shield,covered:Object.keys(S.cover||{}).length}));
  assert.deepStrictEqual(st,{n:2,shield:0,covered:1},'kalkan dünü kurtarmadı: '+JSON.stringify(st));
  // 2) kalkan yokken aynı durumda seri sıfırlanır
  const lost=await p.evaluate(()=>{const c=S.cover;S.cover={};const n=streakInfo().n;S.cover=c;return n});
  assert.strictEqual(lost,0,'kalkansız seri sıfırlanmalıydı');
  // 3) reklam izle: kalkan +1
  await p.click('[data-tab=ben]');await p.waitForTimeout(700);
  assert((await p.textContent('main')).includes('Kalkan: 0 / 2'),'kalkan sayacı yok');
  await p.click('[data-act=watchad]');await p.waitForTimeout(800);
  assert.strictEqual(await p.evaluate(()=>S.shield),1,'reklam sonrası kalkan yok');
  const ad=await p.evaluate(()=>__ad);
  assert(ad[0]==='init'&&ad[1][0]==='prep'&&ad[1][1].isTesting===true,'reklam test kimliğiyle istenmedi: '+JSON.stringify(ad));
  // 4) yapboz: 3 kelimeyi doğru sırala
  await p.click('[data-act=puzzle]');await p.waitForTimeout(700);
  for(let r=0;r<3;r++){
    const word=await p.evaluate(()=>V.pz.words[V.pz.i].t.toLowerCase());
    for(const ch of [...word]){
      const idx=await p.evaluate(c=>V.pz.tiles.findIndex((t,i)=>t===c&&!V.pz.used.includes(i)),ch);
      assert(idx>=0,'harf bulunamadı '+ch);
      await p.click(`[data-pt="${idx}"]`);
    }
    await p.click('[data-act=pcheck]');await p.waitForTimeout(500);
  }
  assert((await p.textContent('.lesson h2')).includes('Seri kalkanı kazandın'),'yapboz sonu mesajı yok');
  assert.strictEqual(await p.evaluate(()=>S.shield),2,'yapboz sonrası kalkan 2 olmalı');
  // 5) dolu kalkan: tuşlar kapalı
  await p.click('[data-act=home]');await p.waitForTimeout(900);
  await p.click('[data-tab=ben]');await p.waitForTimeout(700);
  assert(await p.$('[data-act=watchad][disabled]'),'dolu kalkanda reklam tuşu açık');
  assert.deepStrictEqual(errs,[]);
  console.log('tamam: kalkan kurtarma, reklam, yapboz');
  await b.close();
})().catch(e=>{console.error(e);process.exit(1)});
