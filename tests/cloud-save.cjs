const assert=require('node:assert/strict');
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {KEYS,validate,read,write,planMigration}=require('../desktop/cloud-save.cjs');
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'mc-cloud-'));
try{
 const file=path.join(dir,'save.json');
 const data={version:1,values:Object.fromEntries(KEYS.map(k=>[k,k.includes('relic-collection')?'["war"]':'{"v":1}']))};
 write(file,data);assert.deepEqual(read(file),validate(data));
 for(const bad of [{version:2,values:{}},{version:1,values:{'mc-settings-v1':'{}'}},{version:1,values:{[KEYS[0]]:'bad'}},{version:1,values:{[KEYS[0]]:JSON.stringify({x:'a'.repeat(5*1024*1024)})}}]){
 assert.throws(()=>write(file,bad));assert.deepEqual(read(file),validate(data));}
 assert.equal(fs.existsSync(file+'.tmp'),false);
 fs.writeFileSync(file,'broken');assert.throws(()=>read(file));
 const empty={version:1,values:{}};
 assert.equal(planMigration(empty,null).action,'none');
 assert.equal(planMigration(data,null).action,'export');
 assert.equal(planMigration(empty,data).action,'import');
 assert.equal(planMigration(data,data).action,'none');
 assert.equal(planMigration(data,empty).action,'conflict');
 const changed={version:1,values:{...data.values,[KEYS[0]]:'{"v":1,"f":50}'}};
 const conflict=planMigration(data,changed);
 assert.equal(conflict.action,'conflict');
 assert.deepEqual(conflict.local,validate(data));
 assert.deepEqual(conflict.cloud,validate(changed));
 assert.throws(()=>planMigration(data,{version:2,values:{}}));
 console.log('Cloud save envelope and migration planning checks passed');
}finally{fs.rmSync(dir,{recursive:true,force:true})}
