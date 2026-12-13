const {chromium}=require('playwright');
const fs=require('node:fs');
(async()=>{
 const browser=await chromium.launch();
 try{
 const page=await browser.newPage({viewport:{width:1920,height:1080},deviceScaleFactor:1});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 fs.mkdirSync('store-screenshots',{recursive:true});
 await page.goto('http://127.0.0.1:8000/');
 await page.locator('.storySkip').click();
 async function capture(name){
 await page.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].filter(i=>i.getClientRects().length).map(i=>i.decode()));});
 await page.screenshot({path:'store-screenshots/'+name+'.png',animations:'disabled'});
 }
 await page.locator('#titleScreen button[onclick="openRecords()"]').click();
 await capture('01-records');
 await page.locator('button[onclick="closeRecords()"]').click();
 await page.locator('button[onclick="newTitleGame()"]').click();
 const relic=page.locator('button.relic-card').first();
 if(await relic.isVisible()){await capture('02-relic');await relic.click()}
 await page.locator('button[onclick^="choose("]').first().waitFor();
 await capture('03-draft');
 for(let i=0;i<3;i++)await page.locator('button[onclick="choose('+i+')"]').click();
 await page.locator('button[onclick="beginDraft()"]').click();
 await page.locator('button[onclick^="act("]').first().waitFor();
 await capture('04-battle');
 if(errors.length)throw Error(errors.join('\n'));
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
