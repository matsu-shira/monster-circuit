// Candidate soundtrack routing. Not loaded by the game until assets are cleared.
const normal=['12_sunrise','04_windward','15_forest','02_clash','05_crystal','13_mirage','14_thunder','16_clockwork','06_abyss','17_skyfire'];
const bosses={7:'07_iron',14:'03_guardian',21:'08_storm',28:'18_labyrinth',35:'09_judgment',42:'19_sovereign',49:'10_trial',50:'11_destiny'};
function track({floor=1,mode='battle',scene='',relic=false}={}){
 if(scene==='title')return '01_oath';
 if(scene==='opening')return '24_departure';
 if(scene==='story')return '25_memory';
 if(scene==='ending'||mode==='clear')return '28_promise';
 if(mode==='lose')return '27_resolve';
 if(relic)return '22_relic';
 if(mode==='event')return '20_encounter';
 if(mode==='exchange'||mode==='draft')return '21_exchange';
 if(mode==='checkpoint')return '23_rest';
 if(scene==='victory')return '26_victory';
 return bosses[floor]||normal[Math.max(0,Math.min(9,Math.floor((floor-1)/5)))];
}
module.exports={track,normal,bosses};
