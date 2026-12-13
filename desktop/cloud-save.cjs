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
module.exports={KEYS,validate,read,write};
