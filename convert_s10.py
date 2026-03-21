from pathlib import Path
s=Path('/home/claw/media/lyrics_src/s10.srt').read_text(encoding='utf-8',errors='ignore').replace('\r\n','\n').replace('\r','\n')
out=['WEBVTT','']
for ln in s.split('\n'):
    if '-->' in ln:
        ln=ln.replace(',', '.')
    out.append(ln)
Path('/home/claw/media/lyrics/s10.vtt').write_text('\n'.join(out),encoding='utf-8')
print('s10 converted')
