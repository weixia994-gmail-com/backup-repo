#!/usr/bin/env python3
import json, os, sys, math
from pathlib import Path

MEDIA_DIR = Path(sys.argv[1]) if len(sys.argv) > 1 else Path('/home/claw/media')
BASE_URL = sys.argv[2] if len(sys.argv) > 2 else 'https://10-music-videos.taiwise.dpdns.org'
OUT_DIR = Path(sys.argv[3]) if len(sys.argv) > 3 else Path('.')
SHARD_SIZE = int(sys.argv[4]) if len(sys.argv) > 4 else 100

files = sorted([p for p in MEDIA_DIR.glob('s*.mp4') if p.is_file()])
items = []
for idx, p in enumerate(files, start=1):
    name = p.stem
    items.append({
        'id': idx,
        'title': f'Song {idx:04d}',
        'genre': 'Pop',
        'videoFile': p.name,
        'srtFile': f'{name}.vtt',
        'downloadUrl': f"{BASE_URL}/{p.name}",
        'sizeBytes': p.stat().st_size,
        'duration': '0:00'
    })

OUT_DIR.mkdir(parents=True, exist_ok=True)
(OUT_DIR / 'songs_metadata.json').write_text(json.dumps(items, ensure_ascii=False, indent=2), encoding='utf-8')

# shard index for large libraries
shards = math.ceil(len(items)/SHARD_SIZE) if items else 0
index = {
    'total': len(items),
    'shardSize': SHARD_SIZE,
    'shards': []
}
for i in range(shards):
    part = items[i*SHARD_SIZE:(i+1)*SHARD_SIZE]
    fn = f'songs_part_{i+1:03d}.json'
    (OUT_DIR / fn).write_text(json.dumps(part, ensure_ascii=False, indent=2), encoding='utf-8')
    index['shards'].append({'file': fn, 'count': len(part)})

(OUT_DIR / 'songs_index.json').write_text(json.dumps(index, ensure_ascii=False, indent=2), encoding='utf-8')
print(f'OK total={len(items)} shards={shards} out={OUT_DIR}')
