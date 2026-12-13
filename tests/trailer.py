"""Encode the timestamped Chromium frames from tests/showcase.cjs with FFmpeg."""
import json,sys,subprocess as sp
from pathlib import Path
from PIL import Image
from collections import Counter
d=Path(sys.argv[1]).resolve()
clips={c['name']:c for c in json.loads((d/'clips.json').read_text())}
order='title prologue draft battle exchange relic event dex boss ascent summit end'.split()
def ff(*args):
 sp.run(['ffmpeg','-v','error','-y',*map(str,args)],check=True)
total=0
for name in order:
 c=clips[name]
 print(name,total,len(c['frames']),flush=True)
 seconds=c['seconds']
 total+=seconds
 sizes={f:Image.open(d/f).size for f,t in c['frames']}
 main=Counter(sizes.values()).most_common(1)[0][0]
 frames={0:next(f for f in sizes if sizes[f]==main)}
 credit=",drawtext=fontfile=/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf:text='JOQMY':fontsize=54:fontcolor=0xffdc91:x=1500-text_w/2:y=825" if name=='end' else ""
 for file,t in c['frames']:
  if sizes[file]==main and round(t*.06)<seconds*60:frames[round(t*.06)]=file
 with (d/'frames.txt').open('w') as f:
  for start,end in zip(frames,list(frames)[1:]+[seconds*60]):
   print("file "+frames[start]+"\noption framerate 60\nduration %.8f"%((end-start)/60),file=f)
  print("file "+frames[start]+"\noption framerate 60",file=f)
 ff('-f','concat','-safe',0,'-i',d/'frames.txt','-vf',f'scale=1920:1080:flags=lanczos,setsar=1,fps=60,format=yuv420p{credit},fade=in:d=0.22,fade=out:st={seconds-.25}:d=0.25','-frames:v',seconds*60,'-c:v','libx264','-preset','veryfast','-crf',17,'-threads',3,d/(name+'.mp4'))
(d/'parts.txt').write_text(''.join('file '+n+'.mp4\n' for n in order))
# BGM follows the actual cuts. Short overlaps prevent clicks at transitions.
tracks=[('draft',0,17),('battle',17,34),('draft',34,46),('boss1',46,64),('draft',64,total)]
args=[];filters=[]
for i,(name,begin,end) in enumerate(tracks):
 args+=['-stream_loop','-1','-i','audio/'+name+'.mp3']
 length=end-begin+.65
 fade=2 if end==total else .65
 filters.append(f'[{i+1}:a]atrim=duration={length},asetpts=PTS-STARTPTS,afade=in:d=.65,afade=out:st={length-fade-.65 if end==total else length-fade}:d={fade},adelay={begin*1000}:all=1[a{i}]'.replace('d=.65','d=0.65'))
filters.append(''.join('[a%d]'%i for i in range(len(tracks)))+f'amix=inputs={len(tracks)}:normalize=0,alimiter=limit=0.9[music]')
ff('-f','concat','-safe',0,'-i',d/'parts.txt',*args,'-filter_complex',';'.join(filters),'-map','0:v','-map','[music]','-c:v','copy','-c:a','aac','-b:a','192k','-ac',2,'-ar',48000,'-movflags','+faststart','-t',total,'steam/Monster-Circuit-JP.mp4')
