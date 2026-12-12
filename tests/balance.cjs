const {chromium}=require('playwright');
const fs=require('node:fs');
(async()=>{
 const browser=await chromium.launch();
 try{
 const count=Number(process.env.RUNS||10);
 if(!Number.isInteger(count)||count<1)throw Error('Invalid RUNS');
 const start=Number(process.env.SEED_START||1);
 if(!Number.isSafeInteger(start)||start<1||start+count-1>4294967295)throw Error('Invalid seed range');
 const difficultyMode=process.env.DIFFICULTY||'normal';
 if(!['normal','hard'].includes(difficultyMode))throw Error('Invalid difficulty');
 const practical=process.env.PRACTICAL==='1';
 const page=await browser.newPage();
 await page.goto('http://127.0.0.1:8000/');
 const result=await page.evaluate(async ({count,start,difficultyMode,practical})=>{
   const out={},activity={events:0,swaps:0};
   for(const policy of ['random','damage']){
     const rows=Array.from({length:50},(_,i)=>({floor:i+1,reached:0,wins:0,losses:0,capped:0}));
     for(let seed=start;seed<start+count;seed++){
       let state=seed;
       Math.random=()=>{state=(Math.imul(1664525,state)+1013904223)>>>0;return state/4294967296};
       storyClose(); hasTitleProgress=false; difficulty=difficultyMode; fast=true; muted=true;
       wait=async()=>{}; render=()=>{}; showStory=()=>{};
       newTitleGame();
       for(let steps=0;steps<25000;steps++){
         if(relicOffers.length){chooseRelic(relicOffers[0]);continue}
         if(mode==='draft'){pick=[0,1,2];beginDraft();rows[f-1].reached++;continue}
         if(mode==='forced'){forceSwitch(party.findIndex(m=>m.hp>0));continue}
         if(mode==='event'&&practical){
           if(eventId>=0){
             activity.events++;
             if([0,2,8].includes(eventId))eventStrength(0);
             else if([4,5,6].includes(eventId))eventRelic(-1);
             else if(eventId===3&&relics.length)eventRelic(0);
             else if(eventId===7){const j=enemy.findIndex(m=>!m.boss);if(j>=0)eventMonster(0,j)}
             else if(eventId===1){const k=eventMoves.find(k=>!party[0].moves.some(m=>m.name===DATA.moves[k].name));if(k!==undefined)learnEventMove(k,0,0)}
           }
           eventId=-1;advanceFloor();if(mode==='battle')rows[f-1].reached++;continue;
         }
         if(mode==='battle'){
           const x=party[a],y=enemy[b], options=x.moves.map((m,i)=>({m,i})).filter(v=>v.m.left>0);
           let i=-1;
           if(options.length)i=policy==='random'?options[Math.floor(Math.random()*options.length)].i:options.sort((u,v)=>damage(x,y,v.m)*v.m.accuracy-damage(x,y,u.m)*u.m.accuracy)[0].i;
           await act(i);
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
       if(!['lose','clear'].includes(mode))rows[f-1].capped++;
     }
     out[policy]=rows.map(r=>({...r,winRate:r.reached?r.wins/r.reached:null}));
   }
   return {difficulty:difficultyMode,summary:Object.fromEntries(Object.entries(out).map(([p,rows])=>[p,{clearRate:rows[49].wins/count,meanReachedFloor:rows.reduce((sum,r)=>sum+r.reached,0)/count,bosses:rows.filter(r=>r.floor%7===0||r.floor===50)}])),runsPerPolicy:count,events:practical,optionalSwaps:practical,activity,trialPolicy:'skip',seedRange:[start,start+count-1],results:out};
 },{count,start,difficultyMode,practical});
 fs.writeFileSync('balance-report.json',JSON.stringify(result,null,2));
 console.log(JSON.stringify(result));
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
