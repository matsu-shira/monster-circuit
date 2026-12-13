'use strict';
const path=require('node:path');
const fs=require('node:fs');
const {read,write,planMigration,update,preserveRecovery}=require('./cloud-save.cjs');
function setup(ipcMain,url,userData){
 const file=path.join(userData,'cloud','progress.json');
 function authorized(e){return e.senderFrame?.url===url&&e.senderFrame===e.sender.mainFrame}
 ipcMain.handle('mc-cloud-preserve',(e,local,expected)=>{
  if(!authorized(e))return {action:'denied'};
  try{
   const current=read(file);
   if(planMigration(expected,current).action!=='none')return {action:'conflict'};
   preserveRecovery(path.join(userData,'recovery'),local,current);
   return {action:'preserved'};
  }catch{return {action:'error'}}
 });
 ipcMain.handle('mc-cloud-update',(e,expected,next)=>{
  if(!authorized(e))return {action:'denied'};
  try{return update(file,expected,next)}catch{return {action:'error'}}
 });
 for(const [channel,exporting] of [['mc-cloud-plan',false],['mc-cloud-initial-export',true]]){
  ipcMain.handle(channel,(e,local)=>{
   if(!authorized(e))return {action:'denied'};
   try{
    const plan=planMigration(local,fs.existsSync(file)?read(file):null);
    if(exporting&&(plan.action==='export'||(plan.action==='none'&&!fs.existsSync(file)))){write(file,plan.snapshot);return {action:'exported'}}
    return plan;
   }catch{return {action:'error'}}
  });
 }
}
module.exports={setup};
