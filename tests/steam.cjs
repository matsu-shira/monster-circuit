const assert=require('node:assert/strict');
const Module=require('node:module');
const {setup}=require('../desktop/steam.cjs');
const url='file:///game/index.html';
const original=Module._load, previous=process.env.MC_STEAM_APP_ID;
let listener, activated=[], initialized=[], fail=false;
const ipc={on(name,fn){assert.equal(name,'mc-steam-achievements');listener=fn}};
const send=(ids,u=url)=>listener({senderFrame:{url:u}},ids);
try {
  Module._load=function(name,...args){
    if(name==='steamworks.js')return {init(id){initialized.push(id);return {achievement:{isActivated:id=>id==='WIN_10',activate(id){if(fail)throw Error('offline');activated.push(id);return true}}}}};
    return original.call(this,name,...args);
  };
  delete process.env.MC_STEAM_APP_ID;
  setup(ipc,url);send(['FIRST_WIN']);assert.deepEqual(activated,[]);
  process.env.MC_STEAM_APP_ID='12345';
  setup(ipc,url);assert.deepEqual(initialized,[12345]);
  send(['FIRST_WIN'],'https://example.com');send('FIRST_WIN');send(Array(17).fill('FIRST_WIN'));assert.deepEqual(activated,[]);
  send(['UNKNOWN','FIRST_WIN','FIRST_WIN','WIN_10']);send(['FIRST_WIN']);assert.deepEqual(activated,['FIRST_WIN']);
  fail=true;send(['CLEAR_1']);fail=false;send(['CLEAR_1']);assert.deepEqual(activated,['FIRST_WIN','CLEAR_1']);
  console.log('Steam bridge mock checks passed');
} finally {Module._load=original;if(previous===undefined)delete process.env.MC_STEAM_APP_ID;else process.env.MC_STEAM_APP_ID=previous;}
