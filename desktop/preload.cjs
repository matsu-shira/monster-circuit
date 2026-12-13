const {contextBridge,ipcRenderer}=require('electron');contextBridge.exposeInMainWorld('mcSteam',{sync:ids=>ipcRenderer.send('mc-steam-achievements',ids)});
contextBridge.exposeInMainWorld('mcCloud',{plan:local=>ipcRenderer.invoke('mc-cloud-plan',local),initialExport:local=>ipcRenderer.invoke('mc-cloud-initial-export',local)});
