const { chromium, webkit, devices } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const html = fs.readFileSync('index.html', 'utf8');
for (const match of html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)) {
  if (match[1].trim()) new vm.Script(match[1]);
}
new vm.Script(fs.readFileSync('relics.js', 'utf8'));
const dataStart=html.indexOf('const DATA=')+11;
let depth=0,quoted=false,escaped=false,dataEnd=dataStart;
for(;dataEnd<html.length;dataEnd++){
 const c=html[dataEnd];
 if(quoted){if(escaped)escaped=false;else if(c==='\\')escaped=true;else if(c==='"')quoted=false;continue;}
 if(c==='"')quoted=true;else if(c==='{')depth++;else if(c==='}'&&--depth===0)break;
}
const gameData=JSON.parse(html.slice(dataStart,dataEnd+1));
assert.equal(gameData.moves.length,160);
assert.equal(gameData.monsters.length,64);
assert.equal(new Set(gameData.moves.map(m=>m.name)).size,160);
for(let type=0;type<8;type++){
 const moves=gameData.moves.filter(m=>m.type===type);
 assert.equal(moves.length,20);
 assert.equal(new Set(moves.map(m=>m.effect)).size,20);
}
for(const m of gameData.moves){
 assert.ok(Number.isInteger(m.category)&&m.category>=0&&m.category<=2,m.name);
 assert.ok(Number.isInteger(m.power)&&m.power>=0,m.name);
 assert.ok(Number.isInteger(m.accuracy)&&m.accuracy>0&&m.accuracy<=100,m.name);
 assert.ok(Number.isInteger(m.pp)&&m.pp>0,m.name);
 assert.ok(Number.isInteger(m.effect)&&m.effect>=0&&m.effect<=19,m.name);
}
console.log('All 160 move definitions validated');
const relicVM=vm.createContext({});
vm.runInContext(fs.readFileSync('relics.js','utf8'),relicVM);
vm.runInContext(`for(let floor=0;floor<50;floor++){for(let n=0;n<100;n++){relics=[];relicFloor=-1;offerRelics(floor);const tiers=relicOffers.map(id=>RELICS.find(r=>r[0]===id)[2]);if(floor<22&&tiers.includes('E')||floor<36&&tiers.includes('L')||tiers.filter(t=>t==='L').length>1||floor>0&&floor%7===0&&tiers.includes('C'))throw Error('Invalid reward at '+floor)}}`,relicVM);
for (const name of ['peace','tower','disaster','resolve']) {
  const data = fs.readFileSync('assets/story-' + name + '.webp');
  assert.equal(data.toString('ascii',0,4),'RIFF');
  assert.equal(data.toString('ascii',8,12),'WEBP');
}
// Check the complete existing asset inventory before browser tests.
const requiredAssets = [
  ...Array.from({length:64},(_,i)=>'assets/monster-'+String(i+1).padStart(3,'0')+'.webp'),
  ...Array.from({length:8},(_,i)=>'assets/boss-'+String(i+1).padStart(2,'0')+'.webp'),
  ...['peace','tower','disaster','resolve'].map(x=>'assets/story-'+x+'.webp'),
  ...['war','mage','shield','fire','water','bolt','nature','weak','fang','rage','shock','dream','scale','crown','abyss','swift','life','heal','book','hour','poison','mirror','giant','sage','phoenix','twin','infinite','genesis','dragon','wheel'].map(x=>'assets/'+x+'.webp'),
  ...['battle','boss1','boss2','boss49','boss50','defeat','draft','victory'].map(x=>'audio/'+x+'.mp3')
];
for(const path of requiredAssets){
  const data=fs.readFileSync(path);
  assert.ok(data.length>12, path+' is empty or truncated');
  if(path.endsWith('.webp')){
    assert.equal(data.toString('ascii',0,4),'RIFF',path);
    assert.equal(data.toString('ascii',8,12),'WEBP',path);
  }else{
    assert.ok(data.toString('ascii',0,3)==='ID3'||(data[0]===255&&(data[1]&224)===224),path+' invalid MP3 header');
  }
}
console.log('Asset inventory checked: '+requiredAssets.length);
async function check(engine, options, label) {
  const browser = await engine.launch();
  try {
    const page = await browser.newPage(options);
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.goto('http://127.0.0.1:8000/');
    // Decode every shipped artwork in the actual browser engine.
    const imageFailures=await page.evaluate(async paths=>{
      const failures=[];
      for(let i=0;i<paths.length;i+=8){
        await Promise.all(paths.slice(i,i+8).map(async path=>{
          const img=new Image();
          try{img.src=path;await img.decode();if(!img.naturalWidth||!img.naturalHeight)throw Error('empty dimensions')}
          catch(e){failures.push(path+': '+e.message)}
        }));
      }
      return failures;
    },requiredAssets.filter(p=>p.endsWith('.webp')));
    assert.deepEqual(imageFailures,[]);
    console.log(label+': all 106 artworks decoded');

    const audioFailures=await page.evaluate(async paths=>{
      const failures=[];
      for(const path of paths){
        const audio=new Audio();
        try{
          await new Promise((resolve,reject)=>{
            const timer=setTimeout(()=>reject(Error('metadata timeout')),10000);
            audio.onloadedmetadata=()=>{clearTimeout(timer);resolve()};
            audio.onerror=()=>{clearTimeout(timer);reject(Error('media error'))};
            audio.preload='metadata';audio.src=path;audio.load();
          });
          if(!Number.isFinite(audio.duration)||audio.duration<=0)throw Error('invalid duration');
        }catch(e){failures.push(path+': '+e.message)}
        finally{audio.removeAttribute('src');audio.load()}
      }
      return failures;
    },requiredAssets.filter(p=>p.endsWith('.mp3')));
    assert.deepEqual(audioFailures,[]);
    await page.locator('#mcStory').waitFor({state:'visible'});
    for (let i=0;i<5;i++) {
      await page.waitForFunction(i => {
        const el=document.querySelector('#mcStory');
        return el?.dataset.scene===String(i) && el.querySelector('.storyArt').style.backgroundImage.includes('story-');
      }, i);
      if(i<4) await page.evaluate(() => storyNext());
    }
    await page.locator('.storySkip').click();
    await page.locator('#mcStory').waitFor({state:'detached'});
    // Isolate preview audio tests from the main playthrough.
    const previewPage=await browser.newPage(options);
    try {
      await previewPage.route('**/audio/[0-9]*.mp3',route=>route.fulfill({status:404,body:''}));
      await previewPage.goto('http://127.0.0.1:8000/?soundtrack=preview');
      await previewPage.locator('#mcStory').waitFor({state:'visible'});
      await previewPage.locator('.storySkip').click();
      await previewPage.evaluate(()=>{muted=true;music();});
      assert.equal(await previewPage.evaluate(()=>bgm.paused),true);
      await previewPage.evaluate(()=>{closeTitle();music();});
      await previewPage.waitForFunction(()=>/audio\/(draft|battle|victory|defeat|boss1|boss2|boss49|boss50)\.mp3$/.test(bgm.src));
      assert.equal(await previewPage.evaluate(()=>bgm.paused),true);
      console.log(label+': preview missing audio fallback and mute checked');
    } finally {await previewPage.close();}
    const checkScreen=async(name,selector)=>{
      const original=page.viewportSize();
      const sizes=label==='Desktop Chromium'?[{width:1280,height:720},{width:1920,height:1080},{width:3840,height:2160}]:[{width:390,height:844},{width:844,height:390}];
      try{
        for(const size of sizes){
          await page.setViewportSize(size);
          await page.locator(selector).filter({visible:true}).first().waitFor({state:'visible'});
          const result=await page.locator(selector).evaluateAll(elements=>{
            const w=document.documentElement.clientWidth;
            const visible=elements.filter(e=>e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden');
            return {count:visible.length,clipped:visible.filter(e=>{const r=e.getBoundingClientRect();return r.left< -2||r.right>w+2||r.width<1||r.height<1}).length};
          });
          assert.ok(result.count>0&&result.clipped===0,name+' '+JSON.stringify(size)+' '+JSON.stringify(result));
          console.log(label+' '+name+' '+size.width+'x'+size.height+' passed');
        }
      }finally{await page.setViewportSize(original)}
    };
    await checkScreen('title','#titleScreen button');
    await page.locator('#titleScreen button[onclick="openRecords()"]').click();
    await checkScreen('records','button[onclick="closeRecords()"],#recordsContent .record-stat');
    await page.locator('button[onclick="closeRecords()"]').click();

    await page.locator('#titleScreen button[onclick="openSettings()"]').click();
    await checkScreen('settings','#mcSettings button,#mcSettings select,#mcSettings input');
    await page.locator('#mcMute').check();
    assert.equal(await page.evaluate(()=>muted),false);
    await page.locator('#mcMute').uncheck();
    assert.deepEqual(await page.evaluate(()=>({muted,paused:bgm.paused})),{muted:true,paused:true});
    await page.locator('#mcSpeed').selectOption('fast');
    await page.locator('#bgmVolume').fill('32');
    await page.locator('#sfxVolumeControl').fill('48');
    const liveSettings=await page.evaluate(()=>({volume:bgm.volume,sfx:sfxVolume,fast}));
    assert.ok(Math.abs(liveSettings.volume-.32)<1e-6,'BGM volume mismatch');
    assert.ok(Math.abs(liveSettings.sfx-.48)<1e-6,'SFX volume mismatch');
    assert.equal(liveSettings.fast,true);

    await page.locator('#mcSettings button[onclick*=".close()"]').click();
    await page.reload();
    await page.locator('#titleScreen button[onclick="openSettings()"]').click();
    assert.equal(await page.locator('#mcSpeed').inputValue(),'fast');
    assert.equal(await page.locator('#bgmVolume').inputValue(),'32');
    assert.equal(await page.locator('#sfxVolumeControl').inputValue(),'48');
    await page.locator('#mcSettings button[onclick="resetSettings()"]').click();
    await page.locator('#mcSettings button[onclick*=".close()"]').click();
    await page.locator('button[onclick="newTitleGame()"]').click();
    const relic = page.locator('button.relic-card').first();
    // No.005: a complete draft must explain and enforce the required relic.
    await relic.waitFor({state:'visible'});
    for(let i=0;i<3;i++) await page.locator('button[onclick="choose('+i+')"]').click();
    assert.ok((await page.locator('.mc-draft [role="status"]').textContent()).includes('レリック'));
    await page.locator('button[onclick="beginDraft()"]').click();
    assert.equal(await page.evaluate(()=>mode),'draft');
    await relic.click();
    for(let i=0;i<3;i++) await page.locator('button[onclick="choose('+i+')"]').click();
    assert.deepEqual(await page.evaluate(()=>[...pick]),[]);
    await checkScreen('draft','button[onclick^="choose("]');
    if(label==='Desktop Chromium'){
      await page.keyboard.press('1');
      assert.deepEqual(await page.evaluate(()=>[...pick]),[0]);
      await page.keyboard.press('1');
      assert.deepEqual(await page.evaluate(()=>[...pick]),[]);
    }
    for(let i=0;i<3;i++) await page.locator('button[onclick="choose('+i+')"]').click();
    await page.locator('button[onclick="beginDraft()"]').click();
    const matchupChecks=await page.evaluate(()=>[...document.querySelectorAll('.battle-actions .grid button[onclick^="act("]')].map(el=>{
      const action=el.getAttribute('onclick').match(/^act\(([0-3])\)$/);
      const m=action?party[a].moves[Number(action[1])]:undefined;
      return !!m&&(m.power?el.querySelector('.mc-matchup')?.textContent==='属性相性 ×'+mult(m,enemy[b]):!el.querySelector('.mc-matchup'));
    }));
    assert.ok(matchupChecks.length===4&&matchupChecks.every(Boolean),'No.005 matchup display');
    assert.equal(await page.locator('.mc-recent-log').count(),1);
    console.log(label+': No.005 relic guidance and matchup display passed');
    // Check responsive battle layout independently of later combat assertions.
    const initialViewport=page.viewportSize();
    const sizes=label==='Desktop Chromium'?[{width:1280,height:720},{width:1920,height:1080},{width:3840,height:2160}]:[{width:390,height:844},{width:844,height:390}];
    try{
      for(const size of sizes){
        await page.setViewportSize(size);
        await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
        const layout=await page.evaluate(()=>{
          const root=document.documentElement;
          const buttons=[...document.querySelectorAll('button[onclick^="act("]')].filter(e=>e.getClientRects().length);
          return {overflow:root.scrollWidth-root.clientWidth,buttons:buttons.length,clipped:buttons.filter(e=>{const r=e.getBoundingClientRect();return r.left< -1||r.right>root.clientWidth+1||r.width<1||r.height<1}).length};
        });
        const clippedText=await page.evaluate(()=>[...document.querySelectorAll('.battle-actions button')].filter(e=>e.getClientRects().length).flatMap(e=>[e,...e.querySelectorAll('*')]).filter(e=>{const c=getComputedStyle(e);return e.clientWidth>0&&['hidden','clip'].includes(c.overflowX)&&e.scrollWidth>e.clientWidth+2&&e.textContent.trim()}).map(e=>e.textContent.trim()));
        assert.deepEqual(clippedText,[],label+' clipped battle text '+JSON.stringify(size));
        assert.ok(layout.overflow<=2,label+' horizontal overflow '+JSON.stringify(size)+' '+JSON.stringify(layout));
        assert.ok(layout.buttons>0&&layout.clipped===0,label+' battle controls '+JSON.stringify(size));
        console.log(label+' responsive '+size.width+'x'+size.height+' passed');
      }
    }finally{await page.setViewportSize(initialViewport)}
    const move=page.locator('button[onclick^="act("]:enabled').first();
    await move.waitFor({state:'visible'});
    // Verify modal isolation before dispatching a real keyboard battle action.
    const beforeModal=await page.evaluate(()=>JSON.stringify({party,enemy,battleTurn,mode}));
    await page.evaluate(()=>openSettings());
    await page.keyboard.press('1');
    await page.keyboard.press('q');
    assert.equal(await page.evaluate(()=>JSON.stringify({party,enemy,battleTurn,mode})),beforeModal);
    await page.locator('#mcSettings button[onclick*=".close()"]').click();
    if(label==='Desktop Chromium'){
      const supported=await page.evaluate(()=>document.fullscreenEnabled);
      if(supported){
        await page.locator('#mcFullscreen').click();
        await page.waitForFunction(()=>!!document.fullscreenElement);
        await page.locator('#mcFullscreen').click();
        await page.waitForFunction(()=>!document.fullscreenElement);
      }
      const index=await move.evaluate(el=>Array.from(document.querySelectorAll('.battle-actions .grid button')).indexOf(el));
      assert.ok(index>=0&&index<4);
      await page.keyboard.press(String(index+1));
    }else await move.click();
    await page.waitForFunction(() => !busy);
    // Dispatch repeated actions synchronously while the first action owns the busy lock.
    const repeat=await page.evaluate(async()=>{
      if(mode!=='battle')return {skipped:true};
      const i=party[a].moves.findIndex(m=>m.left>0);
      if(i<0)return {skipped:true};
      const before=battleTurn;
      await Promise.all(Array.from({length:20},()=>act(i)));
      return {skipped:false,turns:battleTurn-before};
    });
    if(!repeat.skipped)assert.equal(repeat.turns,1,'Repeated attack must consume only one turn');

    // Exercise every move through the actual hit implementation, isolated from the saved run.
    const moveResults=await page.evaluate(async()=>{
      const original={random:Math.random,wait,effect,impact,elementSound,tone,say,relics,fast};
      const failures=[];
      try{
        Math.random=()=>0.01;wait=async()=>{};effect=()=>{};impact=()=>{};elementSound=()=>{};tone=()=>{};say=()=>{};relics=[];fast=true;
        for(const def of DATA.moves){
          const unit=()=>({name:'test',id:-1,hp:500,s:[1000,100,100,100,100,100],types:[def.type,def.type],trait:'',boost:[0,0],down:0,guard:0,status:0,duration:0,confusion:0,turn:0,used:false});
          const x=unit(),y=unit(),m={...def,left:def.pp};
          try{
            await hit(x,y,m,0);
            if(m.left!==def.pp-1)throw Error('PP');
            if(!Number.isFinite(x.hp)||!Number.isFinite(y.hp)||x.hp<0||y.hp<0)throw Error('HP');
            if(def.power&&y.hp>=500)throw Error('damage');
            if([4,10].includes(def.effect)&&x.hp<=500)throw Error('drain');
            if([5,11].includes(def.effect)&&x.hp>=500)throw Error('recoil');
            if(def.effect===7&&y.confusion<=0)throw Error('confusion');
            if(def.effect>=12&&def.effect<=14&&y.status!==def.effect-11)throw Error('status');
            if([15,16].includes(def.effect)&&x.boost[def.effect-15]!==1)throw Error('boost');
            if(def.effect===17&&x.hp!==800)throw Error('heal');
            if(def.effect===18&&x.guard!==2)throw Error('guard');
          }catch(e){failures.push(def.name+': '+e.message)}
        }
      }finally{Math.random=original.random;({wait,effect,impact,elementSound,tone,say,relics,fast}=original)}
      return failures;
    });
    assert.deepEqual(moveResults,[]);
    const boundaryFailures=await page.evaluate(async()=>{
      const old={random:Math.random,wait,effect,impact,elementSound,tone,say,relics,fast};
      const failures=[];
      const check=(name,ok)=>{if(!ok)failures.push(name)};
      const unit=()=>({name:'test',id:-1,hp:500,s:[1000,100,100,100,100,100],types:[0,0],trait:'',boost:[0,0],down:0,guard:0,status:0,duration:0,confusion:0,turn:0,used:false});
      try{
        wait=async()=>{};effect=()=>{};impact=()=>{};elementSound=()=>{};tone=()=>{};say=()=>{};relics=[];fast=true;
        const def=DATA.moves.find(m=>m.power>0&&m.effect===0);
        for(const status of [2,3]){
          const x=unit(),y=unit(),m={...def,left:def.pp};x.status=status;Math.random=()=>0;
          await hit(x,y,m,0);check('blocked status '+status,y.hp===500&&m.left===def.pp);
        }
        {const x=unit(),y=unit(),m={...def,left:def.pp};x.confusion=2;Math.random=()=>0;await hit(x,y,m,0);check('confusion self hit',x.hp===400&&y.hp===500&&x.confusion===1&&m.left===def.pp);}
        {const x=unit(),y=unit(),m={...def,accuracy:50,left:def.pp};Math.random=()=>.99;await hit(x,y,m,0);check('miss consumes PP',y.hp===500&&m.left===def.pp-1);}
        {const x=unit(),y=unit(),def=DATA.moves.find(m=>m.effect===17),m={...def,left:def.pp};x.hp=950;Math.random=()=>0;await hit(x,y,m,0);check('heal capped at max HP',x.hp===1000);}
      }finally{Math.random=old.random;({wait,effect,impact,elementSound,tone,say,relics,fast}=old)}
      return failures;
    });
    assert.deepEqual(boundaryFailures,[]);
    console.log(label+': status, miss, PP and healing boundary checks passed');

    console.log(label+': all 160 moves exercised');
    const formulaFailures=await page.evaluate(()=>{
      const failures=[],oldFloor=f,oldEnemy=enemy;
      const check=(label,actual,expected)=>{if(!Number.isFinite(actual)||Math.abs(actual-expected)>1e-8)failures.push(label+': '+actual+' != '+expected)};
      const unit=()=>({hp:1000,s:[1000,100,100,100,100,100],types:[0,0],trait:'',boost:[0,0],down:0,guard:0,turn:0,boss:false});
      try{
        f=1;
        for(let t=0;t<8;t++)for(let a=0;a<8;a++)for(let b=0;b<8;b++){
          const y=unit();y.types=[a,b];
          check('type '+t+'/'+a+'/'+b,mult({type:t},y),M[t][a]*(a===b?1:M[t][b]));
        }
        const x=unit(),y=unit(),m={type:0,category:0,power:100,effect:0};
        const base=damage(x,y,m);
        y.guard=2;check('guard',damage(x,y,m),base*.5);y.guard=0;
        x.boost[0]=1;check('boost',damage(x,y,m),base*1.25);x.boost[0]=0;
        x.trait='適応';check('adaptation',damage(x,y,m),base*1.2);x.trait='';
        x.hp=300;check('reversal',damage(x,y,{...m,effect:19}),base*2);
        f=50;x.boss=true;enemy=[x];x.hp=1000;
        const bossBase=damage(x,y,m),bossSpeed=speed(x);
        x.hp=500;check('boss damage',damage(x,y,m),bossBase*1.2);check('boss speed',speed(x),bossSpeed*1.25);
        for(let t=0;t<8;t++)check('boss resistance '+t,mult({type:t},x),1);
      }finally{f=oldFloor;enemy=oldEnemy}
      return failures;
    });
    assert.deepEqual(formulaFailures,[]);
    const relicFailures=await page.evaluate(()=>{
      const old={party,relics,phoenixUsed,dragonKills,logs,random:Math.random};
      const failures=[];
      const check=(name,a,b)=>{if(typeof b==='number'?(!Number.isFinite(a)||Math.abs(a-b)>1e-8):a!==b)failures.push(name+': '+a+' != '+b)};
      const x={hp:100,s:[100,100,100,100,100,100],types:[0,0],trait:'',turn:0},y={...x,status:2,boss:true};
      const m={type:0,category:0};
      try{
        party=[x];relics=['war','fire','rage','shock','crown'];
        check('stacked damage',relicDamage(x,y,m),1.1*1.2*1.3*1.4*1.3);
        relics=['shield','rage'];check('incoming damage',relicDamage(y,x,m),.92*1.2);
        relics=['heal','poison'];check('heal',relicHealFactor(),1.2);check('enemy poison',relicPoisonFactor(y),1.5);check('player poison',relicPoisonFactor(x),1);
        relics=['infinite'];Math.random=()=>.24;check('free PP',relicFreePP(false),true);check('enemy PP',relicFreePP(true),false);Math.random=()=>.25;check('PP boundary',relicFreePP(false),false);
        relics=['phoenix'];phoenixUsed=false;logs=[];x.hp=0;relicRevive(x);check('revival',x.hp,50);x.hp=0;relicRevive(x);check('one revival only',x.hp,0);
        x.trait='俊敏';check('speed trait',speed(x),150);
        x.trait='軽量';check('light trait',speed(x),103);
        x.trait='加速';x.turn=3;check('acceleration',speed(x),110);
      }finally{({party,relics,phoenixUsed,dragonKills,logs}=old);Math.random=old.random}
      return failures;
    });
    assert.deepEqual(relicFailures,[]);
    const individualRelicFailures=await page.evaluate(()=>{
      const old={party,relics,dragonKills,random:Math.random};
      const failures=[];
      const check=(name,a,b)=>{if(!Number.isFinite(a)||Math.abs(a-b)>1e-8)failures.push(name+': '+a+' != '+b)};
      const x={hp:100,s:[100,100,100,100,100,100],types:[0,0],boost:[0,0]},y={...x,types:[1,1],status:0,boss:true};
      try{
        party=[x];
        for(const [id,category,type,factor] of [['war',0,0,1.1],['mage',1,0,1.1],['fire',0,0,1.2],['water',0,1,1.2],['bolt',0,3,1.2],['nature',0,4,1.2],['rage',0,0,1.3],['crown',0,0,1.3],['abyss',0,0,1.5]]){
          relics=[id];check(id,relicDamage(x,y,{category,type}),factor);check(id+' enemy',relicDamage(y,x,{category,type}),id==='rage'?1.2:1);
        }
        relics=['weak'];for(let t=0;t<8;t++)check('weak '+t,relicDamage(x,y,{type:t,category:0}),mult({type:t},y)>1?1.15:1);
        for(const [id,status] of [['shock',2],['dream',3]]){relics=[id];y.status=status;check(id,relicDamage(x,y,{type:0,category:0}),1.4);y.status=0;check(id+' inactive',relicDamage(x,y,{type:0,category:0}),1);}
        relics=['scale'];x.hp=30;check('scale boundary',relicDamage(x,y,{type:0,category:0}),1.35);x.hp=31;check('scale inactive',relicDamage(x,y,{type:0,category:0}),1);
        relics=['dragon'];dragonKills=2;check('dragon',relicDamage(x,y,{type:0,category:0}),1.2);
        for(const [id,stats] of [['swift',[100,100,100,100,100,110]],['life',[110,100,100,100,100,100]],['giant',[125,100,100,100,100,100]],['genesis',[115,115,115,115,115,115]]]){
          relics=[id];const q={s:[100,100,100,100,100,100]};relicPrepare(q);relicPrepare(q);q.s.forEach((v,i)=>check(id+' '+i,v,stats[i]));relics=[];relicPrepare(q);q.s.forEach((v,i)=>check(id+' removed '+i,v,100));
        }
        relics=['wheel'];x.hp=50;Math.random=()=>0;relicWheel(x);check('wheel physical',x.boost[0],1);Math.random=()=>.5;relicWheel(x);check('wheel magic',x.boost[1],1);Math.random=()=>.9;relicWheel(x);check('wheel heal',x.hp,55);
        check('relic count',new Set(RELICS.map(r=>r[0])).size,30);
      }finally{({party,relics,dragonKills}=old);Math.random=old.random}
      return failures;
    });
    assert.deepEqual(individualRelicFailures,[]);
    const combatRelicFailures=await page.evaluate(async()=>{
      const old={party,relics,random:Math.random,wait,effect,impact,elementSound,tone,say,fast};
      const failures=[];
      const check=(name,a,b)=>{if(a!==b)failures.push(name+': '+a+' != '+b)};
      const unit=()=>({name:'test',hp:500,s:[1000,100,100,100,100,100],types:[0,0],trait:'',boost:[0,0],down:0,guard:0,status:0,duration:0,confusion:0,turn:0,used:false});
      try{
        wait=async()=>{};effect=()=>{};impact=()=>{};elementSound=()=>{};tone=()=>{};say=()=>{};fast=true;Math.random=()=>0;
        const attack={name:'test attack',type:0,category:0,power:100,accuracy:100,effect:0,left:5};
        const run=async(id,side=false)=>{const x=unit(),y=unit();party=[side?y:x];relics=id?[id]:[];await hit(x,y,{...attack},side);return {x,y,dealt:500-y.hp}};
        const base=await run('');
        const fang=await run('fang');check('fang',fang.x.hp,500+Math.round(fang.dealt*.1));
        const mirror=await run('mirror',true);check('mirror',mirror.x.hp,500-Math.round(mirror.dealt*.15));
        const abyss=await run('abyss');check('abyss cost',abyss.x.hp,450);
        const twin=await run('twin');check('twin',twin.dealt,base.dealt*2);
        const x=unit(),y=unit();party=[x];relics=['sage'];const m={...DATA.moves.find(m=>m.effect===15),left:5};await hit(x,y,m,false);check('sage',x.hp,550);
      }finally{Math.random=old.random;({party,relics,wait,effect,impact,elementSound,tone,say,fast}=old)}
      return failures;
    });
    assert.deepEqual(combatRelicFailures,[]);
    const traitFailures=await page.evaluate(async()=>{
      const old={party,relics,random:Math.random,wait,effect,impact,elementSound,tone,say,fast};
      const failures=[];
      const check=(name,a,b)=>{if(Math.abs(a-b)>1e-8||!Number.isFinite(a))failures.push(name+': '+a+' != '+b)};
      const unit=()=>({name:'test',hp:500,s:[1000,100,100,100,100,100],types:[0,0],trait:'',boost:[0,0],down:0,guard:0,status:0,duration:0,confusion:0,turn:0,used:false});
      try{
        wait=async()=>{};effect=()=>{};impact=()=>{};elementSound=()=>{};tone=()=>{};say=()=>{};fast=true;relics=[];party=[];Math.random=()=>0;
        const m={name:'test',type:0,category:0,power:100,accuracy:100,effect:0,left:5};
        const x=unit(),y=unit(),base=damage(x,y,m);
        x.trait='怪力';check('physical strength',damage(x,y,m),base*1.1);
        x.trait='不屈';x.hp=250;check('resolve',damage(x,y,m),base*1.1);x.hp=251;check('resolve inactive',damage(x,y,m),base);
        const run=async(trait,category=0)=>{const a=unit(),b=unit();b.trait=trait;await hit(a,b,{...m,category},false);return 500-b.hp};
        const plain=await run('');check('physical skin',await run('厚皮'),Math.round(plain*.97));
        const magic=await run('',1);check('magic skin',await run('魔皮',1),Math.round(magic*.97));check('magic barrier',await run('魔力障壁',1),Math.round(magic*.75));
        {const a=unit(),b=unit();a.trait='節約';const move={...m};await hit(a,b,move,false);check('PP saving',move.left,5);}
        {const a=unit(),b=unit();a.trait='根性';a.confusion=2;await hit(a,b,{...m},false);check('confusion resistance',a.hp,450);}
        {const a=unit(),b=unit();a.trait='活力';await hit(a,b,{...m,power:0,effect:17},false);check('vitality heal',a.hp,815);}
        {const a=unit(),b=unit();a.trait='石頭';await hit(a,b,{...m,effect:5},false);check('recoil resistance',a.hp,436);}
        {const a=unit(),b=unit();a.trait='集中';Math.random=()=>.92;await hit(a,b,{...m,accuracy:90},false);check('accuracy bonus',Number(b.hp<500),1);}
        {const a=unit(),b=unit();b.trait='頑丈';b.hp=1000;Math.random=()=>0;await hit(a,b,{...m,power:10000},false);check('sturdy',b.hp,1);}
      }finally{Math.random=old.random;({party,relics,wait,effect,impact,elementSound,tone,say,fast}=old)}
      return failures;
    });
    assert.deepEqual(traitFailures,[]);
    const remainingTraitFailures=await page.evaluate(async()=>{
      const old={party,relics,random:Math.random,wait,effect,impact,elementSound,tone,say,fast};
      const failures=[];
      const check=(name,a,b)=>{if(a!==b)failures.push(name+': '+a+' != '+b)};
      const unit=()=>({name:'test',id:-1,hp:500,s:[1000,100,100,100,100,100],types:[0,0],trait:'',boost:[0,0],down:0,guard:0,status:0,duration:0,confusion:0,turn:0,used:false});
      try{
        wait=async()=>{};effect=()=>{};impact=()=>{};elementSound=()=>{};tone=()=>{};say=()=>{};fast=true;relics=[];party=[];
        const m={name:'test',type:0,category:0,power:100,accuracy:100,effect:0,left:5};
        {const x=unit(),y=unit();x.trait='冷静';x.confusion=2;Math.random=()=>.2;await hit(x,y,{...m},false);check('calm avoids self hit',x.hp,500);check('calm attacks',Number(y.hp<500),1);}
        {const x=unit(),y=unit();y.trait='覚醒';Math.random=()=>.99;await hit(x,y,{...m,power:0,effect:14},false);check('awakening duration',y.duration,2);}
        {const x=unit(),y=unit();y.trait='再生';y.hp=250;Math.random=()=>0;await hit(x,y,{...m},false);const dealt=Math.max(1,Math.round(damage(x,y,m)*.95));check('regeneration',y.hp,450-dealt);check('regeneration used',y.used,true);await hit(x,y,{...m},false);check('regeneration once',y.hp,450-2*dealt);}
      }finally{Math.random=old.random;({party,relics,wait,effect,impact,elementSound,tone,say,fast}=old)}
      return failures;
    });
    assert.deepEqual(remainingTraitFailures,[]);
    const intimidationFailures=await page.evaluate(()=>{
      const old=recordSeen;const failures=[];
      try{
        recordSeen=()=>{};
        const unit=()=>({hp:500,s:[1000,100,100,100,100,100],types:[0,0],trait:'',boost:[0,0],down:0,guard:0});
        const x=unit(),y=unit();x.trait='威圧';
        const m={type:0,category:0,power:100,effect:0},magic={...m,category:1};
        const physical=damage(y,x,m),magical=damage(y,x,magic);
        enter(x,y);
        if(y.down!==1||Math.abs(damage(y,x,m)-physical*.82)>1e-8||damage(y,x,magic)!==magical)failures.push('intimidation physical only');
        for(let i=0;i<5;i++)enter(x,y);
        if(y.down!==3)failures.push('intimidation cap');
      }finally{recordSeen=old}
      return failures;
    });
    assert.deepEqual(intimidationFailures,[]);
    const poisonFailures=await page.evaluate(async()=>{
      const old={party,enemy,a,b,f,mode,busy,battleTurn,lastEnemySwitch,dragonKills,relics,render,hit,ai,enemySwitch,random:Math.random};
      const failures=[];
      try{
        render=()=>{};hit=async()=>{};enemySwitch=()=>-1;Math.random=()=>.5;
        const unit=()=>({name:'test',hp:500,s:[1000,100,100,100,100,100],types:[0,0],trait:'',boost:[0,0],down:0,guard:0,status:1,duration:3,confusion:0,turn:0,used:false,moves:[{type:0,category:0,power:100,accuracy:100,effect:0,left:5}]});
        for(const [trait,owned,expected] of [['',[],80],['毒耐性',[],40],['',['poison'],120],['毒耐性',['poison'],60]]){
          party=[unit()];enemy=[unit()];enemy[0].trait=trait;relics=owned;a=b=0;f=1;mode='battle';busy=false;battleTurn=0;ai=x=>x.moves[0];
          await act(0);
          if(enemy[0].hp!==500-expected||party[0].hp!==420||enemy[0].duration!==2)failures.push('poison '+trait+'/'+owned+': '+enemy[0].hp);
        }
      }finally{Math.random=old.random;({party,enemy,a,b,f,mode,busy,battleTurn,lastEnemySwitch,dragonKills,relics,render,hit,ai,enemySwitch}=old)}
      return failures;
    });
    assert.deepEqual(poisonFailures,[]);
    const eventFailures=await page.evaluate(()=>{
      const old={party,enemy,relics,mode,busy,eventId,eventMoves,eventBuff,render,say,rememberRelics,random:Math.random};
      const failures=[];const check=(name,ok)=>{if(!ok)failures.push(name)};
      const unit=()=>({id:1,hp:100,s:[100,100,100,100,100,100],moves:DATA.moves.slice(0,4).map(m=>({...m,left:m.pp}))});
      try{
        render=()=>{};say=()=>{};rememberRelics=()=>{};mode='event';busy=false;
        for(const [id,roll,expected] of [[0,0,110],[2,0,115],[8,0,90],[8,.9,115]]){
          party=[unit()];relics=[];eventId=id;Math.random=()=>roll;eventStrength(0);
          const base=party[0].relicBase;check('strength '+id+'/'+roll,eventId===-1&&base.filter(v=>v===expected).length===1&&base.filter(v=>v===100).length===5);
        }
        party=[unit()];eventId=1;eventMoves=[4];learnEventMove(4,0,0);check('learn move',eventId===-1&&party[0].moves[0].name===DATA.moves[4].name&&party[0].moves[0].left===DATA.moves[4].pp);
        Math.random=()=>0;
        for(const [id,buff,added] of [[4,-.1,1],[5,.1,0],[6,0,1]]){
          relics=[];eventBuff=0;eventId=id;eventRelic(-1);check('event relic '+id,eventId===-1&&eventBuff===buff&&relics.length===added);
        }
        relics=['war'];eventId=3;eventRelic(0);check('merchant',eventId===-1&&relics.length===1&&relics[0]!=='war');
        party=[unit()];enemy=[{...unit(),id:2,s:[150,150,150,150,150,150],enemyBase:[100,100,100,100,100,100]}];eventId=7;eventMonster(0,0);check('monster exchange',eventId===-1&&party[0].id===2&&party[0].s[0]===100&&party[0].hp===100&&!party[0].enemyBase);
      }finally{Math.random=old.random;({party,enemy,relics,mode,busy,eventId,eventMoves,eventBuff,render,say,rememberRelics}=old)}
      return failures;
    });
    assert.deepEqual(eventFailures,[]);
    const trialFailures=await page.evaluate(async()=>{
      const old={party,enemy,a,b,f,mode,busy,eventId,trialActive,relics,battleTurn,lastEnemySwitch,dragonKills,render,hit,ai,enemySwitch,start,recordResult,rememberRelics,cue,say,random:Math.random};
      const failures=[];const check=(name,ok)=>{if(!ok)failures.push(name)};
      const unit=()=>({name:'test',hp:100,s:[100,100,100,100,100,100],types:[0,0],trait:'',boost:[0,0],down:0,guard:0,status:0,duration:0,confusion:0,turn:0,used:false,moves:[{type:0,category:0,power:100,accuracy:100,effect:0,left:5}]});
      try{
        render=()=>{};cue=()=>{};say=()=>{};rememberRelics=()=>{};Math.random=()=>0;enemySwitch=()=>-1;ai=x=>x.moves[0];
        let started=0,results=[];start=()=>{started++;mode='battle'};recordResult=v=>results.push(v);
        f=10;mode='event';busy=false;eventId=9;trialActive=false;beginTrial();check('trial entry',started===1&&trialActive&&eventId===-1&&mode==='battle');
        for(const win of [true,false]){
          party=[unit()];enemy=[unit()];a=b=0;mode='battle';busy=false;trialActive=true;relics=[];battleTurn=0;results=[];
          hit=async(x,y,m,side)=>{if(side!==win)y.hp=0};
          await act(0);
          check('trial outcome '+win,!trialActive&&f===10&&mode===(win?'event':'lose')&&relics.length===(win?1:0)&&results.length===(win?0:1));
          if(!win)check('trial loss recorded',results[0]===false);
        }
      }finally{Math.random=old.random;({party,enemy,a,b,f,mode,busy,eventId,trialActive,relics,battleTurn,lastEnemySwitch,dragonKills,render,hit,ai,enemySwitch,start,recordResult,rememberRelics,cue,say}=old)}
      return failures;
    });
    assert.deepEqual(trialFailures,[]);
    const stackingFailures=await page.evaluate(()=>{
      const old={party,relics,dragonKills};
      const failures=[];
      const check=(name,a,b)=>{if(!Number.isFinite(a)||Math.abs(a-b)>1e-8)failures.push(name+': '+a+' != '+b)};
      try{
        const x={hp:300,s:[1000,100,100,100,100,100],types:[0,0],trait:'怪力',boost:[1,0],down:0,guard:0},y={...x,trait:'',status:2,boss:true,guard:2};
        party=[x];dragonKills=2;relics=['war','fire','rage','shock','scale','crown','abyss','dragon'];
        const m={type:0,category:0,power:100,effect:19};
        check('combined relic damage',relicDamage(x,y,m),1.1*1.2*1.3*1.4*1.35*1.3*1.5*1.2);
        check('combined trait and move',damage(x,y,m),.4*100*1.25*mult(m,y)*1.5*.5*1.1*2);
        relics=['life','giant','genesis','swift'];const q={s:[1000,100,100,100,100,100]};
        for(let i=0;i<10;i++)relicPrepare(q);
        check('stacked HP',q.s[0],1581);check('stacked speed',q.s[5],127);check('stacked attack',q.s[1],115);
        relics=['genesis'];relicPrepare(q);check('removed HP relics',q.s[0],1150);check('removed speed relic',q.s[5],115);
        relics=[];relicPrepare(q);check('restored HP',q.s[0],1000);
      }finally{({party,relics,dragonKills}=old)}
      return failures;
    });
    assert.deepEqual(stackingFailures,[]);
    const exchangeFailures=await page.evaluate(()=>{
      const old={party,enemy,mode,busy,relics,relicOffers,next,offers,pick,start};
      const failures=[];const check=(name,ok)=>{if(!ok)failures.push(name)};
      const unit=id=>({id,hp:50,s:[150,150,150,150,150,150],enemyBase:[100,100,100,100,100,100],moves:DATA.moves.slice(0,4).map(m=>({...m,left:0}))});
      try{
        party=[unit(1),unit(2),unit(3)];enemy=[unit(4),{...unit(5),boss:true}];mode='exchange';busy=false;relicOffers=[];relics=['life'];let advanced=0;next=()=>{advanced++};
        swap(0,1);check('boss cannot join',party[0].id===1&&advanced===0);
        swap(0,0);check('exchange base stats',party[0].id===4&&party[0].s.every(v=>v===100)&&!party[0].enemyBase&&advanced===1);
        check('exchange independent copy',party[0]!==enemy[0]&&party[0].moves!==enemy[0].moves);
        relicPrepare(party[0]);reset(party[0]);check('next battle HP and PP',party[0].hp===110&&party[0].moves.every(m=>m.left===m.pp));
        offers=[unit(6),unit(7),unit(8),unit(9),unit(10),unit(11)];pick=[1,3,5];mode='draft';let started=0;start=()=>{started++};beginDraft();
        check('draft selected three',party.map(m=>m.id).join(',')==='7,9,11'&&started===1);
      }finally{({party,enemy,mode,busy,relics,relicOffers,next,offers,pick,start}=old)}
      return failures;
    });
    assert.deepEqual(exchangeFailures,[]);










    // Verify persisted battle state after a real reload.
    const snapshot = () => page.evaluate(() => ({f, mode, a, b, battleTurn, party:party.map(m=>[m.id,m.hp,m.moves.map(v=>v.left)]), enemy:enemy.map(m=>[m.id,m.hp]), relics:[...relics]}));
    const before = await snapshot();
    await page.reload();
    await page.locator('#continueGame').click();
    assert.deepEqual(await snapshot(), before);
    // Corrupt only the disposable browser context, never a real player's save.
    const recovery=await page.evaluate(()=>{
      const key=saveKey(),raw=localStorage.getItem(key);
      if(!decodeRun(raw))throw Error('Missing valid current save');
      localStorage.setItem(key+'-backup',raw);
      localStorage.setItem(key,'{broken');
      return {key,raw};
    });
    await page.reload();
    await page.locator('#continueGame').click();
    assert.deepEqual(await snapshot(),before);
    assert.equal(await page.evaluate(key=>!!decodeRun(localStorage.getItem(key)),recovery.key),true);
    const saveChecks=await page.evaluate(()=>{
      const original=difficulty;
      try{
        difficulty='normal';const normal=saveKey();
        difficulty='hard';const hard=saveKey();
        return {separate:normal!==hard,badJSON:decodeRun('{')===null,badVersion:decodeRun(JSON.stringify({v:999}))===null,badFloor:decodeRun(JSON.stringify({v:1,f:51}))===null};
      }finally{difficulty=original}
    });
    assert.deepEqual(saveChecks,{separate:true,badJSON:true,badVersion:true,badFloor:true});
    const fallbackChecks=await page.evaluate(()=>{
      const key=saveKey(),legacy=difficulty==='hard'?'monster-circuit-hard-v1':'monster-circuit-rc1';
      const keys=[key,key+'-backup',legacy],old=keys.map(k=>localStorage.getItem(k));
      const raw=old[0],result={};
      try{
        localStorage.setItem(key,'broken-current');localStorage.setItem(key+'-backup','broken-backup');localStorage.removeItem(legacy);
        result.rejectBoth=restore()===false;
        result.preserveBoth=localStorage.getItem(key)==='broken-current'&&localStorage.getItem(key+'-backup')==='broken-backup';
        localStorage.setItem(legacy,raw);
        result.legacy=restore()===true;
      }finally{keys.forEach((k,i)=>old[i]===null?localStorage.removeItem(k):localStorage.setItem(k,old[i]));restore()}
      return result;
    });
    assert.deepEqual(fallbackChecks,{rejectBoth:true,preserveBoth:true,legacy:true});
    const quotaCheck=await page.evaluate(()=>{
      const key=saveKey(),raw=localStorage.getItem(key),original=Storage.prototype.setItem,oldLogs=logs;
      try{
        logs=['quota test'];
        Storage.prototype.setItem=function(){throw new DOMException('Test quota','QuotaExceededError')};
        save();
        return {preserved:localStorage.getItem(key)===raw,warning:!document.getElementById('mcSaveNotice').hidden};
      }finally{Storage.prototype.setItem=original;logs=oldLogs;saveNotice('')}
    });
    assert.deepEqual(quotaCheck,{preserved:true,warning:true});
    const recordChecks=await page.evaluate(()=>{
      const old={difficulty,records,f};
      difficulty='normal';const normal=recordKey();difficulty='hard';const hard=recordKey();
      const keys=[normal,hard],saved=keys.map(k=>localStorage.getItem(k));
      const result={};
      try{
        difficulty='normal';records={seen:[],bosses:[],wins:0,losses:0,best:0,clears:0};
        f=50;recordResult(true);recordSeen(DATA.monsters);
        result.clear=loadRecords().clears===1&&loadRecords().best===50&&loadRecords().bosses.includes(50);
        result.dex=loadRecords().seen.length===64;
        result.achievements=mcAchievements().length===16&&mcAchievements().find(x=>x[0]==='完全制覇')[1]&&mcAchievements().find(x=>x[0]==='図鑑完成')[1];
        f=1;recordResult(false);result.lossPreserves=loadRecords().clears===1&&loadRecords().best===50&&loadRecords().losses===1;
        difficulty='hard';records={seen:[],bosses:[],wins:0,losses:0,best:0,clears:0};recordResult(false);
        result.hardSeparate=loadRecords().clears===0;
        difficulty='normal';result.normalPreserved=loadRecords().clears===1&&loadRecords().seen.length===64;
      }finally{keys.forEach((k,i)=>saved[i]===null?localStorage.removeItem(k):localStorage.setItem(k,saved[i]));({difficulty,records,f}=old)}
      return result;
    });
    assert.deepEqual(recordChecks,{clear:true,dex:true,achievements:true,lossPreserves:true,hardSeparate:true,normalPreserved:true});
    // Force a discovery using the existing random-event path; restore RNG immediately.
    await page.evaluate(() => {
      mode='exchange'; relicOffers=[]; busy=false;
      const original=Math.random;
      Math.random=()=>0;
      try { next(); } finally { Math.random=original; }
    });
    await page.evaluate(() => {
      const button=document.getElementById('ascentSkip');
      if(!button)throw Error('Missing ascent skip');
      button.click();button.click();
    });
    await page.waitForFunction(() => mode==='event' && !busy);
    assert.equal(await page.evaluate(()=>f),1);
    const discovered=await page.evaluate(()=>({f,mode,eventId,relics:[...relics]}));
    await page.reload();
    await page.locator('#continueGame').click();
    assert.deepEqual(await page.evaluate(()=>({f,mode,eventId,relics:[...relics]})),discovered);
    await page.evaluate(() => { eventId=5; eventRelic(-1); });
    assert.equal(await page.evaluate(() => eventBuff), .1);
    await page.evaluate(() => finishDiscovery());
    await page.waitForFunction(() => f===2 && mode==='battle' && !busy);
    assert.equal(await page.evaluate(() => eventBuff), 0);
    await page.evaluate(()=>{
      mode='exchange';relicOffers=[];busy=false;
      const original=Math.random;Math.random=()=>.9;
      try{next()}finally{Math.random=original}
      const button=document.getElementById('ascentSkip');
      button.click();button.click();
    });
    await page.waitForFunction(()=>f===3&&mode==='battle'&&!busy);
    await page.waitForTimeout(1100);
    assert.equal(await page.evaluate(()=>f),3);
    const afterSkip=await snapshot();
    await page.reload();
    await page.locator('#continueGame').click();
    assert.deepEqual(await snapshot(),afterSkip);
    // Exercise floor transitions and boss scheduling without simulating victories.
    const floors = await page.evaluate(() => {
      const result=[];
      for(let target=4;target<=50;target++){
        advanceFloor();
        if(mode==='draft'){
          if(relicOffers.length) chooseRelic(relicOffers[0]);
          pick=[0,1,2]; beginDraft();
        }
        result.push({f,mode,boss:boss(),enemyBoss:enemy.some(m=>m.boss)});
      }
      return result;
    });
    assert.equal(floors.length,47);
    // Repeated reloads at the final floor must preserve the same battle state.
    const finalSnapshot=await snapshot();
    for(let n=0;n<5;n++){
      await page.reload();
      await page.locator('#continueGame').click();
      assert.deepEqual(await snapshot(),finalSnapshot,'Final floor reload '+(n+1));
    }

    for(const [i,row] of floors.entries()){
      assert.equal(row.f,i+4);
      assert.equal(row.mode,'battle');
      assert.equal(row.boss,row.f%7===0||row.f===50);
      assert.equal(row.enemyBoss,row.boss);
    }
    // Restart from a late-floor run, preserving accumulated records.
    const restartChecks=await page.evaluate(()=>{
      const original=window.confirm;window.confirm=()=>true;
      const baseline=loadRecords(),results=[];
      try{
        for(let i=0;i<5;i++){
          f=50;eventBuff=.1;eventId=5;battleTurn=12;pendingEnemyEntry=true;
          restart();
          const now=loadRecords();
          results.push({floor:f,mode,party:party.length,enemy:enemy.length,picks:pick.length,relics:relics.length,eventBuff,eventId,battleTurn,pendingEnemyEntry,recordsPreserved:now.wins===baseline.wins&&now.losses===baseline.losses&&now.best===baseline.best&&now.clears===baseline.clears&&baseline.seen.every(id=>now.seen.includes(id))&&baseline.bosses.every(id=>now.bosses.includes(id))});
        }
      }finally{window.confirm=original}
      return results;
    });
    for(const result of restartChecks)assert.deepEqual(result,{floor:1,mode:'draft',party:0,enemy:0,picks:0,relics:0,eventBuff:0,eventId:-1,battleTurn:0,pendingEnemyEntry:false,recordsPreserved:true});
    console.log(label + ': reload, discovery and floor transitions passed');
    assert.deepEqual(errors, []);
    console.log(label + ': opening, skip, draft and first battle action passed');
  } finally { await browser.close(); }
}
(async()=> {
  await check(chromium, {viewport:{width:1280,height:800}}, 'Desktop Chromium');
  await check(webkit, devices['iPhone 13'], 'iPhone WebKit emulation');
})().catch(e=>{console.error(e);process.exitCode=1;});
