const fs=require('node:fs');
const r=JSON.parse(fs.readFileSync(process.argv[2]||'balance-merged.json','utf8'));
const policies=['random','damage'];
const pct=x=>x==null?'—':(x*100).toFixed(1)+'%';
const colors=['#2563eb','#d97706'];
function graph(key,title){
 const lines=policies.map((p,j)=>r.results[p].map((v,i)=>v[key]==null?'':`<circle cx="${40+i*14}" cy="${220-v[key]*200}" r="3" fill="${colors[j]}"><title>${p} F${i+1}: ${pct(v[key])}</title></circle>`).join('')).join('');
 return `<h2>${title}</h2><svg viewBox="0 0 760 255" role="img" aria-label="${title}">${[0,.25,.5,.75,1].map(v=>`<path d="M40 ${220-v*200} H726" stroke="#ddd"/><text x="0" y="${224-v*200}" font-size="11">${v*100}%</text>`).join('')}${[1,10,20,30,40,50].map(f=>`<text x="${40+(f-1)*14}" y="240" font-size="11">${f}</text>`).join('')}${lines}</svg>`;
}
const rows=Array.from({length:50},(_,i)=>'<tr><td>'+(i+1)+'</td>'+policies.map(p=>{const v=r.results[p][i];return [v.reached,pct(v.winRate),pct(v.lossRate),v.capped].map(x=>'<td>'+x+'</td>').join('')}).join('')+'</tr>').join('');
fs.writeFileSync('balance-report.html',`<!doctype html><html lang="ja"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>MONSTER CIRCUIT Balance</title><style>body{font:16px system-ui;margin:24px auto;padding:0 16px;max-width:1000px;color:#172033}svg{width:100%}table{border-collapse:collapse;width:100%;font-size:13px}td,th{padding:7px;border-bottom:1px solid #ddd;text-align:right}.scroll{overflow:auto}</style><h1>MONSTER CIRCUIT バランス分析</h1><p>総試行数: ${r.totalRuns} / ${r.events?'イベント・任意交換あり':'イベント・任意交換なし'}</p><p><b style="color:#2563eb">ランダム</b> クリア率 ${pct(r.clearRates.random)}　<b style="color:#d97706">ダメージ重視</b> クリア率 ${pct(r.clearRates.damage)}</p>${graph('winRate','階層別勝率（到達者基準）')}${graph('reachRate','階層別到達率（全試行基準）')}<p>到達数が少ない階層の勝率は不確実。欠測は描画しない。難易度の自動変更は行わない。</p><div class="scroll"><table><thead><tr><th>階</th><th colspan="4">ランダム</th><th colspan="4">ダメージ重視</th></tr><tr><th></th>${policies.map(()=>'<th>到達</th><th>勝率</th><th>敗率</th><th>打切</th>').join('')}</tr></thead><tbody>${rows}</tbody></table></div></html>`);
