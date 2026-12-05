// Capacitor yerel bildirim akışı, sahte eklentiyle: node test/notify.test.js
const {chromium}=require('playwright');
const path=require('path');
const assert=require('assert');
(async()=>{
  const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844}});
  const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.addInitScript(()=>{
    window.__calls=[];
    window.Capacitor={isNativePlatform:()=>true,Plugins:{LocalNotifications:{
      cancel:async a=>{__calls.push(['cancel',a])},
      requestPermissions:async()=>({display:'granted'}),
      schedule:async a=>{__calls.push(['schedule',a])}}}};
  });
  await p.addInitScript(()=>{try{const r=JSON.parse(localStorage.getItem('filiz2')||'{}');r.intro=1;localStorage.setItem('filiz2',JSON.stringify(r))}catch(e){}});
  await p.goto('file://'+path.resolve(__dirname,'../www/index.html'));
  await p.waitForTimeout(600);
  assert(await p.$('#dock'),'alt menü yok');
  await p.click('[data-tab=ben]');await p.waitForTimeout(700);
  assert(await p.$('[data-act=notify]'),'bildirim anahtarı yok');
  await p.click('[data-act=notify]');await p.waitForTimeout(600);
  const calls=await p.evaluate(()=>__calls);
  const sch=calls.filter(c=>c[0]==='schedule').pop();
  assert(sch,'schedule çağrılmadı');
  const n=sch[1].notifications;
  assert(n.find(x=>x.id===2&&x.schedule.on.hour===19),'akşam hatırlatması yok');
  assert.deepStrictEqual(errs,[]);
  console.log('tamam: bildirimler planlandı',JSON.stringify(n.map(x=>x.id)));
  await b.close();
})().catch(e=>{console.error(e);process.exit(1)});
