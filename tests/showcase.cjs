const {chromium}=require('playwright'),fs=require('node:fs');
const dir=process.env.FRAMES||'/tmp/film';
fs.mkdirSync(dir,{recursive:true});
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME});
 try{
 const page=await browser.newPage({viewport:{width:1920,height:1080}});
 await page.addInitScript(()=>{let s=283;Math.random=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296);localStorage.setItem('mc-tutorial-dismissed','1')});
 const errors=[];page.on('pageerror',e=>{errors.push(e.message);console.error(e)});
 await page.goto('http://127.0.0.1:8000/');
 if(process.env.JP)await page.addStyleTag({content:[400,700].map(w=>'@font-face{font-family:JP;font-weight:'+w+';src:url(data:font/woff2;base64,'+fs.readFileSync(process.env.JP+'/noto-sans-jp-japanese-'+w+'-normal.woff2').toString('base64')+')}').join('')+'body,button,select{font-family:Arial,JP,sans-serif!important}'});
 const c=await page.context().newCDPSession(page),run=fn=>page.evaluate(fn),wait=ms=>page.waitForTimeout(ms);
 const view=async width=>{await c.send('Emulation.setDeviceMetricsOverride',{width,height:width*9/16,deviceScaleFactor:1920/width,mobile:false});await run(()=>scrollTo(0,0))};
 const ready=async()=>{await run(async()=>{for(const i of document.images)i.loading='eager';await document.fonts.ready;await Promise.all([...document.images].filter(i=>i.getClientRects().length).map(i=>i.decode()))});await wait(230)};
 async function shot(name){
 await ready();const png=Buffer.from((await c.send('Page.captureScreenshot',{format:'png'})).data,'base64');
 if(png.readUInt32BE(16)!==1920||png.readUInt32BE(20)!==1080)throw Error(name);
 fs.writeFileSync('store-screenshots/'+name+'.png',png);
 }
 let frames,begin,id=0;const clips=[];
 c.on('Page.screencastFrame',e=>{c.send('Page.screencastFrameAck',{sessionId:e.sessionId}).catch(()=>{});if(!frames)return;
 const file='f'+(++id)+'.jpg';fs.writeFileSync(dir+'/'+file,Buffer.from(e.data,'base64'));frames.push([file,Date.now()-begin])});
 async function clip(name,seconds,action){
 console.log(name);
 if(process.env.STILLS){if(action)await action();return}
 await ready();begin=Date.now();frames=[];
 await c.send('Page.startScreencast',{format:'jpeg',quality:94,maxWidth:1920,maxHeight:1080,everyNthFrame:1});
 if(action)await action();
 await wait(Math.max(100,seconds*1000-(Date.now()-begin)));
 await c.send('Page.stopScreencast');
 if(!frames.length)throw Error('empty '+name);
 clips.push({name,seconds,frames});frames=null;fs.writeFileSync(dir+'/clips.json',JSON.stringify(clips));
 }
 await run(()=>storyClose());await view(1920);
 await clip('title',3);
 await run(()=>showStory('opening'));
 await clip('prologue',8,async()=>{await wait(2300);await run(()=>storyNext());await wait(2450);await run(()=>{clearTimeout(storyTimer);storyIndex=3;storyDraw()})});
 await run(()=>{storyClose();newTitleGame()});await view(1152);
 await shot('02-relic');await clip('relic',4);
 await run(()=>{chooseRelic(relicOffers[0]);offers=[0,6,18,12,26,9].map(i=>make(DATA.monsters[i],true));render()});
 await view(1920);
 const draft=()=>run(()=>document.querySelector('.mc-draft').scrollIntoView());
 await draft();
 await clip('draft',6,async()=>{for(let i=0;i<3;i++){await wait(1200);await page.evaluate(i=>choose(i),i);await draft()}});
 await shot('03-draft');
 await run(()=>{beginDraft();f=4;start();enemy=[17,3,10].map(i=>make(DATA.monsters[i],false));enter(party[a],enemy[b]);render()});
 await view(1664);
 const center=()=>run(()=>document.querySelector('.floor-head').scrollIntoView());
 await center();
 const turns=async n=>{for(let j=0;j<n;j++){
 await wait(900);
 await run(async()=>{if(mode==='forced')return act(party.findIndex(m=>m.hp>0),true);if(mode!=='battle')return;
 const x=party[a],y=enemy[b];const moves=x.moves.map((m,i)=>[i,m.left?m.power*mult(m,y):0]);await act(moves.sort((u,v)=>v[1]-u[1])[0][0])});
 if(n===4&&j===0)await shot('04-battle');
 }};
 await clip('battle',10,()=>turns(4));
 await run(()=>{busy=false;relicOffers=[];enemy.forEach(m=>m.hp=0);mode='exchange';render();scrollTo(0,0)});
 await view(1920);
 const expand=()=>run(()=>{const d=document.querySelector('.result-banner').parentElement.querySelector('details');d.open=true;d.scrollIntoView({block:'center'})});
 await clip('exchange',7,async()=>{await wait(1500);await expand();await shot('05-exchange');await wait(2900);await run(()=>swap(2,0))});

 await run(()=>{eventId=9;mode='event';render()});await view(1280);await shot('06-event');await clip('event',4);
 await run(()=>{eventId=-1;f=7;start();b=enemy.findIndex(m=>m.boss);render();bossIntro()});await view(1664);await center();
 await clip('boss',10,()=>turns(3));
 await run(()=>{f=14;start();b=enemy.findIndex(m=>m.boss);render()});await center();await wait(1300);await shot('07-boss');
 await run(()=>{f=43;party=[41,55,45].map(i=>make(DATA.monsters[i],true));start()});await center();
 await shot('08-high-floor');await clip('ascent',8,()=>turns(3));
 await view(1360);await run(()=>{recordSeen(DATA.monsters.slice(0,42));openRecords();document.querySelector('.dex-entry').closest('section').scrollIntoView()});
 await shot('01-dex');await clip('dex',4,()=>run(()=>document.querySelector('#recordsScreen').scrollBy({top:320,behavior:'smooth'})));
 await run(()=>{closeRecords();openTitle();showStory('opening');clearTimeout(storyTimer)});await wait(500);await run(()=>{clearTimeout(storyTimer);storyIndex=4;storyDraw()});await clip('summit',4);await run(()=>storyClose());await view(1920);await clip('end',6,async()=>{await wait(2000);await run(()=>document.querySelector('#creatorCredit').scrollIntoView({behavior:'smooth',block:'end'}))});
 if(errors.length)throw Error(errors.join('\n'));
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
