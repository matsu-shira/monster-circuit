const assert=require('node:assert/strict');
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {KEYS,validate,read,write,planMigration,update,preserveRecovery}=require('../desktop/cloud-save.cjs');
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
 write(file,data);
 assert.equal(update(file,data,changed).action,'updated');
 assert.equal(update(file,data,empty).action,'conflict');
 assert.deepEqual(read(file),validate(changed));
 assert.equal(update(file,changed,changed).action,'none');
 const recovery=preserveRecovery(path.join(dir,'recovery'),data,changed);
 assert.deepEqual(read(path.join(recovery,'local.json')),validate(data));
 assert.deepEqual(read(path.join(recovery,'cloud.json')),validate(changed));
 fs.unlinkSync(file);
 assert.equal(update(file,changed,data).action,'conflict');
 console.log('Cloud save envelope, migration and recovery checks passed');
}finally{fs.rmSync(dir,{recursive:true,force:true})}
