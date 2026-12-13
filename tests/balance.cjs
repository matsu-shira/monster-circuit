const headless=process.env.ENGINE==='node';
const {performance}=require('node:perf_hooks');
const started=performance.now();
const fs=require('node:fs');
(async()=>{
 const browser=headless?null:await require('playwright').chromium.launch();
 let dom;
 try{
 const count=Number(process.env.RUNS||10);
 if(!Number.isInteger(count)||count<1)throw Error('Invalid RUNS');
 const start=Number(process.env.SEED_START||1);
 if(!Number.isSafeInteger(start)||start<1||start+count-1>4294967295)throw Error('Invalid seed range');
 const difficultyMode=process.env.DIFFICULTY||'normal';
 if(!['normal','hard'].includes(difficultyMode))throw Error('Invalid difficulty');
 const practical=process.env.PRACTICAL==='1';
 const strategyMode=process.env.STRATEGIC==='1';
 const tuning=Number(process.env.ROAD_TUNING||0);
 if(![0,.05,.10,.15,.20,.25,.30].includes(tuning))throw Error('Invalid ROAD_TUNING');
 const only=process.env.STRATEGIC_ONLY==='1';
 const trace=process.env.TRACE==='1';
 if(only&&!(strategyMode&&practical))throw Error('STRATEGIC_ONLY requires STRATEGIC and PRACTICAL');
 const page=headless?(()=>{const {JSDOM}=require('jsdom');dom=new JSDOM(fs.readFileSync('index.html','utf8'),{url:'http://127.0.0.1:8000/',runScripts:'outside-only'});const w=dom.window;w.HTMLMediaElement.prototype.play=()=>Promise.resolve();w.HTMLMediaElement.prototype.pause=()=>{};w.localStorage.setItem('mc-opening-seen','1');const script=[...w.document.scripts].find(s=>!s.src);const vm=require('node:vm');const context=dom.getInternalVMContext();vm.runInContext(fs.readFileSync('relics.js','utf8'),context);vm.runInContext(script.textContent,context);w.__simulate=(fn,args)=>{w.__simulationArgs=args;return vm.runInContext('('+fn+')(__simulationArgs)',context)};return {evaluate:(fn,args)=>w.__simulate(fn.toString(),args)};})():await browser.newPage();
 if(!headless)await page.goto('http://127.0.0.1:8000/');
 const result=await page.evaluate(async ({count,start,difficultyMode,practical,strategyMode,tuning,only,trace})=>{
   const out={},activity={events:0,swaps:0,battleSwaps:0,supportMoves:0,relicChoices:0,trials:0,trialWins:0,trialLosses:0};
   const strategic=practical&&strategyMode;
   if(tuning){const originalStart=window.start;window.start=function(){originalStart();if(f>=22&&f<50&&!boss()&&!trialActive){for(const m of enemy){m.s=m.s.map(v=>Math.max(1,Math.round(v*(1-tuning))));reset(m)}}};}
   const expected=(x,y,m)=>Math.max(0,damage(x,y,m)*(strategic?relicDamage(x,y,m):1))*Math.min(1,(m.accuracy+(x.trait==='集中'?5:0))/100);
   const threat=(x,y)=>Math.max(0,...x.moves.filter(m=>m.left>0&&m.power>0).map(m=>expected(x,y,m)));
   // Keep the same RNG consumption as the particles in effect() on the real battle screen.
   effect=m=>{const particles=m.power>=100?30:m.power?16:10;for(let i=0;i<particles;i++){R(85);R(70)}};
   impact=()=>{};storeRecords=()=>{};rememberRelics=()=>{};save=()=>{};
   const replays=[];
   let actions;
   if(trace){
     for(const name of ['chooseRelic','beginDraft','act','forceSwitch','swap','next','beginTrial','eventStrength','eventRelic','eventMonster','learnEventMove']){
       const fn=window[name];
       window[name]=(...args)=>{
         if(name!=='next'||actions.at(-1)?.[1]!=='swap')actions.push([f,name,...(name==='beginDraft'?pick:args)]);
         return fn(...args);
       };
     }
   }
   for(const policy of only?['damage']:['random','damage']){
     const rows=Array.from({length:50},(_,i)=>({floor:i+1,reached:0,wins:0,losses:0,capped:0}));
     for(let seed=start;seed<start+count;seed++){
       let state=seed;actions=[];
       Math.random=()=>{state=(Math.imul(1664525,state)+1013904223)>>>0;return state/4294967296};
       storyClose(); hasTitleProgress=false; difficulty=difficultyMode==='normal'?'standard':'hard'; fast=true; muted=true;
       wait=async()=>{}; render=()=>{}; showStory=()=>{};
       newTitleGame();
       let lastSwitch=-10,lastFloor=0;
       for(let steps=0;steps<25000;steps++){
         if(relicOffers.length){
           const weights={shield:18,weak:12,fang:20,rage:8,crown:24,abyss:15,swift:15,life:18,heal:18,book:12,hour:25,phoenix:35,twin:25,infinite:25,genesis:30,dragon:25,wheel:20};
           const moves=party.flatMap(m=>m.moves).filter(m=>m.power>0);
           const share=fn=>moves.length?moves.filter(fn).length/moves.length:.5;
           const score=id=>({C:5,R:10,E:15,L:25}[RELICS.find(r=>r[0]===id)?.[2]]||0)+(weights[id]||0)+(id==='war'?10*share(m=>m.category===0):id==='mage'?10*share(m=>m.category===1):['fire','water','bolt','nature'].includes(id)?20*share(m=>m.type===['fire','water','bolt','nature'].indexOf(id)):0);
           const chosen=strategic&&policy==='damage'?[...relicOffers].sort((a,b)=>score(b)-score(a))[0]:relicOffers[0];
           if(strategic&&policy==='damage')activity.relicChoices++;
           chooseRelic(chosen);continue;
         }
         if(mode==='draft'){pick=strategic&&policy==='damage'?(()=>{let best=-Infinity,chosen=[0,1,2];for(let i=0;i<offers.length;i++)for(let j=i+1;j<offers.length;j++)for(let k=j+1;k<offers.length;k++){const ids=[i,j,k],team=ids.map(n=>offers[n]);const stats=team.reduce((n,m)=>n+(m.relicBase||m.s).reduce((a,b)=>a+b,0),0);const attacks=team.flatMap(m=>m.moves.filter(v=>v.power>0).map(v=>({m,v})));const coverage=Array.from({length:8},(_,t)=>Math.max(0,...attacks.map(({m,v})=>M[v.type][t]*v.power*v.accuracy/100*(m.types.includes(v.type)?1.5:1)))).reduce((a,b)=>a+b,0);const synergy=attacks.reduce((n,{v})=>n+(hasRelic(v.category===1?'mage':'war')?5:0)+(hasRelic(({0:'fire',1:'water',3:'bolt',4:'nature'})[v.type])?10:0),0);const support=team.reduce((n,m)=>n+(m.moves.some(v=>v.effect===17)?12:0)+(m.moves.some(v=>[12,13,14].includes(v.effect))?8:0),0);const score=stats+coverage*.45+synergy+support+new Set(team.flatMap(m=>m.types)).size*8;if(score>best){best=score;chosen=ids}}return chosen})():[0,1,2];beginDraft();rows[f-1].reached++;continue}
         if(mode==='forced'){forceSwitch(party.findIndex(m=>m.hp>0));continue}
         if(mode==='event'&&practical){
           if(eventId>=0){
             activity.events++;
             if(eventId===9&&strategic&&policy==='damage'&&f<=21&&party.every(m=>m.hp>m.s[0]*.5)&&party.reduce((n,m)=>n+m.hp/m.s[0],0)>=2.4){activity.trials++;beginTrial();continue}
             if([0,2,8].includes(eventId)){
               const target=strategic&&policy==='damage'?party.map((m,i)=>({i,score:(m.relicBase||m.s).reduce((a,b)=>a+b,0)})).sort((a,b)=>b.score-a.score)[0].i:0;
               if(eventId!==8||!strategic||policy!=='damage'||f<=35)eventStrength(target);
             }
             else if([4,5,6].includes(eventId))eventRelic(-1);
             else if(eventId===3&&relics.length)eventRelic(0);
             else if(eventId===7){const j=enemy.findIndex(m=>!m.boss);if(j>=0)eventMonster(0,j)}
             else if(eventId===1){
               if(strategic&&policy==='damage'){
                 let best=null;
                 const value=(m,v)=>v.power*v.accuracy/100*(m.types.includes(v.type)?1.5:1)*(v.category===1?m.s[3]:m.s[1])/100+(v.effect===17?35:[12,13,14].includes(v.effect)?25:0);
                 party.forEach((m,i)=>eventMoves.forEach(k=>{const v=DATA.moves[k];if(m.moves.some(q=>q.name===v.name))return;m.moves.forEach((q,j)=>{const gain=value(m,v)-value(m,q);if(gain>0&&(!best||gain>best.gain))best={k,i,j,gain}})}));
                 if(best)learnEventMove(best.k,best.i,best.j);
               }else{const k=eventMoves.find(k=>!party[0].moves.some(m=>m.name===DATA.moves[k].name));if(k!==undefined)learnEventMove(k,0,0)}
             }
           }
           if(trace)actions.push([f,'finishDiscovery']);
           eventId=-1;advanceFloor();if(mode==='battle')rows[f-1].reached++;continue;
         }
         if(mode==='battle'){
           const x=party[a],y=enemy[b], options=x.moves.map((m,i)=>({m,i})).filter(v=>v.m.left>0);
           let i=-1;
           if(options.length)i=policy==='random'?options[Math.floor(Math.random()*options.length)].i:options.sort((u,v)=>damage(x,y,v.m)*v.m.accuracy-damage(x,y,u.m)*u.m.accuracy)[0].i;
           if(strategic&&policy==='damage'){
             if(lastFloor!==f){lastFloor=f;lastSwitch=-10}
             const incoming=threat(y,x), outgoing=threat(x,y);
             const scoreMove=m=>{
               const d=expected(x,y,m), hitRate=Math.min(1,(m.accuracy+(x.trait==='集中'?5:0))/100);
               if(!m.power)return 0;
               let score=Math.min(y.hp,d);
               if(d>=y.hp)score+=y.s[0]*.35;
               if([3,9].includes(m.effect)&&speed(x)<speed(y))score+=Math.min(incoming,x.hp)*.25;
               if([4,10].includes(m.effect))score+=Math.min(x.s[0]-x.hp,d*.3*relicHealFactor())*.7;
               if([5,11].includes(m.effect))score-=x.s[0]*.08*hitRate;
               return score;
             };
             const ranked=options.filter(v=>v.m.power>0).sort((u,v)=>scoreMove(v.m)-scoreMove(u.m));
             if(ranked.length)i=ranked[0].i;
             const statusMove=options.filter(v=>[12,13,14].includes(v.m.effect)).sort((u,v)=>v.m.effect-u.m.effect)[0];
             if(statusMove&&!y.status&&outgoing<y.hp*.45&&incoming<x.hp*.35){
               const e=statusMove.m.effect;
               const benefit=e===12?y.s[0]*(finalBoss(y)?.08:.24)*relicPoisonFactor(y)*(y.trait==='毒耐性'?.5:1):incoming*(e===14?(finalBoss(y)?1:1.7):.65);
               if(benefit*statusMove.m.accuracy/100>outgoing*1.15){i=statusMove.i;activity.supportMoves++}
             }
             const guard=options.find(v=>v.m.effect===18);
             if(guard&&!x.guard&&y.status===1&&incoming>=x.hp&&incoming*.5<x.hp&&outgoing<y.hp&&y.hp<=y.s[0]*(finalBoss(y)?.04:.08)*relicPoisonFactor(y)*(y.trait==='毒耐性'?.5:1)){i=guard.i;activity.supportMoves++}


             const rating=m=>threat(m,y)/Math.max(1,y.hp)-threat(y,m)/Math.max(1,m.hp);
             const alt=party.map((m,j)=>({m,j})).filter(v=>v.j!==a&&v.m.hp>0).sort((u,v)=>rating(v.m)-rating(u.m))[0];
             if(alt&&battleTurn-lastSwitch>=3&&rating(alt.m)>rating(x)+.35&&threat(y,alt.m)<alt.m.hp*.6&&outgoing<y.hp){
               lastSwitch=battleTurn;activity.battleSwaps++;const wasTrial=trialActive;await act(alt.j,true);if(mode==='lose'){if(wasTrial)activity.trialLosses++;else rows[f-1].losses++;break}if(wasTrial&&mode==='event')activity.trialWins++;else if(['exchange','checkpoint','clear'].includes(mode))rows[f-1].wins++;if(mode==='clear')break;continue;
             }
             const heal=options.find(v=>v.m.effect===17);
             if(heal&&x.hp<x.s[0]*.55&&incoming<x.s[0]*.22&&x.hp>incoming&&outgoing<y.hp){i=heal.i;activity.supportMoves++}
             else if(outgoing<y.hp&&incoming<x.hp*.25){
               const boost=options.find(v=>[15,16].includes(v.m.effect)&&x.boost[v.m.effect-15]<2&&x.moves.some(m=>m.power>0&&m.category===v.m.effect-15&&m.left>0));
               if(boost&&outgoing<y.hp*.45){i=boost.i;activity.supportMoves++}
             }
           }
           const wasTrial=trialActive;
           await act(i);
           if(wasTrial&&mode==='lose'){activity.trialLosses++;break}
           if(wasTrial&&mode==='event'){activity.trialWins++;continue}
           if(mode==='lose'){rows[f-1].losses++;break}
           if(['exchange','checkpoint','clear'].includes(mode))rows[f-1].wins++;
           if(mode==='clear')break;
           continue;
         }
         if(['exchange','checkpoint'].includes(mode)){
           if(practical){
             const score=m=>(m.enemyBase||m.relicBase||m.s).reduce((a,b)=>a+b,0);
             const i=party.reduce((best,m,i)=>score(m)<score(party[best])?i:best,0);
             const j=enemy.reduce((best,m,j)=>!m.boss&&(best<0||score(m)>score(enemy[best]))?j:best,-1);
             if(mode==='exchange'&&j>=0&&score(enemy[j])>score(party[i])){swap(i,j);activity.swaps++}else next();
             document.getElementById('ascentSkip').click();
           }else advanceFloor();
           if(mode==='battle')rows[f-1].reached++;continue;
         }
         throw Error('Unexpected mode '+mode);
       }
       if(trace&&policy==='damage'&&mode==='clear'&&replays.length<5&&actions.some(x=>x[1]==='swap')&&actions.some(x=>x[1]==='finishDiscovery'))replays.push({seed,actions});
       if(!['lose','clear'].includes(mode))rows[f-1].capped++;
     }
     out[policy]=rows.map(r=>({...r,winRate:r.reached?r.wins/r.reached:null}));
   }
   return {...(trace?{replays}:{}),difficulty:difficultyMode,tuning,summary:Object.fromEntries(Object.entries(out).map(([p,rows])=>[p,{clearRate:rows[49].wins/count,meanReachedFloor:rows.reduce((sum,r)=>sum+r.reached,0)/count,bosses:rows.filter(r=>r.floor%7===0||r.floor===50)}])),runsPerPolicy:count,events:practical,optionalSwaps:practical,activity,strategyMode,trialPolicy:strategic?'conservative':'skip',seedRange:[start,start+count-1],results:out};
 },{count,start,difficultyMode,practical,strategyMode,tuning,only,trace});
 fs.writeFileSync(process.env.REPORT||'balance-report.json',JSON.stringify(result,null,2));
 console.log(JSON.stringify(result));
 console.log('Engine '+(headless?'node':'chromium')+' elapsed ms '+Math.round(performance.now()-started));
 }finally{if(dom)dom.window.close();if(browser)await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
