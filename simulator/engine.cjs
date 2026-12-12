const fs = require("node:fs"),
  path = require("node:path");
const read = (file) =>
  fs
    .readFileSync(path.join(__dirname, "..", file), "utf8")
    .replaceAll("\r\n", "\n");
function before(source, marker) {
  const i = source.indexOf(marker);
  if (i < 0) throw Error("ゲーム構造を確認してください " + marker);
  return source.slice(0, i);
}
function inject(source, key, value) {
  if (source.split(key).length !== 2) throw Error("計測位置が不明です " + key);
  return source.replace(key, () => value);
}
// Compile only the trusted checkout. The game bootstrap touches the title DOM,
// so stop before restore() and let the original balance callback start each seed.
const html = read("index.html"),
  test = read("tests/balance.cjs");
let game =
  before(
    html.split("<script>")[1],
    "let hasTitleProgress=false;hasTitleProgress=restore();",
  ) + "let hasTitleProgress=false;";
let play = before(
  test.split("const result=await page.evaluate(")[1],
  ",{count,start,difficultyMode,practical,strategyMode,tuning});",
);
play = inject(play, "const rows=", "stats=usage[policy];const rows=");
game = inject(
  game,
  "records.best=Math.max(records.best,f);storeRecords();a=b=0;",
  `
if(config.power!==100)for(const m of enemy){
 m.s=m.s.map(v=>Math.max(1,Math.round(v*config.power/100)));reset(m)
}
for(const id of relics)add(stats.relics,RELICS.find(r=>r[0]===id)[1])
a=b=0;`,
);
game = inject(
  game,
  "effect(m,side);",
  "if(!side)add(stats.moves,m.name);effect(m,side);",
);
// Keep next() and its RNG intact. The fake skip button runs its original listener.
const source = `
const window={addEventListener(){}},localStorage={getItem(){return null},setItem(){},removeItem(){}},Audio=class{},setInterval=()=>0,clearInterval=()=>{}
const el={addEventListener(k,fn){this.click=fn}},document={addEventListener(){},querySelector:()=>el,getElementById:()=>el}
${read("relics.js")}
${game}
const noop=()=>{}
render=save=storyClose=closeTitle=music=say=tone=elementSound=voice=relicSound=cue=impact=bossIntro=effect=phaseNotice=storeRecords=recordSeen=recordResult=rememberRelics=noop
const skill=enemySkill,action=act,attack=hit
enemySkill=()=>Math.min(1,skill()*config.ai/100)
let stats,last
const add=(map,key)=>map[key]=(map[key]||0)+1
hit=async(x,y,m,side)=>{
 const alive=party[a].hp>0
 await attack(x,y,m,side)
 if(alive&&!party[a].hp)last=side?'敵の技：'+m.name:'自傷・反動'
}
act=async(i,sw=false)=>{
 last='毒'
 const trial=trialActive
 add(stats.monsters,party[sw?i:a].name)
 await action(i,sw)
 if(mode==='lose')add(stats.causes,(trial?'試練 / ':'')+last)
}
return (${play})({...config,practical:true,strategyMode:true,tuning:0})
`;
exports.version = require("node:crypto")
  .createHash("sha256")
  .update(source)
  .digest("hex");
const simulate = new Function("config", "usage", source);
exports.run = async (config) => {
  const empty = () => ({ monsters: {}, moves: {}, relics: {}, causes: {} });
  const usage = { random: empty(), damage: empty() };
  const { activity, results } = await simulate(config, usage);
  for (const rows of Object.values(results))
    for (const row of rows) {
      delete row.winRate;
      delete row.floor;
    }
  return { activity, results, usage };
};
