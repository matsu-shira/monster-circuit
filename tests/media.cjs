const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs'), path=require('node:path'), os=require('node:os');
const {execFileSync}=require('node:child_process');
const http=require('node:http');
(async()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'tomp-'));
 const server=http.createServer((req,res)=>{
  const file=path.resolve(dir,'game','.'+req.url);
  if(!file.startsWith(path.join(dir,'game')+path.sep)||!fs.statSync(file,{throwIfNoEntry:false})?.isFile()){
   res.writeHead(404);return res.end();
  }
  fs.createReadStream(file).pipe(res);
 });
 const browser=await chromium.launch();
 try{
  const run=(...args)=>execFileSync('python3',['tools/media.py','--catalog',path.join(dir,'catalog.json'),...args],{stdio:'pipe'});
  const set=(k,file)=>run('set',k,file,'--source','local regression fixture');
  const game=path.join(dir,'game'), effect=path.join(dir,'beep.wav');
  execFileSync('ffmpeg',['-v','error','-f','lavfi','-i','sine=frequency=660:duration=2',effect]);
  assert.throws(()=>set('monster.0',effect));
  set('monster.0','assets/monster-002.webp');
  set('boss.1','assets/boss-02.webp');
  set('bgm.battle','audio/draft.mp3');
  set('sfx.click',effect);
  run('build',game);
  assert.throws(()=>run('build',game));
  const page=await browser.newPage();
  page.setDefaultTimeout(5000);
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  await page.goto('http://127.0.0.1:'+server.address().port+'/index.html');
  await page.click('.storySkip');
  const frames=await page.evaluate(async()=>{
   const boss={boss:true,bossForm:1};
   const images=[artFor(DATA.monsters[0]),artFor(boss),artFor(DATA.monsters[1])];
   await Promise.all(images.map(src=>{const img=new Image();img.src=src;return img.decode()}));
   return [...images,artStyle(boss)];
  });
  assert.deepEqual(frames,['assets/custom/monster.0.webp','assets/custom/boss.1.webp','assets/monster-002.webp','']);
  await page.evaluate(()=>{closeTitle();muted=false;mode='battle';f=1;music();cue('click')});
  await page.waitForFunction(()=>bgm.src.endsWith('/bgm.battle.mp3')&&bgm.currentTime>0&&[...playingEffects].some(x=>x.currentTime>0));
  assert.equal(await page.evaluate(()=>{muted=true;music();return bgm.paused&&!playingEffects.size}),true);
  fs.appendFileSync(effect,'modified');
  assert.throws(()=>run('build',path.join(dir,'bad')), /登録後に変更/);
  run('reset','sfx.click');
  run('build',path.join(dir,'reset'));
  assert.ok(!fs.existsSync(path.join(dir,'reset/assets/custom/sfx.click.wav')));
  console.log('Media swap, playback, mute, validation and reset OK');
 }finally{server.close();await browser.close();fs.rmSync(dir,{recursive:true,force:true})}
})().catch(e=>{console.error(e);process.exitCode=1});
