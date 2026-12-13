'use strict';
const fs=require('node:fs');
const path=require('node:path');
const KEYS=Object.freeze(['monster-circuit-v12-dev','monster-circuit-hard-v12-dev','monster-circuit-v12-dev-backup','monster-circuit-hard-v12-dev-backup','monster-circuit-rc1','monster-circuit-hard-v1','monster-circuit-records-v12-dev','monster-circuit-records-hard-v12-dev','monster-circuit-records-v1','monster-circuit-records-hard-v1','monster-circuit-relic-collection-v1']);
const LIMIT=4*1024*1024;
function validate(data){
 if(!data||data.version!==1||!data.values||typeof data.values!=='object'||Array.isArray(data.values))throw Error('Invalid save envelope');
 const values=Object.create(null);
 for(const [key,value] of Object.entries(data.values)){
  if(!KEYS.includes(key)||typeof value!=='string')throw Error('Invalid save entry');
  const parsed=JSON.parse(value);
  if(key.includes('relic-collection')?!Array.isArray(parsed):!parsed||typeof parsed!=='object'||Array.isArray(parsed))throw Error('Invalid save value');
  values[key]=value;
 }
 const result={version:1,values};
 if(Buffer.byteLength(JSON.stringify(result))>LIMIT)throw Error('Save too large');
 return result;
}
function read(file){
 const stat=fs.statSync(file);
 if(stat.size>LIMIT)throw Error('Save too large');
 return validate(JSON.parse(fs.readFileSync(file,'utf8')));
}
function write(file,data){
 const safe=validate(data);
 fs.mkdirSync(path.dirname(file),{recursive:true});
 const temp=file+'.tmp';
 try{fs.writeFileSync(temp,JSON.stringify(safe),{encoding:'utf8',mode:0o600});fs.renameSync(temp,file)}
 finally{if(fs.existsSync(temp))fs.unlinkSync(temp)}
 return safe;
}
// Never merge divergent progress automatically, including disjoint difficulty saves.
function planMigration(local,cloud){
 const a=validate(local),b=cloud===null?null:validate(cloud);
 const empty=x=>Object.keys(x.values).length===0;
 if(!b)return {action:empty(a)?'none':'export',snapshot:a};
 if(KEYS.every(k=>a.values[k]===b.values[k]))return {action:'none',snapshot:a};
 if(empty(a)&&!empty(b))return {action:'import',snapshot:b};
 return {action:'conflict',local:a,cloud:b};
}
// Compare-and-swap: a changed or missing disk snapshot must never be overwritten.
function update(file,expected,next){
 const a=validate(expected),b=validate(next);
 let current;
 try{current=read(file)}catch(e){if(e.code==='ENOENT')return {action:'conflict'};throw e}
 if(!KEYS.every(k=>current.values[k]===a.values[k]))return {action:'conflict'};
 if(KEYS.every(k=>current.values[k]===b.values[k]))return {action:'none'};
 write(file,b);return {action:'updated'};
}
// Preserve both snapshots outside the synchronized directory before any recovery.
function preserveRecovery(dir,local,cloud){
 const a=validate(local),b=validate(cloud);
 fs.mkdirSync(dir,{recursive:true});
 const folder=fs.mkdtempSync(path.join(dir,'recovery-'));
 write(path.join(folder,'local.json'),a);
 write(path.join(folder,'cloud.json'),b);
 return folder;
}
module.exports={KEYS,validate,read,write,planMigration,update,preserveRecovery};
