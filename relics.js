const RELICS=[['war','戦士の紋章','C','物理ダメージ10%増'],['mage','魔術師の紋章','C','魔法ダメージ10%増'],['shield','鉄壁の盾','C','被ダメージ8%軽減'],['fire','炎の宝玉','C','炎ダメージ20%増'],['water','水の宝玉','C','水ダメージ20%増'],['bolt','雷の宝玉','C','電気ダメージ20%増'],['nature','自然の宝玉','C','自然ダメージ20%増'],['weak','狩人の眼','C','弱点ダメージ15%増'],['fang','吸血の牙','R','与ダメージ10%回復'],['rage','狂戦士の指輪','R','与ダメージ30%増・被ダメージ20%増'],['shock','雷神の結晶','R','麻痺した敵へのダメージ40%増'],['dream','夢魔の瞳','R','眠った敵へのダメージ40%増'],['scale','竜の逆鱗','R','HP30%以下でダメージ35%増'],['crown','覇者の王冠','E','ボスへのダメージ30%増'],['abyss','深淵の契約','E','与ダメージ50%増・命中時HP5%消費']];
let relics=[],relicOffers=[],relicFloor=-1;
const hasRelic=id=>relics.includes(id);
function resetRelics(){phoenixUsed=false;dragonKills=0;relics=[];relicOffers=[];relicFloor=-1}
const RELIC_WEIGHTS={C:60,R:28,E:10,L:2};function offerRelics(level){if(relicFloor===level)return;relicFloor=level;let pool=RELICS.filter(r=>!hasRelic(r[0]));const preferred=pool.filter(r=>level===0?r[2]==='C':level%7===0?r[2]!=='C':true);relicOffers=[];while(pool.length&&relicOffers.length<3){let candidates=preferred.filter(r=>pool.includes(r));if(!candidates.length)candidates=pool;let tiers=[...new Set(candidates.map(r=>r[2]))];let roll=Math.random()*tiers.reduce((sum,t)=>sum+RELIC_WEIGHTS[t],0);let tier=tiers.find(t=>(roll-=RELIC_WEIGHTS[t])<0)||tiers[tiers.length-1];let group=candidates.filter(r=>r[2]===tier);let chosen=group[Math.floor(Math.random()*group.length)];relicOffers.push(chosen[0]);pool.splice(pool.indexOf(chosen),1)}}
function chooseRelic(id){if(busy||!relicOffers.includes(id)||hasRelic(id))return;relics.push(id);relicOffers=[];render()}
function relicPanel(){return '<section><details><summary>レリック '+relics.length+'個</summary>'+relics.map(id=>{let r=RELICS.find(q=>q[0]===id);return '<p>'+r[1]+' — '+r[3]+'</p>'}).join('')+'</details>'+(relicOffers.length?'<h2>レリックを1つ選択</h2><div class="grid">'+relicOffers.map(id=>{let r=RELICS.find(q=>q[0]===id);return '<button onclick="chooseRelic(\''+id+'\')"><b>'+r[1]+'</b><br>'+r[2]+' · '+r[3]+'</button>'}).join('')+'</div>':'')+'</section>'}
function relicDamage(x,y,m){let v=1;if(party.includes(x)){if(hasRelic(m.category===1?'mage':'war'))v*=1.1;if(hasRelic(({0:'fire',1:'water',3:'bolt',4:'nature'})[m.type]))v*=1.2;if(hasRelic('weak')&&mult(m,y)>1)v*=1.15;if(hasRelic('rage'))v*=1.3;if(hasRelic('shock')&&y.status===2)v*=1.4;if(hasRelic('dream')&&y.status===3)v*=1.4;if(hasRelic('scale')&&x.hp<=x.s[0]*.3)v*=1.35;if(hasRelic('crown')&&y.boss)v*=1.3;if(hasRelic('abyss'))v*=1.5;if(hasRelic('dragon'))v*=1+.1*dragonKills}if(party.includes(y)){if(hasRelic('shield'))v*=.92;if(hasRelic('rage'))v*=1.2}return v}

const RELIC_PENDING=[["swift","疾風の羽","C","素早さ10%増"],["life","生命の結晶","C","最大HP10%増"],["heal","癒やしの雫","C","回復技の効果20%増"],["book","古びた魔導書","C","最大PPを1増加"],["hour","時の砂時計","R","初回ターンに先制"],["poison","猛毒の杯","R","敵の毒ダメージ50%増"],["mirror","反撃の鏡","R","被ダメージ15%反射"],["giant","巨人の骨","R","最大HP25%増"],["sage","賢者の石","R","補助技命中後HP5%回復"],["phoenix","不死鳥の羽","E","攻略中一度だけHP50%で復活"],["twin","双子の宝玉","E","15%の確率でダメージ2倍"],["infinite","無限の魔導書","E","25%の確率でPP消費なし"],["genesis","創世の核","L","全基本能力15%増"],["dragon","神竜の魂","L","敵撃破ごとに戦闘中ダメージ10%増"],["wheel","運命の輪","L","毎ターンランダムな強化"]];
function relicStatFactor(i){return (hasRelic('genesis')?1.15:1)*(i===0?(hasRelic('life')?1.1:1)*(hasRelic('giant')?1.25:1):i===5&&hasRelic('swift')?1.1:1)}
function relicHealFactor(){return hasRelic('heal')?1.2:1}
function relicPoisonFactor(q){return !party.includes(q)&&hasRelic('poison')?1.5:1}
function relicFreePP(side){return !side&&hasRelic('infinite')&&Math.random()<.25}

let phoenixUsed=false,dragonKills=0;
function relicRevive(q){if(party.includes(q)&&q.hp===0&&hasRelic('phoenix')&&!phoenixUsed){phoenixUsed=true;q.hp=Math.max(1,Math.round(q.s[0]*.5));say('不死鳥の羽：復活！')}}
function relicWheel(q){if(!hasRelic('wheel')||q.hp<=0)return;let k=Math.floor(Math.random()*3);if(k===2)q.hp=Math.min(q.s[0],q.hp+Math.max(1,Math.round(q.s[0]*.05)));else q.boost[k]=Math.min(3,q.boost[k]+1)}
function relicPrepare(q){if(!q.relicBase)q.relicBase=q.s.slice();q.s=q.relicBase.map((v,i)=>Math.round(v*relicStatFactor(i)+1e-9))}

RELICS.push(...RELIC_PENDING);
