const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {planMigration}=require('../desktop/cloud-save.cjs');
(async()=>{
 const browser=await chromium.launch();
 try{
  const page=await browser.newPage();
  let disk=null, backups=[];
  await page.exposeFunction('syncSnapshot',(base,next)=>{
   if(base && planMigration(base,disk).action!=='none')return {action:'conflict'};
   if(!base && disk)return planMigration(next,disk);
   disk=next;return {action:'updated'};
  });
  await page.exposeFunction('plan',local=>planMigration(local,disk));
  await page.exposeFunction('preserve',(local,cloud)=>{
   backups.push({local,cloud});return {action:'preserved'};
  });
  await page.addInitScript(()=>{
   window.mcCloud={initialExport:s=>syncSnapshot(null,s),update:syncSnapshot,plan,preserve};
   window.confirm=()=>true;
  });
  const idle=()=>page.waitForFunction(()=>!mcCloudBusy);
  await page.goto('http://127.0.0.1:8000/');
  await idle();
  assert.deepEqual(disk.values,{});
  await page.locator('.storySkip').click();
  await page.evaluate(()=>{newTitleGame();busy=true;return mcFlushOnClose()});
  const key='monster-circuit-v12-dev';
  assert.ok(disk.values[key]);
  delete disk.values['monster-circuit-records-v12-dev'];
  await page.reload();
  const review=page.locator('#mcCloudReview');
  await review.waitFor();
  const original=await page.evaluate(()=>mcCloudSnapshot());
  await page.evaluate(()=>{
   const set=Storage.prototype.setItem;
   Storage.prototype.setItem=function(...args){Storage.prototype.setItem=set;throw Error('quota')};
  });
  const restore=review.getByText('同期ファイルのデータを使用する');
  await restore.click();
  await idle();
  assert.deepEqual(await page.evaluate(()=>mcCloudSnapshot()),original);
  assert.deepEqual(backups[0],{local:original,cloud:disk});
  await Promise.all([page.waitForEvent('load'),restore.click()]);
  await idle();
  assert.equal(await page.evaluate(()=>mcCloudBlocked),false);
  await page.evaluate(()=>mcFlushOnClose());
  await page.reload();await idle();
  assert.equal(await page.evaluate(()=>mcCloudBlocked),false);
  disk.values['monster-circuit-relic-collection-v1']='["book"]';
  await page.evaluate(()=>mcInitialCloudSnapshot());
  await review.getByText('このPCのデータを使用する').click();
  await idle();
  assert.deepEqual(disk,await page.evaluate(()=>mcCloudSnapshot()));
  console.log('Cloud renderer recovery, rollback, close and restart passed');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
