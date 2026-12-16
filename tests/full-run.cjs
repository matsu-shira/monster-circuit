// Replay only normal UI inputs. No assignment to gameplay state or save storage.
const {chromium}=require('playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const difficulty=process.env.DIFFICULTY||'normal';
const plan=JSON.parse(fs.readFileSync(process.argv[2]));
assert.equal(plan.difficulty,difficulty);
const {seed,actions}=plan.replays[0];
const edition=process.env.EDITION;
const limit=edition==='trial'?14:50;
const expectedBosses=[7,14,21,28,35,42,49,50].filter(n=>n<=limit);
const resumeFloor=limit===14?8:25;
(async()=>{
 const browser=await chromium.launch();
 try{
 const page=await browser.newPage({reducedMotion:'reduce'});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>{
   window.seedInputs=n=>{
     window.inputState=n;
     Math.random=()=>((window.inputState=(Math.imul(window.inputState,1664525)+1013904223)>>>0)/4294967296);
   };
 });
 const select=async()=>{if(difficulty==='hard')await page.selectOption('#difficultySelect','hard')};
 if(edition){
   const path=require('node:path');
   const root=path.resolve(process.env.GAME_DIR,edition);
   await page.context().setOffline(true);
   await page.route('**/*',route=>{
     const u=new URL(route.request().url());
     const file=path.resolve(root,'.'+u.pathname);
     if(u.origin!=='https://game.invalid'||!file.startsWith(root+path.sep)||!fs.existsSync(file)){
       errors.push(u.href);return route.abort();
     }
     return route.fulfill({path:file});
   });
 }
 await page.goto(edition?'https://game.invalid/index.html':'http://127.0.0.1:8000/');
 await page.locator('.storySkip').click();
 await select();
 await page.locator('#titleScreen button[onclick="openSettings()"]').click();
 await page.selectOption('#mcSpeed','fast');
 await page.locator('#mcSettings').getByText('閉じる',{exact:true}).click();
 await page.evaluate(seed=>{window.seedInputs(seed);document.querySelector('.mcTitlePrimary').click()},seed);
 const floors=new Set(),swaps=[],events=[];
 let resumed=false;
 for(let n=0;n<actions.length;n++){
   const [floor,name,...args]=actions[n];
   if(floor>limit||(limit===14&&floor===14&&await page.evaluate(()=>mode==='clear')))break;
   if(!resumed&&floor===resumeFloor&&name==='act'){
     const snapshot=()=>page.evaluate(()=>({f,mode,party,enemy,relics,a,b,battleTurn,records}));
     const before=await snapshot(),state=await page.evaluate(()=>window.inputState);
     if(edition)await page.evaluate(()=>{window.tompSuspend();window.tompResume();window.tompSuspend()});
     await page.reload();await select();
     await page.locator('#continueGame').click();
     assert.deepEqual(await snapshot(),before);
     await page.evaluate(s=>window.seedInputs(s),state);
     resumed=true;
   }
   const report=await page.evaluate(async({floor,name,args,n})=>{
     const click=code=>{
       const el=[...document.querySelectorAll('#app button')].find(e=>e.getAttribute('onclick')===code);
       if(!el||el.disabled)throw Error(JSON.stringify({n,f,mode,code,logs,buttons:[...document.querySelectorAll('#app button')].slice(0,10).map(x=>x.getAttribute('onclick'))}));
       const d=el.closest('details:not([open])');if(d)d.querySelector('summary').click();
       if(!el.getClientRects().length||el.closest('[inert]'))throw Error('Invisible '+code);
       el.click();
     };
     if(f!==floor||busy)throw Error(JSON.stringify({n,f,floor,mode,busy,logs}));
     if(!fast)throw Error('Fast setting did not persist');
     const state={battle:mode==='battle'&&!trialActive,event:eventId};
     if(name==='beginDraft'){
       for(const i of args)click('choose('+i+')');
       click('beginDraft()');
     }else{
       const target=name==='swap'?enemy[args[1]].id:null;
       click(name+'('+args.map(x=>typeof x==='string'?"'"+x+"'":x).join(',')+')');
       if(name==='swap'&&party[args[0]].id!==target)throw Error('Swap mismatch');
       if(name==='next'||name==='swap')document.getElementById('ascentSkip').click();
     }
     const start=performance.now();
     while(busy){
       if(performance.now()-start>5000)throw Error('Stalled at '+f);
       await new Promise(r=>setTimeout(r,10));
     }
     return state;
   },{floor,name,args,n});
   if(report.battle)floors.add(floor);
   if(name==='swap')swaps.push(floor);
   if(report.event>=0&&name!=='finishDiscovery')events.push([floor,report.event]);
   if(n%50===0)console.log(n,floor,name);
 }
 const result=await page.evaluate(()=>({mode,f,stats:JSON.parse(localStorage.getItem(recordKey()))}));
 assert.equal(await page.locator('#test-ad').count(),limit===14?1:0);
 assert.equal(result.mode,'clear');assert.equal(result.f,limit);
 assert.deepEqual([...floors],Array.from({length:limit},(_,i)=>i+1));
 assert.ok(resumed);
 if(limit===50)assert.ok(events.length&&swaps.length);
 else {
   const played=actions.filter(([floor])=>floor<14);
   assert.deepEqual(swaps,played.filter(a=>a[1]==='swap').map(a=>a[0]));
   assert.equal(events.length>0,played.some(a=>a[1]==='finishDiscovery'));
 }
 assert.deepEqual(result.stats.bosses,expectedBosses);assert.equal(result.stats.wins,limit);
 assert.equal(result.stats.clears,limit===14?0:1);assert.equal(result.stats.best,limit);
 await page.reload();await select();
 assert.deepEqual(await page.evaluate(()=>records),result.stats);
 assert.deepEqual(errors,[]);
 console.log(JSON.stringify({difficulty,seed,actions:actions.length,floors:[...floors],swaps,events,resumeFloor,...result}));
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
