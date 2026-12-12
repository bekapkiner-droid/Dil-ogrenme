// Çince: veri bütünlüğü, pinyin gösterimi, ders akışı, hikaye. node test/zh.test.js (önce npm run build)
const {chromium}=require('playwright');
const path=require('path');
const assert=require('assert');
(async()=>{
  const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  const p=await (await b.newContext({viewport:{width:390,height:844}})).newPage();
  const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.addInitScript(()=>{localStorage.setItem('filiz2',JSON.stringify({lang:'zh',intro:1,goal:60,words:{},custom:{},min:{},story:{},ts:1}))});
  await p.goto('file://'+path.resolve(__dirname,'../www/index.html'));await p.waitForTimeout(900);
  // veri: 16 grup, her biri 6 kelime ve cümle; hepsinin pinyini var; cümle parçaları kelime ya da ek sözlükte
  const d=await p.evaluate(()=>{const g=groups(),bad=[];
    g.forEach(x=>{if(x.w.length!==6)bad.push('kelime sayısı '+x.id);x.w.forEach(w=>{if(!w.p)bad.push('pinyin yok '+w.tr)});
      x.s.forEach(s=>s.t.split(' ').forEach(t=>{if(!PY[t])bad.push('cümle parçası pinyinsiz: '+t)}))});
    const all=g.flatMap(x=>x.w.map(w=>w.t));if(new Set(all).size!==all.length)bad.push('yinelenen kelime');
    return{n:g.length,bad,st:L.zh.st.length}});
  assert.strictEqual(d.n,16);assert.deepStrictEqual(d.bad,[]);assert.strictEqual(d.st,4);
  assert(await p.$('.pn'),'yol yok');
  // ders: baştan sona doğru cevaplarla
  await p.click('[data-act=quick]');await p.waitForTimeout(700);
  let guard=0;
  while(!(await p.$('.lesson h2'))&&guard++<60){
    const q=await p.evaluate(()=>{const q=V.lq[V.i];return q&&{k:q.k,t:q.w&&q.w.t,tr:q.w&&q.w.tr,p:q.w&&q.w.p,tiles:q.tiles,st:q.s&&q.s.t}});
    if(!q)break;
    if(q.k==='intro'){assert(await p.$('.big .py'),'tanıtımda pinyin yok');await p.click('[data-act=next]')}
    else if(q.k==='tr2t'||q.k==='t2tr'||q.k==='listen'){
      const ans=q.k==='tr2t'?q.tr:q.t;
      await p.click(`.opt[data-pick="${ans}"]`);
      if(q.k!=='tr2t')assert(await p.$('.opt .py'),'seçeneklerde pinyin yok');
      await p.click('[data-act=next]')}
    else if(q.k==='type'){await p.fill('#ty',q.p.normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/ü/g,'u').toUpperCase());await p.click('[data-act=check]');
      assert(await p.$('.fb.ok'),'pinyin cevabı kabul edilmedi: '+q.p);await p.click('[data-act=next]')}
    else{
      for(const t of q.st.split(' ')){const i=q.tiles.findIndex((x,k)=>x===t&&!false);
        const idx=await p.evaluate(t=>{const bs=[...document.querySelectorAll('[data-tile]')];const e=bs.find(b=>b.firstChild&&b.firstChild.textContent===t);return e?e.dataset.tile:null},t);
        await p.click(`[data-tile="${idx}"]`)}
      await p.click('[data-act=check]');assert(await p.$('.fb.ok'),'cümle kurma kabul edilmedi: '+q.st);await p.click('[data-act=next]')}
    await p.waitForTimeout(150);
  }
  assert(await p.$('.lesson h2'),'ders bitmedi');
  // hikaye
  await p.evaluate(()=>{V.view='home';V.tab='hikaye';render()});await p.waitForTimeout(500);
  await p.click('[data-act=story]');await p.waitForTimeout(500);
  assert(await p.$('.py2'),'hikayede pinyin yok');
  assert.deepStrictEqual(errs,[]);
  console.log('tamam: Çince veri, pinyin, ders, hikaye');
  await b.close();
})().catch(e=>{console.error(e);process.exit(1)});
