// Original vector lettering and a medallion layout around the game's existing artwork.
const {chromium}=require('playwright'),fs=require('node:fs');
const specs=[['header',920,430],['small',462,174],['main',1232,706],['vertical',748,896],['library-capsule',600,900],['library-hero',3840,1240],['library-logo',1280,720],['store-background',1438,810]];
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME});
 try{
 const page=await browser.newPage();
 fs.mkdirSync('steam/art',{recursive:true});
 const art=[1,7,42,26,19,23,14,53].map(i=>'data:image/webp;base64,'+fs.readFileSync('assets/monster-'+String(i).padStart(3,'0')+'.webp').toString('base64'));
 for(const [kind,w,h] of specs){
 const data=await page.evaluate(async({kind,w,h,art})=>{
 const canvas=document.createElement('canvas');canvas.width=w*2;canvas.height=h*2;
 const g=canvas.getContext('2d');g.scale(2,2);
 const images=await Promise.all(art.map(async src=>{const img=new Image();img.src=src;await img.decode();return img}));
 const hero=kind==='library-hero',bg=kind==='store-background',logo=kind==='library-logo',portrait=h>w;
 const R=Math.min(w,h),pi=Math.PI;
 function radial(x,y,r,color){
 const a=g.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,color);a.addColorStop(1,'transparent');g.fillStyle=a;g.fillRect(0,0,w,h)}
 function line(x,y,X,Y,c,width){g.strokeStyle=c;g.lineWidth=width;g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.stroke()}
 function seal(x,y,r){
 g.save();g.translate(x,y);
 for(const [size,l] of [[1,.002],[.975,.006],[.91,.002],[.77,.004],[.75,.0015]]){
 g.beginPath();g.arc(0,0,r*size,0,2*pi);g.strokeStyle='#ffcd75ad';g.lineWidth=r*l;g.stroke()}
 for(let j=0;j<120;j++){
 g.rotate(pi/60);line(0,r*.923,0,r*(j%5?.942:.966),'#f9c878bb',r*.004);
 if(j%15===0){line(0,r*.91,r*.91,0,'#ffda9290',r*.003);g.fillStyle='#fff0ae';g.beginPath();g.moveTo(0,r*1.065);g.lineTo(r*.021,r);g.lineTo(0,r*.94);g.lineTo(-r*.021,r);g.fill()}
 }g.restore()}
 function beast(i,x,y,size){
 g.save();g.shadowColor='#030714';g.shadowBlur=R*.055;g.shadowOffsetY=R*.025;
 g.drawImage(images[i],x-size/2,y-size/2,size,size);g.restore()}
 if(!logo){
 g.fillStyle='#060b1c';g.fillRect(0,0,w,h);
 radial(.48*w,.24*h,w*.57,'#284578');radial(.04*w,.55*h,R*.95,'#ac3314');radial(.96*w,.5*h,R,'#047ec3');
 let seed=51;const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 for(let i=0;i<560;i++){let x=rnd()*w,y=rnd()*h;g.fillStyle=i%3?'#ffe9a694':'#c4ebff88';g.fillRect(x,y,R*.0018,R*.0018)}
 seal(w*.5,h*(portrait?.37:.5),R*(portrait?.46:.48));
 if(portrait){
 beast(1,w*.69,h*.25,w*.61);beast(0,w*.34,h*.38,w*.69);
 }else if(hero||bg){
 const k=hero?1:.55;
 for(const side of [-1,1]){
 const x=w/2+side*w*.29;
 seal(x,.48*h,460*k);
 beast(side<0?2:3,x-side*335*k,h*.36,500*k);
 beast(side<0?4:5,x+side*400*k,h*.62,490*k);
 beast(side<0?0:1,x,h*.54,605*k);
 }
 }else{
 const s=Math.min(w*.405,h*.94);
 beast(0,w*.18,h*.42,s);beast(1,w*.82,h*.42,s);
 }
 }
 const letters={
 M:'M0 10V0H2L4 4L6 0H8V10H6V4L4 8L2 4V10Z',
 O:'M0 2L2 0H6L8 2V8L6 10H2L0 8ZM2 2V8H6V2Z',
 N:'M0 10V0H2L6 6V0H8V10H6L2 4V10Z',
 S:'M8 0H1.6L0 1.6V4.4L1.6 6H6V8H0V10H6.4L8 8.4V5.6L6.4 4H2V2H8Z',
 T:'M0 0H8V2H5V10H3V2H0Z',
 E:'M0 0H8V2H2V4H7V6H2V8H8V10H0Z',
 R:'M0 10V0H6.5L8 1.5V5L6.3 6.5L8.5 10H6L4 6.5H2V10ZM2 2V4.5H6V2Z',
 C:'M8 0H2L0 2V8L2 10H8V8H2V2H8Z',
 I:'M1 0H7V2H5V8H7V10H1V8H3V2H1Z',
 U:'M0 0H2V8H6V0H8V8L6 10H2L0 8Z'};
 function title(x,y,width){
 g.save();g.translate(x,y);g.scale(width/66,width/66);
 for(const [i,word] of ['MONSTER','CIRCUIT'].entries()){
 g.save();g.translate(-32,i*12-11);g.transform(1,0,-.075,1,.4,0);
 const grad=g.createLinearGradient(0,0,0,10);
 for(const [t,c] of [[0,'#fffce4'],[.45,'#ffe393'],[.49,'#ffca59'],[1,'#db7527']])grad.addColorStop(t,c);
 for(let pass=0;pass<2;pass++)for(let j=0;j<7;j++){
 g.save();g.translate(j*9.33,0);const p=new Path2D(letters[word[j]]);
 if(!pass){g.strokeStyle='#060b1c';g.lineWidth=2.25;g.lineJoin='round';g.stroke(p)}
 else{g.strokeStyle='#fff3c9';g.lineWidth=.15;g.stroke(p);g.fillStyle=grad;g.fill(p,'evenodd')}
 g.restore()}
 g.restore()}
 g.restore()}
 if(!hero&&!bg)title(w*.5,h*(portrait?.746:logo?.5:.60),w*(portrait?.885:logo?.965:kind==='small'?.59:.515));
 const out=document.createElement('canvas');out.width=w;out.height=h;out.getContext('2d').drawImage(canvas,0,0,w,h);
 return out.toDataURL().split(',')[1];
 },{kind,w,h,art});
 fs.writeFileSync('steam/art/'+kind+'.png',Buffer.from(data,'base64'));
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
