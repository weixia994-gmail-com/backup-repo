from pathlib import Path
import subprocess,re
base=Path('/home/claw/media')
srt=base/'full_playlist_accurate.srt'
outdir=base/'lyrics'
outdir.mkdir(exist_ok=True)

def to_sec(t):
    h,m,s=t.split(':')
    if ',' in s:
        s,ms=s.split(',')
    elif '.' in s:
        s,ms=s.split('.')
    else:
        ms='0'
    return int(h)*3600+int(m)*60+int(s)+int(ms.ljust(3,'0')[:3])/1000.0

def sec_to_vtt(x):
    if x<0:x=0
    h=int(x//3600); x-=h*3600
    m=int(x//60); x-=m*60
    s=int(x); ms=int(round((x-s)*1000))
    if ms==1000: s+=1; ms=0
    if s==60: m+=1; s=0
    if m==60: h+=1; m=0
    return f"{h:02d}:{m:02d}:{s:02d}.{ms:03d}"

text=srt.read_text(encoding='utf-8',errors='ignore').replace('\r\n','\n').replace('\r','\n')
blocks=[b.strip('\n') for b in re.split(r'\n\s*\n',text) if b.strip()]
cues=[]
for b in blocks:
    lines=b.split('\n')
    ti=None
    for ln in lines:
        if '-->' in ln:
            a,b2=[x.strip() for x in ln.split('-->')]
            ti=(to_sec(a),to_sec(b2)); break
    if not ti: continue
    payload='\n'.join([ln for ln in lines if '-->' not in ln and not re.fullmatch(r'\d+',ln.strip())]).strip()
    cues.append((ti[0],ti[1],payload))

durs=[]
for i in range(1,11):
    f=base/f's{i:02d}.mp4'
    cmd=f"ffprobe -v error -show_entries format=duration -of default=nw=1:nk=1 '{f}'"
    d=float(subprocess.check_output(cmd,shell=True,text=True).strip())
    durs.append(d)

bounds=[0.0]
for d in durs: bounds.append(bounds[-1]+d)

for i in range(10):
    st,ed=bounds[i],bounds[i+1]
    lines=['WEBVTT','']
    n=1
    for a,b,p in cues:
        if b<=st or a>=ed: continue
        aa=max(a,st)-st
        bb=min(b,ed)-st
        lines.append(str(n)); n+=1
        lines.append(f"{sec_to_vtt(aa)} --> {sec_to_vtt(bb)}")
        lines.append(p if p else ' ')
        lines.append('')
    (outdir/f's{i+1:02d}.vtt').write_text('\n'.join(lines),encoding='utf-8')
print('generated',len(list(outdir.glob('s*.vtt'))),'files')
