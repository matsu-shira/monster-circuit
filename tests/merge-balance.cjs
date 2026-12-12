const fs=require('node:fs');
const paths=process.argv.slice(2);
if(!paths.length)throw Error('Usage: node tests/merge-balance.cjs report1.json report2.json ...');
const reports=paths.map(p=>JSON.parse(fs.readFileSync(p,'utf8'))).sort((a,b)=>a.seedRange[0]-b.seedRange[0]);
const policies=['random','damage'], fields=['reached','wins','losses','capped'];
const results=Object.fromEntries(policies.map(p=>[p,Array.from({length:50},(_,i)=>({floor:i+1,reached:0,wins:0,losses:0,capped:0}))]));
const first=reports[0];
let total=0,last=0;
for(const r of reports){
 const [start,end]=r.seedRange;
 if(!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||start<=last||end<start||end-start+1!==r.runsPerPolicy||r.events!==first.events||r.optionalSwaps!==first.optionalSwaps||r.difficulty!==first.difficulty)throw Error('Invalid or overlapping report');
 last=end;total+=r.runsPerPolicy;
 for(const p of policies){
  if(r.results[p]?.length!==50)throw Error('Invalid floor count');
  r.results[p].forEach((row,i)=>{
   if(row.floor!==i+1)throw Error('Invalid floor order');
   for(const k of fields){
    if(!Number.isSafeInteger(row[k])||row[k]<0||row[k]>r.runsPerPolicy)throw Error('Invalid count');
    results[p][i][k]+=row[k];
   }
   if(row.wins+row.losses+row.capped>row.reached)throw Error('Inconsistent floor counts');
  });
 }
}
for(const p of policies)for(const row of results[p]){
 row.winRate=row.reached?row.wins/row.reached:null;
 row.reachRate=row.reached/total;
 row.lossRate=row.reached?row.losses/row.reached:null;
}
const output={runsPerPolicy:total,totalRuns:total*2,seedRanges:reports.map(r=>r.seedRange),difficulty:first.difficulty,events:first.events,optionalSwaps:first.optionalSwaps,activity:{events:reports.reduce((n,r)=>n+(r.activity?.events||0),0),swaps:reports.reduce((n,r)=>n+(r.activity?.swaps||0),0)},clearRates:Object.fromEntries(policies.map(p=>[p,results[p][49].wins/total])),results};
fs.writeFileSync('balance-merged.json',JSON.stringify(output,null,2));
console.log(JSON.stringify(output));
