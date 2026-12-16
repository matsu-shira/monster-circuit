const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch();
 try{
  const p=await browser.newPage({userAgent:'Mozilla/5.0 (Linux; Android 14)',isMobile:true,hasTouch:true,viewport:{width:390,height:844}});
  p.setDefaultTimeout(5000);
  p.on('pageerror',e=>console.error(e.message));
  await p.addInitScript(()=>localStorage.setItem('mc-opening-seen','1'));
  await p.goto('http://127.0.0.1:8000/');
  const mask=p.locator('#rotateDevice');
  await mask.waitFor();
  await p.setViewportSize({width:844,height:390});
  await mask.waitFor({state:'hidden'});
  assert.equal(await p.locator('#titleLogo').textContent(),'TOWER OF MONSTER PACTS');
  async function fit(){
   for(const [width,height] of [[640,360],[844,390],[1024,600]]){
    await p.setViewportSize({width,height});
    const size=await p.evaluate(()=>[innerWidth,document.documentElement.scrollWidth,...[...document.querySelectorAll('#titleScreen,.battle-actions,.arena')].filter(e=>e.clientWidth).map(e=>e.scrollWidth-e.clientWidth)]);
    console.log(width,size);
    assert.ok(size[1]<=width+1&&size.slice(2).every(n=>n<=2));
   }
  }
  await fit();
  await p.click('.mcTitlePrimary');
  await p.click('.relic-card');
  for(let i=0;i<3;i++)await p.click('[onclick="choose('+i+')"]');
  await p.click('[onclick="beginDraft()"]');
  await fit();
  await p.setViewportSize({width:360,height:640});
  await mask.waitFor();
  await p.setViewportSize({width:740,height:360});
  await mask.waitFor({state:'hidden'});
  await p.click('[onclick="act(0)"]');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
